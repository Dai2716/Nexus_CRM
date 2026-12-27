import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { scopeClause } from '../../utils/scope.js';
import { appendLeadStageHistory } from './lead-history.js';
import { assertLeadNotLost, assertStageTransition, leadTeamReadScopeClause } from './lead-policy.js';
import { assertVersion, slotsSchema } from './course-constants.js';

// DATE is returned as text: pg's local-midnight Date serializes to the previous day in Asia/Ho_Chi_Minh.
const INTAKE_COLUMNS = `id,org_id,course_id,intake_code,start_date::text AS start_date,end_date::text AS end_date,
  schedule,schedule_slots,instructor_name,capacity,occupancy,status,version,created_by,created_at,updated_at`;

const uuid = z.string().uuid();
const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
});
const createSchema = z.object({
  course_id: uuid,
  intake_code: z.string().trim().min(1).max(80),
  start_date: dateOnly,
  end_date: dateOnly,
  schedule: z.string().trim().min(1).max(500),
  schedule_slots: slotsSchema,
  instructor_name: z.string().trim().max(200).optional(),
  capacity: z.number().int().positive().max(100000),
}).strict().refine((input) => input.end_date > input.start_date, {
  message: 'End date must be after start date', path: ['end_date'],
});
const updateSchema = z.object({
  expected_version: z.number().int().positive(),
  start_date: dateOnly.optional(),
  end_date: dateOnly.optional(),
  schedule: z.string().trim().min(1).max(500).optional(),
  schedule_slots: slotsSchema.optional(),
  instructor_name: z.string().trim().max(200).nullable().optional(),
  capacity: z.number().int().positive().max(100000).optional(),
  status: z.enum(['upcoming','active','closed','cancelled']).optional(),
}).strict();
const registrationSchema = z.object({ class_intake_id: uuid }).strict();
const cancellationSchema = z.object({
  reason: z.string().trim().min(1).max(2000),
  note: z.string().trim().max(2000).optional(),
}).strict();

function assertManager(actor) {
  if (actor.role !== 'manager') throw new HttpError(403, 'Only a Manager may manage class intakes');
}

export async function listClassIntakes(actor, rawQuery = {}) {
  if (!['manager','counselor'].includes(actor.role)) throw new HttpError(403, 'Class intake access is not permitted');
  for (const key of Object.keys(rawQuery)) if (!['courseId','status'].includes(key)) throw new HttpError(400, 'Unsupported class-intake parameter');
  if (rawQuery.courseId !== undefined && !uuid.safeParse(rawQuery.courseId).success) {
    throw new HttpError(400, 'Invalid course identifier');
  }
  const { status } = rawQuery;
  if (status !== undefined && actor.role !== 'manager') throw new HttpError(403, 'Only a Manager may filter by intake status');
  if (status !== undefined && !['upcoming','active','closed','cancelled','all'].includes(status)) {
    throw new HttpError(400, 'Invalid intake status');
  }
  const statuses = status === undefined ? ['upcoming','active']
    : status === 'all' ? ['upcoming','active','closed','cancelled'] : [status];
  const params = [actor.orgId, statuses];
  const courseFilter = rawQuery.courseId ? 'AND ci.course_id=$3' : '';
  if (rawQuery.courseId) params.push(rawQuery.courseId);
  const { rows } = await tx((client) => client.query(`SELECT ci.id,ci.org_id,ci.course_id,ci.intake_code,
      ci.start_date::text AS start_date,ci.end_date::text AS end_date,ci.schedule,ci.schedule_slots,
      ci.instructor_name,ci.capacity,ci.occupancy,ci.status,ci.version,c.status AS course_status,
      c.name AS course_name,c.code AS course_code,(ci.capacity-ci.occupancy) AS remaining_seats,
      (ci.status IN ('upcoming','active') AND ci.occupancy<ci.capacity) AS is_available
    FROM class_intakes ci JOIN courses c ON c.id=ci.course_id AND c.org_id=ci.org_id
    WHERE ci.org_id=$1 AND ci.status=ANY($2::text[]) ${courseFilter}
    ORDER BY ci.start_date,ci.intake_code`, params), { readOnly: true });
  return { data: rows };
}

