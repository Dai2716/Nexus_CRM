import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../../db/pool.js';
import { asyncHandler as ah, HttpError } from '../../utils/errors.js';
import { authorize } from '../../middleware/auth.js';
import { appendAudit, auditable } from '../../middleware/audit.js';
import { scopeClause } from '../../utils/scope.js';
import { makeCrud, crudRouter } from '../../utils/crud.js';
import { appendLeadAssignmentHistory, appendLeadStageHistory } from './lead-history.js';
import { createLead, updateLead } from './lead.service.js';
import { getLeadDetail } from './lead-detail.service.js';
import { listActiveLeads } from './lead-list.service.js';
import { quickSearchLeads } from './lead-search.service.js';
import { changeLeadStage } from './lead-stage.service.js';
import { assertAssignmentNote, assertExpectedVersion, assertStageTransition, requireEligibleCounselor } from './lead-policy.js';

const ownerDefault = (u, b) => ({ owner_id: b?.owner_id ?? u.id });

/* ---------- Courses (khóa học) ---------- */
export const coursesRouter = crudRouter(
  makeCrud({ table: 'courses', fields: ['code', 'name', 'tuition', 'start_date', 'end_date', 'capacity', 'status'], searchCols: ['name', 'code'] }),
  { entity: 'course', write: ['admin', 'manager'], remove: ['admin'] });

/* ---------- Guardians (phụ huynh) ---------- */
export const guardiansRouter = crudRouter(
  makeCrud({ table: 'guardians', fields: ['full_name', 'phone', 'email', 'address', 'note'], searchCols: ['full_name', 'phone', 'email'] }),
  { entity: 'guardian' });

/* ---------- Students (học viên) + liên kết phụ huynh ---------- */
const studentCrud = makeCrud({
  table: 'students', ownerCol: 'owner_id', defaults: ownerDefault, searchCols: ['full_name', 'phone', 'email'],
  fields: ['full_name', 'dob', 'gender', 'school', 'grade', 'phone', 'email', 'status', 'owner_id'],
});
export const studentsRouter = crudRouter(studentCrud, { entity: 'student' });

studentsRouter.get('/:id/guardians', ah(async (req, res) => {
  await studentCrud.get(req.user, req.params.id);
  const { rows } = await query(
    `SELECT g.*, sg.relationship, sg.is_primary FROM student_guardians sg JOIN guardians g ON g.id = sg.guardian_id WHERE sg.student_id = $1`,
    [req.params.id]);
  res.json({ data: rows });
}));

studentsRouter.post('/:id/guardians', auditable('student_guardian', 'link'), ah(async (req, res) => {
  const b = z.object({ guardianId: z.string().uuid(), relationship: z.string().optional(), isPrimary: z.boolean().optional() }).parse(req.body);
  await studentCrud.get(req.user, req.params.id);
  const { rowCount } = await query(`SELECT 1 FROM guardians WHERE id = $1 AND org_id = $2`, [b.guardianId, req.user.orgId]);
  if (!rowCount) throw new HttpError(404, 'Không tìm thấy phụ huynh');
  await query(
    `INSERT INTO student_guardians(student_id,guardian_id,relationship,is_primary) VALUES ($1,$2,$3,$4)
     ON CONFLICT (student_id,guardian_id) DO UPDATE SET relationship = EXCLUDED.relationship, is_primary = EXCLUDED.is_primary`,
    [req.params.id, b.guardianId, b.relationship ?? null, !!b.isPrimary]);
  res.status(201).json({ ok: true });
}));

/* ---------- Leads (học viên tiềm năng) + chuyển đổi ---------- */
const leadCrud = makeCrud({
  table: 'leads', ownerCol: 'owner_id', defaults: ownerDefault, searchCols: ['full_name', 'phone', 'email', 'guardian_name'],
  fields: ['full_name', 'dob', 'phone', 'email', 'guardian_name', 'guardian_phone', 'guardian_email', 'source',
    'interested_course_id', 'status', 'lost_reason', 'owner_id'],
});
const legacyLeadRoutes = crudRouter(leadCrud, { entity: 'lead' });
export const leadsRouter = Router();

leadsRouter.get('/', ah(async (req, res) => {
  res.json(await listActiveLeads(req.user, req.query));
}));

leadsRouter.post('/', authorize('counselor','manager'), ah(async (req, res) => {
  const result = await createLead(req.user, req.body, { requestId: req.requestId, ip: req.ip });
  if (result.duplicateConfirmationRequired) {
    return res.status(409).json({
      code: 'DUPLICATE_CONFIRMATION_REQUIRED',
      message: 'Potentially matching contact information requires explicit confirmation.',
      confirmationToken: result.confirmationToken,
    });
  }
  res.status(201).json({ ...result.lead, course_ids: result.courseIds });
}));

