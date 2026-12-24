import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../../db/pool.js';
import { asyncHandler as ah, HttpError } from '../../utils/errors.js';
import { authorize } from '../../middleware/auth.js';
import { appendAudit, auditable } from '../../middleware/audit.js';
import { scopeClause } from '../../utils/scope.js';
import { makeCrud, crudRouter } from '../../utils/crud.js';
import { createLead, updateLead } from './lead.service.js';
import { getLeadDetail } from './lead-detail.service.js';
import { listActiveLeads } from './lead-list.service.js';
import { quickSearchLeads } from './lead-search.service.js';
import { changeLeadStage } from './lead-stage.service.js';
import { archiveLead } from './lead-archive.service.js';
import { assignLead, bulkAssignLeads, getAssignmentWorkload } from './lead-assignment.service.js';
import { requestLeadTeamHandover, decideLeadTeamHandoverRequest, listIncomingLeadTeamHandoverRequests } from './lead-handover.service.js';
import { createCourse, getCourse, listCourses, searchCourses, updateCourse } from './course.service.js';
import { suggestCourses } from './course-suggestion.service.js';
import { cancelClassRegistration, createClassIntake, enrollLeadInClass, listClassIntakes, listStudentRegistrations, updateClassIntake } from './class-intake.service.js';
import { normalizeEmail, normalizeVietnamesePhone } from './lead-normalization.js';
import { createFollowUpTask, listFollowUpTasks, getFollowUpTaskDetail, rescheduleFollowUpTask, completeFollowUpTask, cancelFollowUpTask } from './task.service.js';
import { createLeadInteraction, listLeadInteractions } from './lead-interaction.service.js';
import { leadTeamReadScopeClause } from './lead-policy.js';
import { listAppointments, scheduleLeadAppointment } from './appointment.service.js';
import { saveTrialResult, updateTrialResult } from './trial-result.service.js';

const ownerDefault = (u, b) => ({ owner_id: b?.owner_id ?? u.id });

/* ---------- Courses (khóa học) ---------- */
export const coursesRouter = Router();
coursesRouter.get('/', ah(async (req, res) => res.json(await listCourses(req.user, req.query))));
coursesRouter.get('/search', authorize('counselor','manager'), ah(async (req, res) => res.json(await searchCourses(req.user, req.query))));
coursesRouter.get('/:id', ah(async (req, res) => res.json(await getCourse(req.user, req.params.id))));
coursesRouter.post('/', authorize('manager'), ah(async (req, res) => {
  res.status(201).json(await createCourse(req.user, req.body, { ip: req.ip }));
}));
coursesRouter.patch('/:id', authorize('manager'), ah(async (req, res) => {
  res.json(await updateCourse(req.user, req.params.id, req.body, { ip: req.ip }));
}));
coursesRouter.delete('/:id', (_req, res) => res.status(405).json({ code: 'METHOD_NOT_ALLOWED', message: 'Courses are hidden, not deleted' }));

/* ---------- Guardians (phụ huynh) ---------- */
// FR-035: a Guardian is visible through an in-scope Student. A not-yet-linked Guardian stays usable for linking.
const guardianCrud = makeCrud({
  table: 'guardians', fields: ['full_name', 'phone', 'email', 'address', 'note'], searchCols: ['full_name', 'phone', 'email'],
  scope: (user, startIdx) => {
    const s = scopeClause(user, 'st.owner_id', startIdx);
    if (!s.clause) return s;
    return { params: s.params, clause: `(NOT EXISTS (SELECT 1 FROM student_guardians sg WHERE sg.guardian_id=guardians.id)
      OR EXISTS (SELECT 1 FROM student_guardians sg JOIN students st ON st.id=sg.student_id
        WHERE sg.guardian_id=guardians.id AND st.org_id=guardians.org_id AND ${s.clause}))` };
  },
});
const removeGuardian = guardianCrud.remove;
guardianCrud.remove = async function remove(user, id) {
  await this.get(user, id);
  // Deleting cascades to links, so a shared Guardian must not be removed from other families.
  const { rowCount } = await query('SELECT 1 FROM student_guardians WHERE guardian_id=$1 LIMIT 1', [id]);
  if (rowCount) throw new HttpError(409, 'This Guardian is linked to a Student', { code: 'GUARDIAN_LINKED' });
  await removeGuardian.call(this, user, id);
};
export const guardiansRouter = crudRouter(guardianCrud, { entity: 'guardian' });

