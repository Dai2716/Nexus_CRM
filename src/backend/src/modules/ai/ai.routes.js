import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { query } from '../../db/pool.js';
import { asyncHandler as ah, HttpError } from '../../utils/errors.js';
import { auditable } from '../../middleware/audit.js';
import { scopeClause } from '../../utils/scope.js';
import { leadTeamReadScopeClause } from '../crm/lead-policy.js';

const r = Router();
const client = env.anthropicKey ? new Anthropic({ apiKey: env.anthropicKey }) : null;

const PURPOSES = {
  consultation: 'Course consultation email for a prospective student or guardian',
  trial_reminder: 'Trial class reminder email',
  parent_followup: 'Follow-up email after a consultation or class',
};

async function loadContext(user, { leadId, studentId }) {
  if (leadId) {
    const s = leadTeamReadScopeClause(user, 'l.owner_id', 'l.team_id', 3);
    const { rows: [l] } = await query(
      `SELECT l.*, c.name AS course_name FROM leads l LEFT JOIN courses c ON c.id = l.interested_course_id
        WHERE l.id = $1 AND l.org_id = $2 ${s.clause ? 'AND ' + s.clause : ''}`, [leadId, user.orgId, ...s.params]);
    if (!l) throw new HttpError(404, 'Lead not found');
    return { name: l.full_name, guardian: l.guardian_name, email: l.guardian_email || l.email, course: l.course_name };
  }
  const s = scopeClause(user, 'st.owner_id', 3);
  const { rows: [st] } = await query(
    `SELECT st.*, g.full_name AS guardian_name, g.email AS guardian_email FROM students st
       LEFT JOIN student_guardians sg ON sg.student_id = st.id AND sg.is_primary
       LEFT JOIN guardians g ON g.id = sg.guardian_id
      WHERE st.id = $1 AND st.org_id = $2 ${s.clause ? 'AND ' + s.clause : ''}`, [studentId, user.orgId, ...s.params]);
  if (!st) throw new HttpError(404, 'Student not found');
  return { name: st.full_name, guardian: st.guardian_name, email: st.guardian_email || st.email };
}

async function generate(purpose, ctx, notes, advisorName) {
  if (!client) { // Keep the draft flow available in development without an API key.
    return { subject: `[Draft] ${PURPOSES[purpose]}`, body: `Dear ${ctx.guardian || 'Guardian'},\n\n(Sample content for ${ctx.name}. ${notes || ''})\n\nBest regards,\n${advisorName}` };
  }
  const msg = await client.messages.create({
    model: env.aiModel,
    max_tokens: 800,
    system: 'You are an admissions counselor assistant. Write a concise, polite email in English. Do not invent information such as pricing or class schedules. Return only JSON: {"subject": string, "body": string}.',
    messages: [{ role: 'user', content: `Purpose: ${PURPOSES[purpose]}\nStudent: ${ctx.name}\nGuardian: ${ctx.guardian || 'unknown'}\nCourse of interest: ${ctx.course || 'unknown'}\nCounselor notes: ${notes || 'none'}\nSender: ${advisorName}` }],
  });
  const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}

// 1) Generate a draft (status=draft); nothing is sent.
r.post('/email-drafts/generate', auditable('email_draft', 'generate'), ah(async (req, res) => {
  const b = z.object({
    leadId: z.string().uuid().optional(), studentId: z.string().uuid().optional(),
    purpose: z.enum(['consultation', 'trial_reminder', 'parent_followup']), notes: z.string().optional(),
  }).refine((v) => v.leadId || v.studentId, 'Provide a leadId or studentId').parse(req.body);
  const ctx = await loadContext(req.user, b);
  const { rows: [me] } = await query(`SELECT full_name FROM users WHERE id = $1`, [req.user.id]);
  const out = await generate(b.purpose, ctx, b.notes, me.full_name);
  const { rows: [d] } = await query(
    `INSERT INTO email_drafts(org_id,lead_id,student_id,purpose,to_email,subject,body,ai_model,created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [req.user.orgId, b.leadId ?? null, b.studentId ?? null, b.purpose, ctx.email, out.subject, out.body, client ? env.aiModel : 'mock', req.user.id]);
  res.locals.entityId = d.id;
  res.status(201).json(d);
}));

r.get('/email-drafts', ah(async (req, res) => {
  const s = scopeClause(req.user, 'created_by', 2);
  const { rows } = await query(
    `SELECT * FROM email_drafts WHERE org_id = $1 ${s.clause ? 'AND ' + s.clause : ''} ORDER BY created_at DESC LIMIT 100`,
    [req.user.orgId, ...s.params]);
  res.json({ data: rows });
}));

// 2) The counselor edits the draft.
r.patch('/email-drafts/:id', auditable('email_draft', 'update'), ah(async (req, res) => {
  const b = z.object({ subject: z.string().optional(), body: z.string().optional(), to_email: z.string().email().optional() }).parse(req.body);
  const { rows: [d] } = await query(
    `UPDATE email_drafts SET subject = COALESCE($1, subject), body = COALESCE($2, body), to_email = COALESCE($3, to_email)
      WHERE id = $4 AND org_id = $5 AND created_by = $6 AND status = 'draft' RETURNING *`,
    [b.subject, b.body, b.to_email, req.params.id, req.user.orgId, req.user.id]);
  if (!d) throw new HttpError(404, 'Draft not found or already confirmed');
  res.json(d);
}));

// 3) The counselor approves the draft before it can be sent.
r.post('/email-drafts/:id/approve', auditable('email_draft', 'approve'), ah(async (req, res) => {
  const { rows: [d] } = await query(
    `UPDATE email_drafts SET status = 'approved', approved_by = $1, approved_at = now()
      WHERE id = $2 AND org_id = $3 AND created_by = $1 AND status = 'draft' RETURNING *`,
    [req.user.id, req.params.id, req.user.orgId]);
  if (!d) throw new HttpError(404, 'Draft not found for confirmation');
  // TODO: send the email, then set status='sent' and record an email activity.
  res.json(d);
}));

r.post('/email-drafts/:id/discard', auditable('email_draft', 'discard'), ah(async (req, res) => {
  await query(`UPDATE email_drafts SET status = 'discarded' WHERE id = $1 AND org_id = $2 AND created_by = $3 AND status = 'draft'`,
    [req.params.id, req.user.orgId, req.user.id]);
  res.status(204).end();
}));

export default r;