export async function createClassIntake(actor, rawInput, { ip } = {}) {
  assertManager(actor);
  const input = createSchema.parse(rawInput);
  try {
    return await tx(async (client) => {
    const { rowCount } = await client.query(`SELECT id FROM courses
      WHERE id=$1 AND org_id=$2 AND status='open' FOR SHARE`, [input.course_id, actor.orgId]);
    if (!rowCount) throw new HttpError(400, 'Select an active course for this class intake', {
      fieldErrors: { course_id: ['Select an active course'] },
    });
    const { rows: [intake] } = await client.query(`INSERT INTO class_intakes
      (org_id,course_id,intake_code,start_date,end_date,schedule,schedule_slots,instructor_name,capacity,created_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING ${INTAKE_COLUMNS}`, [
      actor.orgId,input.course_id,input.intake_code,input.start_date,input.end_date,input.schedule,input.schedule_slots,
      input.instructor_name ?? null,input.capacity,actor.id,
    ]);
    await appendAudit(client, {
      orgId: actor.orgId, actorId: actor.id, action: 'create', entityType: 'class_intake', entityId: intake.id, ip,
      changes: { courseId: intake.course_id, intakeCode: intake.intake_code, capacity: intake.capacity },
    });
    return intake;
    });
  } catch (error) {
    if (error.code === '23505' && error.constraint === 'class_intakes_org_id_intake_code_key') {
      throw new HttpError(409, 'This intake code is already in use', { code: 'DUPLICATE_INTAKE_CODE' });
    }
    throw error;
  }
}

export async function updateClassIntake(actor, intakeId, rawInput, { ip } = {}) {
  assertManager(actor);
  const validId = uuid.parse(intakeId);
  const input = updateSchema.parse(rawInput);
  const { expected_version: expectedVersion, ...updates } = input;
  if (!Object.keys(updates).length) throw new HttpError(400, 'No intake changes were provided');
  return tx(async (client) => {
    const { rows: [current] } = await client.query(`SELECT ${INTAKE_COLUMNS} FROM class_intakes
      WHERE id=$1 AND org_id=$2 FOR UPDATE`, [validId, actor.orgId]);
    if (!current) throw new HttpError(404, 'Class intake not found');
    assertVersion(expectedVersion, current.version, 'STALE_INTAKE_VERSION');
    const startDate = updates.start_date ?? current.start_date;
    const endDate = updates.end_date ?? current.end_date;
    if (endDate <= startDate) throw new HttpError(400, 'End date must be after start date', {
      fieldErrors: { end_date: ['End date must be after start date'] },
    });
    if (updates.capacity !== undefined && updates.capacity < current.occupancy) {
      throw new HttpError(409, 'Capacity cannot be reduced below current occupancy', {
        code: 'CAPACITY_BELOW_OCCUPANCY', occupancy: current.occupancy, capacity: updates.capacity,
      });
    }
    if (updates.status === 'cancelled' && current.occupancy > 0) {
      throw new HttpError(409, 'An intake with active registrations cannot be cancelled', { code: 'ACTIVE_REGISTRATIONS_EXIST' });
    }
    const fields = Object.keys(updates);
    const values = fields.map((field) => updates[field] ?? null);
    const assignments = fields.map((field, index) => `${field}=$${index + 1}`);
    values.push(validId, actor.orgId);
    const { rows: [saved] } = await client.query(`UPDATE class_intakes SET ${assignments.join(', ')},
      version=version+1,updated_at=now() WHERE id=$${values.length-1} AND org_id=$${values.length} RETURNING ${INTAKE_COLUMNS}`, values);
    await appendAudit(client, {
      orgId: actor.orgId, actorId: actor.id, action: 'update', entityType: 'class_intake', entityId: saved.id, ip,
      changes: { fields, version: saved.version },
    });
    return saved;
  });
}