/* ---------- Students (học viên) + liên kết phụ huynh ---------- */
const studentCrud = makeCrud({
  table: 'students', ownerCol: 'owner_id', defaults: ownerDefault, searchCols: ['full_name', 'phone', 'email'],
  fields: ['full_name', 'dob', 'gender', 'school', 'grade', 'phone', 'email', 'status', 'owner_id'],
});
async function assertStudentOwner(user, ownerId) {
  const s = scopeClause(user, 'id', 3);
  const { rowCount } = z.string().uuid().safeParse(ownerId).success ? await query(
    `SELECT 1 FROM users WHERE id=$1 AND org_id=$2 ${s.clause ? `AND ${s.clause}` : ''}`, [ownerId, user.orgId, ...s.params]) : { rowCount: 0 };
  if (!rowCount) throw new HttpError(403, 'The Student owner is outside your scope');
}
const { create: createStudent, update: updateStudent, remove: removeStudent } = studentCrud;
studentCrud.create = async function create(user, body) {
  if (body?.owner_id != null) await assertStudentOwner(user, body.owner_id);
  return createStudent.call(this, user, body);
};
studentCrud.update = async function update(user, id, body) {
  const current = await this.get(user, id);
  if (body && Object.hasOwn(body, 'owner_id') && body.owner_id !== current.owner_id) await assertStudentOwner(user, body.owner_id);
  return updateStudent.call(this, user, id, body);
};
studentCrud.remove = async function remove(user, id) {
  await this.get(user, id);
  const { rowCount } = await query(`SELECT 1 FROM leads WHERE converted_student_id=$1
    UNION ALL SELECT 1 FROM registrations WHERE student_id=$1 LIMIT 1`, [id]);
  if (rowCount) throw new HttpError(409, 'A converted or registered Student is kept for history', { code: 'STUDENT_HISTORY_EXISTS' });
  await removeStudent.call(this, user, id);
};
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
  await guardianCrud.get(req.user, b.guardianId); // 404 outside scope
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
leadsRouter.use(authorize('counselor','manager'));

export const teamHandoverRequestsRouter = Router();
teamHandoverRequestsRouter.use(authorize('manager'));
teamHandoverRequestsRouter.get('/', ah(async (req, res) => {
  if (req.query.status !== 'pending') throw new HttpError(400, 'Only pending handover requests can be listed');
  res.json(await listIncomingLeadTeamHandoverRequests(req.user));
}));
teamHandoverRequestsRouter.post('/:id/decision', ah(async (req, res) => {
  res.json(await decideLeadTeamHandoverRequest(req.user, req.params.id, req.body,
    { requestId: req.requestId, ip: req.ip }));
}));

export const classIntakesRouter = Router();
classIntakesRouter.use(authorize('counselor','manager'));
classIntakesRouter.get('/', ah(async (req, res) => {
  res.json(await listClassIntakes(req.user, req.query));
}));
classIntakesRouter.post('/', authorize('manager'), ah(async (req, res) => {
  const intake = await createClassIntake(req.user, req.body, { ip: req.ip });
  res.status(201).json(intake);
}));
classIntakesRouter.patch('/:id', authorize('manager'), ah(async (req, res) => {
  res.json(await updateClassIntake(req.user, req.params.id, req.body, { ip: req.ip }));
}));
classIntakesRouter.delete('/:id', (_req, res) => res.status(405).json({ code: 'METHOD_NOT_ALLOWED', message: 'Class intakes are closed, not deleted' }));

export const registrationsRouter = Router();
registrationsRouter.use(authorize('counselor','manager'));
registrationsRouter.get('/', ah(async (req, res) => {
  res.json(await listStudentRegistrations(req.user, req.query));
}));

export const appointmentsRouter = Router();
appointmentsRouter.use(authorize('counselor','manager'));
appointmentsRouter.get('/', ah(async (req, res) => {
  res.json(await listAppointments(req.user, req.query));
}));
registrationsRouter.patch('/:id/cancel', authorize('manager'), ah(async (req, res) => {
  res.json(await cancelClassRegistration(req.user, req.params.id, req.body, { ip: req.ip }));
}));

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

leadsRouter.get('/assignment/workload', authorize('manager'), ah(async (req, res) => {
  res.json(await getAssignmentWorkload(req.user));
}));

leadsRouter.post('/assignments', authorize('manager'), ah(async (req, res) => {
  res.json(await bulkAssignLeads(req.user, req.body, { requestId: req.requestId, ip: req.ip }));
}));