leadsRouter.get('/search', ah(async (req, res) => {
  res.json(await quickSearchLeads(req.user, req.query));
}));

leadsRouter.get('/:id', ah(async (req, res) => {
  res.json(await getLeadDetail(req.user, req.params.id));
}));

leadsRouter.patch('/:id', authorize('counselor','manager'), ah(async (req, res) => {
  const result = await updateLead(req.user, req.params.id, req.body, { requestId: req.requestId, ip: req.ip });
  if (result.duplicateConfirmationRequired) {
    return res.status(409).json({
      code: 'DUPLICATE_CONFIRMATION_REQUIRED',
      message: 'Potentially matching contact information requires explicit confirmation.',
      confirmationToken: result.confirmationToken,
    });
  }
  res.json({ ...result.lead, course_ids: result.courseIds });
}));

leadsRouter.patch('/:id/stage', authorize('counselor','manager'), ah(async (req, res) => {
  const lead = await changeLeadStage(req.user, req.params.id, req.body, { requestId: req.requestId, ip: req.ip });
  res.json(lead);
}));

// Keep generic deletion from bypassing soft-archive policy.
leadsRouter.delete('/:id', (_req, res) => res.status(405).json({ code: 'METHOD_NOT_ALLOWED', message: 'Leads are archived, not deleted' }));
leadsRouter.use(legacyLeadRoutes);

