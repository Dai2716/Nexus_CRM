import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { query } from '../../db/pool.js';
import { asyncHandler as ah, HttpError } from '../../utils/errors.js';
import { auditable } from '../../middleware/audit.js';
import { scopeClause } from '../../utils/scope.js';

const r = Router();
const client = env.anthropicKey ? new Anthropic({ apiKey: env.anthropicKey }) : null;

const PURPOSES = {
  consultation: 'Email tư vấn khóa học cho phụ huynh/học viên tiềm năng',
  trial_reminder: 'Email nhắc lịch học thử',
  parent_followup: 'Email chăm sóc, hỏi thăm phụ huynh sau buổi học/tư vấn',
};

async function loadContext(user, { leadId, studentId }) {
  if (leadId) {
    const s = scopeClause(user, 'l.owner_id', 3);
    const { rows: [l] } = await query(
      `SELECT l.*, c.name AS course_name FROM leads l LEFT JOIN courses c ON c.id = l.interested_course_id
        WHERE l.id = $1 AND l.org_id = $2 ${s.clause ? 'AND ' + s.clause : ''}`, [leadId, user.orgId, ...s.params]);
    if (!l) throw new HttpError(404, 'Không tìm thấy lead');
    return { name: l.full_name, guardian: l.guardian_name, email: l.guardian_email || l.email, course: l.course_name };
  }
  const s = scopeClause(user, 'st.owner_id', 3);
  const { rows: [st] } = await query(
    `SELECT st.*, g.full_name AS guardian_name, g.email AS guardian_email FROM students st
       LEFT JOIN student_guardians sg ON sg.student_id = st.id AND sg.is_primary
       LEFT JOIN guardians g ON g.id = sg.guardian_id
      WHERE st.id = $1 AND st.org_id = $2 ${s.clause ? 'AND ' + s.clause : ''}`, [studentId, user.orgId, ...s.params]);
  if (!st) throw new HttpError(404, 'Không tìm thấy học viên');
  return { name: st.full_name, guardian: st.guardian_name, email: st.guardian_email || st.email };
}

async function generate(purpose, ctx, notes, advisorName) {
  if (!client) // Fallback khi chưa cấu hình API key: để team dev/test luồng mà không cần gọi AI
    return { subject: `[Bản nháp] ${PURPOSES[purpose]}`, body: `Kính gửi ${ctx.guardian || 'Quý phụ huynh'},\n\n(Nội dung mẫu cho ${ctx.name}. ${notes || ''})\n\nTrân trọng,\n${advisorName}` };
  const msg = await client.messages.create({
    model: env.aiModel,
    max_tokens: 800,
    system: 'Bạn là trợ lý của tư vấn viên tuyển sinh. Viết email tiếng Việt lịch sự, ngắn gọn, không bịa thông tin (giá, lịch học) không có trong dữ liệu. Chỉ trả về JSON: {"subject": string, "body": string}.',
    messages: [{ role: 'user', content: `Mục đích: ${PURPOSES[purpose]}\nHọc viên: ${ctx.name}\nPhụ huynh: ${ctx.guardian || 'chưa rõ'}\nKhóa quan tâm: ${ctx.course || 'chưa rõ'}\nGhi chú của tư vấn viên: ${notes || 'không có'}\nNgười gửi: ${advisorName}` }],
  });
  const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}

// 1) Sinh bản nháp (status=draft) — chưa gửi đi đâu cả
r.post('/email-drafts/generate', auditable('email_draft', 'generate'), ah(async (req, res) => {
  const b = z.object({
    leadId: z.string().uuid().optional(), studentId: z.string().uuid().optional(),
    purpose: z.enum(['consultation', 'trial_reminder', 'parent_followup']), notes: z.string().optional(),
  }).refine((v) => v.leadId || v.studentId, 'Cần leadId hoặc studentId').parse(req.body);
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

// 2) Tư vấn viên chỉnh sửa nội dung
r.patch('/email-drafts/:id', auditable('email_draft', 'update'), ah(async (req, res) => {
  const b = z.object({ subject: z.string().optional(), body: z.string().optional(), to_email: z.string().email().optional() }).parse(req.body);
  const { rows: [d] } = await query(
    `UPDATE email_drafts SET subject = COALESCE($1, subject), body = COALESCE($2, body), to_email = COALESCE($3, to_email)
      WHERE id = $4 AND org_id = $5 AND created_by = $6 AND status = 'draft' RETURNING *`,
    [b.subject, b.body, b.to_email, req.params.id, req.user.orgId, req.user.id]);
  if (!d) throw new HttpError(404, 'Không tìm thấy bản nháp (hoặc đã được xác nhận)');
  res.json(d);
}));

// 3) Tư vấn viên xác nhận -> mới được phép gửi
r.post('/email-drafts/:id/approve', auditable('email_draft', 'approve'), ah(async (req, res) => {
  const { rows: [d] } = await query(
    `UPDATE email_drafts SET status = 'approved', approved_by = $1, approved_at = now()
      WHERE id = $2 AND org_id = $3 AND created_by = $1 AND status = 'draft' RETURNING *`,
    [req.user.id, req.params.id, req.user.orgId]);
  if (!d) throw new HttpError(404, 'Không tìm thấy bản nháp để xác nhận');
  // TODO: gửi email thật (nodemailer/SMTP), sau đó cập nhật status = 'sent' và ghi 1 activity loại 'email'
  res.json(d);
}));

r.post('/email-drafts/:id/discard', auditable('email_draft', 'discard'), ah(async (req, res) => {
  await query(`UPDATE email_drafts SET status = 'discarded' WHERE id = $1 AND org_id = $2 AND created_by = $3 AND status = 'draft'`,
    [req.params.id, req.user.orgId, req.user.id]);
  res.status(204).end();
}));

export default r;