leadsRouter.post('/:id/team-handover-requests', authorize('manager'), ah(async (req, res) => {
  const request = await requestLeadTeamHandover(req.user, req.params.id, req.body,
    { requestId: req.requestId, ip: req.ip });
  res.status(201).json(request);
}));

leadsRouter.get('/:id', ah(async (req, res) => {
  res.json(await getLeadDetail(req.user, req.params.id));
}));

leadsRouter.get('/:id/course-suggestions', ah(async (req, res) => {
  res.json(await suggestCourses(req.user, req.params.id));
}));

leadsRouter.get('/:id/interactions', ah(async (req, res) => {
  res.json(await listLeadInteractions(req.user, req.params.id));
}));

leadsRouter.post('/:id/interactions', ah(async (req, res) => {
  const interaction = await createLeadInteraction(req.user, req.params.id, req.body, { ip: req.ip });
  res.status(201).json(interaction);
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

leadsRouter.post('/:id/archive', authorize('manager'), ah(async (req, res) => {
  const lead = await archiveLead(req.user, req.params.id, { requestId: req.requestId, ip: req.ip });
  res.json(lead);
}));

// Keep generic deletion from bypassing soft-archive policy.
leadsRouter.delete('/:id', (_req, res) => res.status(405).json({ code: 'METHOD_NOT_ALLOWED', message: 'Leads are archived, not deleted' }));
leadsRouter.use(legacyLeadRoutes);

// Convert the Lead to a Student; class registration owns the later Enrolled stage transition.
leadsRouter.post('/:id/convert', ah(async (req, res) => {
  const body = z.object({
    student: z.object({
      full_name: z.string().trim().min(1).max(200),
      dob: z.string().date().nullable().optional(),
      phone: z.string().trim().max(40).nullable().optional(),
      email: z.string().trim().email().max(320).nullable().optional(),
    }).strict(),
    guardian: z.object({
      full_name: z.string().trim().max(200).nullable().optional(),
      relationship: z.string().trim().max(80).nullable().optional(),
      phone: z.string().trim().max(40).nullable().optional(),
      email: z.string().trim().email().max(320).nullable().optional(),
    }).strict().optional(),
  }).strict().parse(req.body);
  const studentPhone = normalizeVietnamesePhone(body.student.phone, 'student.phone');
  const studentEmail = normalizeEmail(body.student.email);
  const guardianName = body.guardian?.full_name?.trim() || null;
  const guardianPhone = normalizeVietnamesePhone(body.guardian?.phone, 'guardian.phone');
  const guardianEmail = normalizeEmail(body.guardian?.email);
  if ((guardianPhone || guardianEmail || body.guardian?.relationship) && !guardianName) {
    throw new HttpError(400, 'Guardian name is required when guardian details are provided', {
      fieldErrors: { 'guardian.full_name': ['Enter the guardian name'] },
    });
  }
  const result = await tx(async (c) => {
    const scope = leadTeamReadScopeClause(req.user, 'l.owner_id', 'l.team_id', 3);
    const { rows: [lead] } = await c.query(`SELECT l.* FROM leads l
      WHERE l.id=$1 AND l.org_id=$2 AND l.archived_at IS NULL AND ${scope.clause} FOR UPDATE`,
    [req.params.id, req.user.orgId, ...scope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');
    if (lead.converted_student_id) throw new HttpError(409, 'This Lead has already been converted to a Student', { code: 'LEAD_ALREADY_CONVERTED' });
    if (!['consulting','trial'].includes(lead.status)) throw new HttpError(409, 'Only a Consulting or Trial Lead can be converted to a Student', { code: 'LEAD_NOT_READY_FOR_CONVERSION' });
    const { rows: [student] } = await c.query(
      `INSERT INTO students(org_id,full_name,dob,phone,email,owner_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [lead.org_id, body.student.full_name, body.student.dob || null, studentPhone, studentEmail, lead.owner_id]);
    if (guardianName) {
      if (guardianPhone) await c.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`${lead.org_id}:guardian-phone:${guardianPhone}`]);
      let guardian;
      if (guardianPhone) {
        const { rows: [existing] } = await c.query(`SELECT id FROM guardians
          WHERE org_id=$1 AND CASE
            WHEN regexp_replace(COALESCE(phone,''),'[^0-9+]','','g') ~ '^\\+84[0-9]{9}$'
              THEN regexp_replace(COALESCE(phone,''),'[^0-9+]','','g')
            WHEN regexp_replace(COALESCE(phone,''),'[^0-9+]','','g') ~ '^84[0-9]{9}$'
              THEN '+' || regexp_replace(COALESCE(phone,''),'[^0-9+]','','g')
            WHEN regexp_replace(COALESCE(phone,''),'[^0-9+]','','g') ~ '^0[0-9]{9}$'
              THEN '+84' || substring(regexp_replace(COALESCE(phone,''),'[^0-9+]','','g') from 2)
            ELSE NULL END=$2 LIMIT 1 FOR UPDATE`,
        [lead.org_id, guardianPhone]);
        guardian = existing;
      }
      if (!guardian) {
        const { rows: [created] } = await c.query(
          `INSERT INTO guardians(org_id,full_name,phone,email) VALUES ($1,$2,$3,$4) RETURNING id`,
          [lead.org_id, guardianName, guardianPhone, guardianEmail]);
        guardian = created;
      }
      await c.query(`INSERT INTO student_guardians(student_id,guardian_id,relationship,is_primary) VALUES ($1,$2,$3,true)`,
        [student.id, guardian.id, body.guardian.relationship?.trim() || null]);
    }
    await c.query(`UPDATE leads SET converted_student_id=$1,converted_at=now(),updated_at=now(),version=version+1 WHERE id=$2`, [student.id, lead.id]);
    await appendAudit(c, {
      orgId: req.user.orgId, actorId: req.user.id, action: 'convert', entityType: 'lead', entityId: lead.id, ip: req.ip,
      changes: { studentId: student.id, pipelineStageUnchanged: lead.status },
    });
    return { student, leadId: lead.id, stage: lead.status };
  });
  res.status(201).json(result);
}));

leadsRouter.post('/:id/registrations', ah(async (req, res) => {
  const result = await enrollLeadInClass(req.user, req.params.id, req.body, { requestId: req.requestId, ip: req.ip });
  res.status(201).json(result);
}));

leadsRouter.post('/:id/appointments', authorize('counselor','manager'), ah(async (req, res) => {
  const appointment = await scheduleLeadAppointment(req.user, req.params.id, req.body, { requestId: req.requestId, ip: req.ip });
  res.status(201).json(appointment);
}));

leadsRouter.post('/:leadId/appointments/:appointmentId/result', authorize('counselor','manager'), ah(async (req, res) => {
  const result = await saveTrialResult(req.user, req.params.leadId, req.params.appointmentId, req.body,
    { requestId: req.requestId, ip: req.ip });
  res.status(201).json(result);
}));

leadsRouter.patch('/:leadId/appointments/:appointmentId/result', authorize('counselor','manager'), ah(async (req, res) => {
  res.json(await updateTrialResult(req.user, req.params.leadId, req.params.appointmentId, req.body, { ip: req.ip }));
}));

// Keep the earlier /assign URL working while the contract uses /assignment.
const assignLeadHandler = ah(async (req, res) => {
  res.json(await assignLead(req.user, req.params.id, req.body, { requestId: req.requestId, ip: req.ip }));
});
leadsRouter.patch('/:id/assignment', authorize('manager'), assignLeadHandler);
leadsRouter.patch('/:id/assign', authorize('manager'), assignLeadHandler);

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
  if (!st) throw new HttpError(404, 'Pipeline stage not found');
  const status = st.is_won ? 'enrolled' : st.is_lost ? 'lost' : 'open';
  const { rows: [e] } = await query(
    `UPDATE enrollments SET stage_id=$1, status=$2, updated_at=now() WHERE id=$3 AND org_id=$4 RETURNING *`,
    [stageId, status, req.params.id, req.user.orgId]);
  // TODO: khi status = 'enrolled' và có lead_id chưa convert -> gọi logic convert lead
  res.json(e);
}));

/* ---------- Activities & Tasks ---------- */
const activityFields = ['type', 'subject', 'content', 'lead_id', 'student_id', 'enrollment_id', 'occurred_at'];
const activitiesCrud = makeCrud({
  table: 'activities', orderBy: 'occurred_at DESC', defaults: (u) => ({ user_id: u.id }), searchCols: ['subject'],
  fields: activityFields,
});
export const activitiesRouter = Router();

function activityLeadVisibility(actor, startIdx) {
  if (!['manager', 'counselor'].includes(actor.role)) return { clause: 'FALSE', params: [] };
  // Team scope (F03): NULL-team Leads are quarantined, including for former owners.
  const scope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', startIdx);
  if (actor.role !== 'counselor') return scope;
  return {
    clause: `l.team_id IS NOT NULL AND (${scope.clause} OR EXISTS (SELECT 1 FROM lead_assignment_history h
      WHERE h.org_id=l.org_id AND h.lead_id=l.id AND h.from_owner_id=$${startIdx + scope.params.length}))`,
    params: [...scope.params, actor.id],
  };
}

activitiesRouter.get('/', ah(async (req, res) => {
  const page = Math.max(+req.query.page || 1, 1);
  const limit = Math.min(+req.query.limit || 20, 100);
  const params = [req.user.orgId];
  const conditions = ['a.org_id=$1'];
  const visibility = activityLeadVisibility(req.user, 2);
  params.push(...visibility.params);
  conditions.push(`(a.lead_id IS NULL OR EXISTS (SELECT 1 FROM leads l
    WHERE l.id=a.lead_id AND l.org_id=a.org_id AND ${visibility.clause}))`);
  for (const [key, value] of Object.entries(req.query)) {
    if (activityFields.includes(key) && value !== undefined && value !== '') {
      params.push(value);
      conditions.push(`a.${key}=$${params.length}`);
    }
  }
  if (req.query.q) {
    params.push(`%${req.query.q}%`);
    conditions.push(`a.subject ILIKE $${params.length}`);
  }
  const where = conditions.join(' AND ');
  const { rows } = await query(`SELECT a.* FROM activities a WHERE ${where}
    ORDER BY a.occurred_at DESC LIMIT ${limit} OFFSET ${(page - 1) * limit}`, params);
  const { rows: [{ count }] } = await query(`SELECT count(*)::int FROM activities a WHERE ${where}`, params);
  res.json({ data: rows, total: count, page, limit });
}));

activitiesRouter.get('/:id', ah(async (req, res) => {
  const visibility = activityLeadVisibility(req.user, 3);
  const { rows: [activity] } = await query(`SELECT a.* FROM activities a
    WHERE a.id=$1 AND a.org_id=$2
      AND (a.lead_id IS NULL OR EXISTS (SELECT 1 FROM leads l
        WHERE l.id=a.lead_id AND l.org_id=a.org_id AND ${visibility.clause}))`,
  [req.params.id, req.user.orgId, ...visibility.params]);
  if (!activity) throw new HttpError(404, 'Activity not found');
  res.json(activity);
}));

activitiesRouter.post('/', authorize('admin', 'manager', 'counselor'), auditable('activity', 'create'), ah(async (req, res) => {
  if (req.body?.lead_id) {
    throw new HttpError(400, 'Create Lead activities through /api/leads/:id/interactions');
  }
  const row = await activitiesCrud.create(req.user, req.body);
  res.locals.entityId = row.id;
  res.status(201).json(row);
}));
activitiesRouter.patch('/:id', (_req, res) => res.status(405).json({
  code: 'METHOD_NOT_ALLOWED', message: 'Activities are append-only and cannot be edited',
}));
activitiesRouter.delete('/:id', (_req, res) => res.status(405).json({
  code: 'METHOD_NOT_ALLOWED', message: 'Activities are retained and cannot be deleted',
}));

export const tasksRouter = Router();
tasksRouter.use(authorize('counselor', 'manager'));

tasksRouter.get('/', ah(async (req, res) => {
  res.json(await listFollowUpTasks(req.user, req.query));
}));

tasksRouter.post('/', ah(async (req, res) => {
  const result = await createFollowUpTask(req.user, req.body, { requestId: req.requestId, ip: req.ip });
  res.status(201).json(result);
}));

tasksRouter.get('/:id', ah(async (req, res) => {
  res.json(await getFollowUpTaskDetail(req.user, req.params.id));
}));

tasksRouter.patch('/:id/reschedule', ah(async (req, res) => {
  res.json(await rescheduleFollowUpTask(req.user, req.params.id, req.body, { requestId: req.requestId, ip: req.ip }));
}));

tasksRouter.patch('/:id/complete', ah(async (req, res) => {
  res.json(await completeFollowUpTask(req.user, req.params.id, req.body, { requestId: req.requestId, ip: req.ip }));
}));

tasksRouter.delete('/:id', ah(async (req, res) => {
  res.json(await cancelFollowUpTask(req.user, req.params.id, { ip: req.ip }));
}));
