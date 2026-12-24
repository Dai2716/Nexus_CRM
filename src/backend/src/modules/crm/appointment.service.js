import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { scopeClause } from '../../utils/scope.js';
import { leadTeamReadScopeClause, requireEligibleCounselor } from './lead-policy.js';

const uuid = z.string().uuid();
const isoDateTime = z.string().datetime({ offset: true });
export const scheduleAppointmentSchema = z.object({
  appointment_type: z.enum(['placement_test','trial_class']),
  start_at: isoDateTime,
  end_at: isoDateTime,
  room: z.string().trim().min(1).max(120),
  owner_id: uuid.optional(),
}).strict();

export async function scheduleLeadAppointment(actor, leadId, rawInput, { requestId, ip } = {}) {
  uuid.parse(leadId);
  const input = scheduleAppointmentSchema.parse(rawInput);
  if (Date.parse(input.end_at) <= Date.parse(input.start_at)) {
    throw new HttpError(400, 'The end time must be later than the start time.', {
      fieldErrors: { end_at: ['The end time must be later than the start time.'] },
    });
  }
  if (!['counselor','manager'].includes(actor.role)) throw new HttpError(403, 'Appointment scheduling is not permitted');

  return tx(async (client) => {
    const leadScope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
    const { rows: [lead] } = await client.query(`SELECT l.id,l.org_id,l.owner_id,l.full_name,l.status,
        l.archived_at,l.interested_course_id,l.converted_student_id
      FROM leads l WHERE l.id=$1 AND l.org_id=$2 AND l.archived_at IS NULL
        AND (${leadScope.clause}) FOR UPDATE`, [leadId, actor.orgId, ...leadScope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');
    if (!['consulting','trial'].includes(lead.status)) {
      throw new HttpError(409, 'Placement tests and trial classes can only be scheduled for Consulting or Trial leads', { code: 'LEAD_STAGE_NOT_SCHEDULABLE' });
    }

    if (actor.role === 'manager' && !input.owner_id) {
      throw new HttpError(400, 'Choose an active Counselor for this appointment', { fieldErrors: { owner_id: ['Required'] } });
    }
    let ownerId = input.owner_id ?? actor.id;
    if (!ownerId) throw new HttpError(400, 'Choose an active Counselor for this appointment', { fieldErrors: { owner_id: ['Required'] } });
    if (actor.role === 'manager') {
      await requireEligibleCounselor(client, actor, ownerId, { sameTeam: true });
    } else {
      const { rowCount } = await client.query(`SELECT 1 FROM users WHERE id=$1 AND org_id=$2 AND is_active AND role='counselor'
        AND (id=$3 OR ($4::uuid IS NOT NULL AND team_id=$4)) FOR SHARE`, [ownerId, actor.orgId, actor.id, actor.teamId]);
      if (!rowCount) throw new HttpError(403, 'Assigned staff member is unavailable');
    }
    const { rows: [assignedStaff] } = await client.query(
      'SELECT full_name FROM users WHERE id=$1 AND org_id=$2', [ownerId, actor.orgId]);

    // Serialize all creates touching either participant before checking existing intervals.
    const studentKey = lead.converted_student_id ?? lead.id;
    const lockKeys = [`appointment-staff:${actor.orgId}:${ownerId}`, `appointment-student:${actor.orgId}:${studentKey}`].sort();
    for (const key of lockKeys) await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [key]);
    const conflictLeadScope = leadTeamReadScopeClause(actor, 'other_lead.owner_id', 'other_lead.team_id', 7);
    const { rows: [conflict] } = await client.query(`SELECT a.id,a.scheduled_at,a.ends_at,a.lead_id,a.owner_id,
        staff.full_name AS staff_name,
        CASE WHEN ${conflictLeadScope.clause} THEN other_lead.full_name ELSE 'Another student' END AS student_name
      FROM appointments a
      JOIN users staff ON staff.id=a.owner_id AND staff.org_id=a.org_id
      JOIN leads other_lead ON other_lead.id=a.lead_id AND other_lead.org_id=a.org_id
      WHERE a.org_id=$1 AND a.status='scheduled' AND (a.owner_id=$2 OR a.lead_id=$3
        OR ($6::uuid IS NOT NULL AND other_lead.converted_student_id=$6))
        AND a.scheduled_at < $5::timestamptz AND a.ends_at > $4::timestamptz
      ORDER BY a.scheduled_at,a.id LIMIT 1`, [actor.orgId, ownerId, lead.id, input.start_at, input.end_at,
      lead.converted_student_id, ...conflictLeadScope.params]);
    if (conflict) {
      throw new HttpError(409, 'Appointment overlaps another scheduled appointment', {
        code: 'APPOINTMENT_TIME_CONFLICT', conflictingAppointment: {
          start_at: conflict.scheduled_at, end_at: conflict.ends_at,
          staff_name: conflict.staff_name, student_name: conflict.student_name,
        },
      });
    }

    const title = input.appointment_type === 'placement_test' ? 'Placement Test' : 'Trial Class';
    const { rows: [appointment] } = await client.query(`INSERT INTO appointments
      (org_id,lead_id,owner_id,title,scheduled_at,ends_at,room,appointment_type,course_id,created_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`, [
      actor.orgId, lead.id, ownerId, title, input.start_at, input.end_at, input.room,
      input.appointment_type, lead.interested_course_id, actor.id,
    ]);
    const dueAt = input.start_at;
    const { rows: [reminder] } = await client.query(`INSERT INTO tasks
      (org_id,title,description,due_at,status,priority,assignee_id,lead_id,created_by,appointment_id)
      VALUES ($1,$2,$3,$4,'todo','high',$5,$6,$7,$8) RETURNING id,title,due_at,status,assignee_id`, [
      actor.orgId, `Call ${lead.full_name} before ${title.toLowerCase()}`,
      `Call the student before the ${title.toLowerCase()} scheduled for ${input.start_at}.`,
      dueAt, ownerId, lead.id, actor.id, appointment.id,
    ]);
    const activityType = input.appointment_type === 'trial_class' ? 'trial_class' : 'meeting';
    await client.query(`INSERT INTO activities
      (org_id,type,subject,content,lead_id,user_id,occurred_at,appointment_id)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`, [
      actor.orgId, activityType, `${title} scheduled`,
      `${title} scheduled for this Lead.`, lead.id, actor.id, new Date().toISOString(), appointment.id,
    ]);
    await appendAudit(client, {
      orgId: actor.orgId, actorId: actor.id, action: 'schedule', entityType: 'appointment', entityId: appointment.id, ip,
      changes: { leadId: lead.id, appointmentType: input.appointment_type, startAt: input.start_at, endAt: input.end_at, room: input.room, ownerId, reminderTaskId: reminder.id },
    });
    return { ...appointment, owner_name: assignedStaff.full_name, reminder_task: reminder };
  });
}

export async function listAppointments(actor, queryParams = {}) {
  if (!['counselor','manager'].includes(actor.role)) throw new HttpError(403, 'Appointment access is not permitted');
  const filters = z.object({
    from: isoDateTime.optional(),
    to: isoDateTime.optional(),
    limit: z.coerce.number().int().min(1).max(100).default(100),
  }).strict().parse(queryParams);
  if (filters.from && filters.to && Date.parse(filters.to) <= Date.parse(filters.from)) {
    throw new HttpError(400, 'Appointment range end must be after its start');
  }
  return tx(async (client) => {
    const scope = scopeClause(actor, 'a.owner_id', 2);
    const params = [actor.orgId, ...scope.params];
    // NULL-team Leads are quarantined (F03), so their appointments stay out of the schedule list.
    const where = [`a.org_id=$1`, `a.status='scheduled'`, 'l.team_id IS NOT NULL', scope.clause].filter(Boolean);
    if (actor.role === 'manager') {
      params.push(actor.id);
      where.push(`(u.is_active OR a.owner_id=$${params.length})`);
    }
    if (actor.teamId == null) {
      where.push('FALSE');
    } else {
      params.push(actor.teamId);
      where.push(`l.team_id IS NOT NULL AND l.team_id=$${params.length}`);
    }
    if (filters.from) { params.push(filters.from); where.push(`a.scheduled_at >= $${params.length}`); }
    else where.push('a.scheduled_at >= now()');
    if (filters.to) { params.push(filters.to); where.push(`a.scheduled_at < $${params.length}`); }
    params.push(filters.limit);
    const { rows } = await client.query(`SELECT a.id,a.appointment_type,a.title,a.scheduled_at AS start_at,
        a.ends_at AS end_at,a.room,a.status,a.owner_id,u.full_name AS owner_name,
        l.id AS lead_id,l.full_name AS student_name,c.name AS course_name
      FROM appointments a JOIN users u ON u.id=a.owner_id AND u.org_id=a.org_id
      JOIN leads l ON l.id=a.lead_id AND l.org_id=a.org_id
      LEFT JOIN courses c ON c.id=a.course_id AND c.org_id=a.org_id
      WHERE ${where.join(' AND ')} ORDER BY a.scheduled_at,a.id LIMIT $${params.length}`, params);
    return { data: rows };
  }, { readOnly: true });
}