// Chuyển lead -> học viên chính thức (tạo student + guardian, đánh dấu lead 'converted')
leadsRouter.post('/:id/convert', ah(async (req, res) => {
  const result = await tx(async (c) => {
    const scope = scopeClause(req.user, 'l.owner_id', 3);
    const { rows: [lead] } = await c.query(`SELECT l.* FROM leads l
      WHERE l.id=$1 AND l.org_id=$2 ${scope.clause ? `AND ${scope.clause}` : ''} FOR UPDATE`,
    [req.params.id, req.user.orgId, ...scope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');
    assertStageTransition(lead.status, 'enrolled', { role: req.user.role });
    const { rows: [s] } = await c.query(
      `INSERT INTO students(org_id,full_name,dob,phone,email,owner_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [lead.org_id, lead.full_name, lead.dob, lead.phone, lead.email, lead.owner_id]);
    if (lead.guardian_name) {
      const { rows: [g] } = await c.query(
        `INSERT INTO guardians(org_id,full_name,phone,email) VALUES ($1,$2,$3,$4) RETURNING id`,
        [lead.org_id, lead.guardian_name, lead.guardian_phone, lead.guardian_email]);
      await c.query(`INSERT INTO student_guardians(student_id,guardian_id,is_primary) VALUES ($1,$2,true)`, [s.id, g.id]);
    }
    await c.query(`UPDATE leads SET status='enrolled', converted_student_id=$1, converted_at=now(), updated_at=now(), version=version+1 WHERE id=$2`, [s.id, lead.id]);
    await appendLeadStageHistory(c, {
      orgId: req.user.orgId, leadId: lead.id, fromStage: lead.status, toStage: 'enrolled',
      actorId: req.user.id, requestId: req.requestId,
    });
    await appendAudit(c, {
      orgId: req.user.orgId, actorId: req.user.id, action: 'convert', entityType: 'lead', entityId: lead.id, ip: req.ip,
      changes: { fromStage: lead.status, toStage: 'enrolled', studentId: s.id },
    });
    return { student: s };
  });
  res.status(201).json(result.student);
}));

// Giao lead cho tư vấn viên khác (admin/manager)
leadsRouter.patch('/:id/assign', authorize('admin', 'manager'), ah(async (req, res) => {
  const b = z.object({ owner_id: z.string().uuid(), expected_version: z.number().int().positive(), note: z.string().trim().max(2000).optional() }).strict().parse(req.body);
  const updated = await tx(async (c) => {
    const scope = scopeClause(req.user, 'l.owner_id', 3);
    const { rows: [lead] } = await c.query(`SELECT l.* FROM leads l
      WHERE l.id=$1 AND l.org_id=$2 ${scope.clause ? `AND ${scope.clause}` : ''} FOR UPDATE`,
    [req.params.id, req.user.orgId, ...scope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');
    assertExpectedVersion(b.expected_version, lead.version);
    assertAssignmentNote(lead.status, b.note);
    const owner = await requireEligibleCounselor(c, req.user, b.owner_id);
    if (owner.id === lead.owner_id) throw new HttpError(409, 'Lead is already assigned to this Counselor');
    const { rows: [saved] } = await c.query(`UPDATE leads SET owner_id=$1,version=version+1,updated_at=now()
      WHERE id=$2 AND org_id=$3 RETURNING *`, [owner.id, lead.id, req.user.orgId]);
    await appendLeadAssignmentHistory(c, {
      orgId: req.user.orgId, leadId: lead.id, fromOwnerId: lead.owner_id,
      toOwnerId: owner.id, actorId: req.user.id, note: b.note ?? null,
    });
    await appendAudit(c, {
      orgId: req.user.orgId, actorId: req.user.id, action: 'assign', entityType: 'lead', entityId: lead.id, ip: req.ip,
      changes: { fromOwnerId: lead.owner_id, toOwnerId: owner.id, note: b.note ?? null, version: saved.version },
    });
    return saved;
  });
  res.json(updated);
}));

/* ---------- Enrollment Pipeline ---------- */
export const stagesRouter = crudRouter(
  makeCrud({ table: 'pipeline_stages', fields: ['name', 'position', 'is_won', 'is_lost'], orderBy: 'position ASC' }),
  { entity: 'pipeline_stage', write: ['admin'], remove: ['admin'] });

const enrollCrud = makeCrud({
  table: 'enrollments', ownerCol: 'owner_id', defaults: ownerDefault,
  fields: ['lead_id', 'student_id', 'course_id', 'stage_id', 'owner_id', 'expected_date', 'note'],
});
export const enrollmentsRouter = crudRouter(enrollCrud, { entity: 'enrollment' });

// Dữ liệu Kanban: mỗi stage kèm danh sách enrollment (đã áp dụng scope theo role)
enrollmentsRouter.get('/board/all', ah(async (req, res) => {
  const s = scopeClause(req.user, 'e.owner_id', 2);
  const { rows: stages } = await query(`SELECT * FROM pipeline_stages WHERE org_id = $1 ORDER BY position`, [req.user.orgId]);
  const { rows: items } = await query(
    `SELECT e.*, COALESCE(l.full_name, st.full_name) AS person_name, c.name AS course_name
       FROM enrollments e
       LEFT JOIN leads l ON l.id = e.lead_id LEFT JOIN students st ON st.id = e.student_id
       JOIN courses c ON c.id = e.course_id
      WHERE e.org_id = $1 ${s.clause ? 'AND ' + s.clause : ''} ORDER BY e.updated_at DESC`,
    [req.user.orgId, ...s.params]);
  res.json({ stages: stages.map((st) => ({ ...st, items: items.filter((i) => i.stage_id === st.id) })) });
}));

// Kéo thả sang stage khác; stage is_won -> enrolled, is_lost -> lost
enrollmentsRouter.patch('/:id/stage', auditable('enrollment', 'move_stage'), ah(async (req, res) => {
  const { stageId } = z.object({ stageId: z.string().uuid() }).parse(req.body);
  await enrollCrud.get(req.user, req.params.id);
  const { rows: [st] } = await query(`SELECT * FROM pipeline_stages WHERE id = $1 AND org_id = $2`, [stageId, req.user.orgId]);
  if (!st) throw new HttpError(404, 'Không tìm thấy stage');
  const status = st.is_won ? 'enrolled' : st.is_lost ? 'lost' : 'open';
  const { rows: [e] } = await query(
    `UPDATE enrollments SET stage_id=$1, status=$2, updated_at=now() WHERE id=$3 AND org_id=$4 RETURNING *`,
    [stageId, status, req.params.id, req.user.orgId]);
  // TODO: khi status = 'enrolled' và có lead_id chưa convert -> gọi logic convert lead
  res.json(e);
}));

/* ---------- Activities & Tasks ---------- */
export const activitiesRouter = crudRouter(
  makeCrud({
    table: 'activities', orderBy: 'occurred_at DESC', defaults: (u) => ({ user_id: u.id }), searchCols: ['subject'],
    fields: ['type', 'subject', 'content', 'lead_id', 'student_id', 'enrollment_id', 'occurred_at'],
  }), { entity: 'activity' });

export const tasksRouter = crudRouter(
  makeCrud({
    table: 'tasks', ownerCol: 'assignee_id', orderBy: 'due_at ASC NULLS LAST',
    defaults: (u, b) => ({ created_by: u.id, assignee_id: b?.assignee_id ?? u.id }), searchCols: ['title'],
    fields: ['title', 'description', 'due_at', 'status', 'priority', 'assignee_id', 'lead_id', 'student_id', 'enrollment_id'],
  }), { entity: 'task' });