export async function enrollLeadInClass(actor, leadId, rawInput, { requestId, ip } = {}) {
  if (!['manager','counselor'].includes(actor.role)) throw new HttpError(403, 'Class enrollment is not permitted');
  const validLeadId = uuid.parse(leadId);
  const input = registrationSchema.parse(rawInput);
  return tx(async (client) => {
    const scope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
    const { rows: [lead] } = await client.query(`SELECT l.* FROM leads l
      WHERE l.id=$1 AND l.org_id=$2 AND l.archived_at IS NULL
        ${scope.clause ? `AND ${scope.clause}` : ''} FOR UPDATE`,
    [validLeadId, actor.orgId, ...scope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');
    assertLeadNotLost(lead);
    if (!lead.converted_student_id) throw new HttpError(409, 'Convert the Lead to a Student before class enrollment', { code: 'STUDENT_CONVERSION_REQUIRED' });
    const changesLeadStage = lead.status !== 'enrolled';
    if (changesLeadStage) assertStageTransition(lead.status, 'enrolled', { role: actor.role });

    const { rowCount: studentExists } = await client.query(`SELECT id FROM students
      WHERE id=$1 AND org_id=$2 AND status='active'`, [lead.converted_student_id, actor.orgId]);
    if (!studentExists) throw new HttpError(409, 'The linked Student is not active', { code: 'STUDENT_NOT_ACTIVE' });
    const { rows: [intake] } = await client.query(`SELECT * FROM class_intakes
      WHERE id=$1 AND org_id=$2 FOR UPDATE`, [input.class_intake_id, actor.orgId]);
    if (!intake || !['upcoming','active'].includes(intake.status)) {
      throw new HttpError(404, 'Available class intake not found', { code: 'CLASS_INTAKE_UNAVAILABLE' });
    }
    const interestRows = await client.query('SELECT course_id FROM lead_courses WHERE org_id=$1 AND lead_id=$2', [actor.orgId, lead.id]);
    const interestedCourseIds = interestRows.rows.length
      ? interestRows.rows.map((row) => row.course_id)
      : (lead.interested_course_id ? [lead.interested_course_id] : []);
    if (interestedCourseIds.length && !interestedCourseIds.includes(intake.course_id)) {
      throw new HttpError(400, 'Select a class for a course of interest recorded on this Lead', {
        fieldErrors: { class_intake_id: ['Course does not match this Lead’s interests'] },
      });
    }
    const { rows: [duplicate] } = await client.query(`SELECT id FROM registrations
      WHERE org_id=$1 AND class_intake_id=$2 AND student_id=$3 AND status='active'`,
    [actor.orgId, intake.id, lead.converted_student_id]);
    if (duplicate) throw new HttpError(409, 'Student already has an active registration in this intake', {
      code: 'DUPLICATE_ACTIVE_REGISTRATION', details: { registration_id: duplicate.id },
    });
    if (intake.occupancy >= intake.capacity) throw new HttpError(409, 'Class intake is full', {
      code: 'CLASS_INTAKE_FULL', capacity: intake.capacity, occupancy: intake.occupancy,
    });

    const { rows: [registration] } = await client.query(`INSERT INTO registrations
      (org_id,class_intake_id,student_id,lead_id,registered_by)
      VALUES ($1,$2,$3,$4,$5) RETURNING *`, [actor.orgId,intake.id,lead.converted_student_id,lead.id,actor.id]);
    const { rows: [updatedIntake] } = await client.query(`UPDATE class_intakes SET occupancy=occupancy+1,
      version=version+1,updated_at=now() WHERE id=$1 AND org_id=$2 RETURNING *`, [intake.id,actor.orgId]);
    let updatedLead = lead;
    if (changesLeadStage) {
      const { rows: [savedLead] } = await client.query(`UPDATE leads SET status='enrolled',version=version+1,updated_at=now()
        WHERE id=$1 AND org_id=$2 RETURNING *`, [lead.id,actor.orgId]);
      updatedLead = savedLead;
    }
    if (changesLeadStage) await appendLeadStageHistory(client, {
      orgId: actor.orgId, leadId: lead.id, fromStage: lead.status, toStage: 'enrolled', actorId: actor.id, requestId,
    });
    await appendAudit(client, {
      orgId: actor.orgId, actorId: actor.id, action: 'class_enroll', entityType: 'registration', entityId: registration.id, ip,
      changes: { leadId: lead.id, studentId: lead.converted_student_id, classIntakeId: intake.id,
        priorStage: changesLeadStage ? lead.status : 'enrolled', stage: 'enrolled',
        stageChanged: changesLeadStage, occupancy: updatedIntake.occupancy, version: updatedLead.version },
    });
    return { registration, intake: updatedIntake, lead: updatedLead };
  });
}


export async function listStudentRegistrations(actor, rawQuery = {}) {
  if (!['manager','counselor'].includes(actor.role)) throw new HttpError(403, 'Registration access is not permitted');
  if (Object.keys(rawQuery).some((key) => key !== 'studentId') || !uuid.safeParse(rawQuery.studentId).success) {
    throw new HttpError(400, 'A valid studentId is required');
  }
  const scope = scopeClause(actor, 's.owner_id', 3);
  const { rows: studentRows } = await tx((client) => client.query(`SELECT s.id FROM students s
    WHERE s.id=$1 AND s.org_id=$2 ${scope.clause ? `AND ${scope.clause}` : ''}`,
  [rawQuery.studentId,actor.orgId,...scope.params]), { readOnly: true });
  if (!studentRows[0]) throw new HttpError(404, 'Student not found');
  const leadScope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
  const { rows } = await tx((client) => client.query(`SELECT r.*,ci.intake_code,ci.start_date,ci.end_date,
      ci.schedule,ci.instructor_name,ci.capacity,ci.occupancy,c.name AS course_name,c.code AS course_code
    FROM registrations r JOIN class_intakes ci ON ci.id=r.class_intake_id AND ci.org_id=r.org_id
    JOIN courses c ON c.id=ci.course_id AND c.org_id=ci.org_id
    WHERE r.org_id=$1 AND r.student_id=$2 AND EXISTS (SELECT 1 FROM leads l
      WHERE l.id=r.lead_id AND l.org_id=r.org_id AND ${leadScope.clause})
    ORDER BY r.registered_at DESC,r.id`, [actor.orgId,rawQuery.studentId,...leadScope.params]), { readOnly: true });
  return { data: rows };
}

export async function cancelClassRegistration(actor, registrationId, rawInput, { ip } = {}) {
  if (actor.role !== 'manager') throw new HttpError(403, 'Only a Manager may cancel a class registration');
  const id = uuid.parse(registrationId);
  const input = cancellationSchema.parse(rawInput);
  return tx(async (client) => {
    const leadScope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
    const { rows: [current] } = await client.query(`SELECT r.*,ci.occupancy,ci.intake_code
      FROM registrations r JOIN class_intakes ci ON ci.id=r.class_intake_id AND ci.org_id=r.org_id
      JOIN leads l ON l.id=r.lead_id AND l.org_id=r.org_id
      WHERE r.id=$1 AND r.org_id=$2 AND ${leadScope.clause} FOR UPDATE OF r,ci`, [id,actor.orgId,...leadScope.params]);
    if (!current) throw new HttpError(404, 'Class registration not found');
    if (current.status !== 'active') throw new HttpError(409, 'Class registration is already cancelled', {
      code: 'REGISTRATION_ALREADY_CANCELLED',
    });
    if (current.occupancy < 1) throw new HttpError(409, 'Class occupancy is inconsistent with active registrations', {
      code: 'OCCUPANCY_INCONSISTENT',
    });
    const { rows: [registration] } = await client.query(`UPDATE registrations SET status='cancelled',
      cancelled_by=$1,cancelled_at=now(),cancellation_reason=$2 WHERE id=$3 AND org_id=$4 RETURNING *`,
    [actor.id,input.reason,id,actor.orgId]);
    const { rows: [intake] } = await client.query(`UPDATE class_intakes SET occupancy=occupancy-1,
      version=version+1,updated_at=now() WHERE id=$1 AND org_id=$2 RETURNING *`, [current.class_intake_id,actor.orgId]);
    await appendAudit(client, {
      orgId: actor.orgId, actorId: actor.id, action: 'cancel', entityType: 'registration', entityId: registration.id, ip,
      changes: { studentId: registration.student_id, leadId: registration.lead_id,
        classIntakeId: registration.class_intake_id, intakeCode: current.intake_code,
        reason: input.reason, note: input.note ?? null, occupancy: intake.occupancy },
    });
    return { registration, intake };
  });
}
