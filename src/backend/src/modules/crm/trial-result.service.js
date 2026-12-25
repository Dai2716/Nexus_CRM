import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { assertExpectedVersion, assertLeadNotLost } from './lead-policy.js';
import { leadTeamReadScopeClause } from './lead-policy.js';

const uuid = z.string().uuid();
const resultFields = {
  score_value: z.number().finite().nonnegative(),
  score_scale: z.string().trim().min(1).max(120).nullable().optional(),
  score_max: z.number().finite().positive().nullable().optional(),
  recommended_level: z.string().trim().min(1).max(120),
  instructor_comments: z.string().trim().max(10000).nullable().optional(),
  admissions_recommendation: z.string().trim().max(10000).nullable().optional(),
};
const createSchema = z.object(resultFields).strict();
const editSchema = z.object({ ...resultFields, expected_version: z.number().int().positive() }).strict();

function assertWriter(actor) {
  if (!['counselor', 'manager'].includes(actor.role)) throw new HttpError(403, 'Trial result access is not permitted');
}

async function lockLead(client, actor, leadId) {
  const scope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
  const { rows: [lead] } = await client.query(`SELECT l.id,l.owner_id,l.archived_at,l.version,l.full_name,l.status
    FROM leads l WHERE l.id=$1 AND l.org_id=$2 AND (${scope.clause}) FOR UPDATE`,
  [leadId, actor.orgId, ...scope.params]);
  if (!lead) throw new HttpError(404, 'Lead not found');
  if (actor.role === 'counselor' && lead.owner_id !== actor.id) {
    throw new HttpError(404, 'Lead not found');
  }
  if (lead.archived_at) throw new HttpError(409, 'Archived leads cannot receive trial results', { code: 'ARCHIVED_LEAD' });
  assertLeadNotLost(lead);
  return lead;
}

function validateScore(input) {
  if (input.score_max != null && input.score_value > input.score_max) {
    throw new HttpError(400, 'Score must be within the supplied maximum', { fieldErrors: { score_value: ['Must not exceed score_max'] } });
  }
}

async function appointmentForWrite(client, actor, leadId, appointmentId) {
  const { rows: [appointment] } = await client.query(`SELECT id,lead_id,appointment_type,status,scheduled_at
    FROM appointments WHERE org_id=$1 AND id=$2 AND lead_id=$3 FOR UPDATE`, [actor.orgId, appointmentId, leadId]);
  if (!appointment) throw new HttpError(404, 'Appointment not found');
  if (!['placement_test','trial_class'].includes(appointment.appointment_type)) {
    throw new HttpError(400, 'This appointment type cannot receive an assessment result');
  }
  if (appointment.status === 'cancelled') throw new HttpError(409, 'Cancelled appointments cannot receive a result', { code: 'APPOINTMENT_NOT_ELIGIBLE' });
  if (appointment.status === 'scheduled' && new Date(appointment.scheduled_at).getTime() > Date.now()) {
    throw new HttpError(409, 'The appointment has not started yet', { code: 'APPOINTMENT_NOT_ELIGIBLE' });
  }
  return appointment;
}

function values(input) {
  return [input.score_value, input.score_scale ?? null, input.score_max ?? null, input.recommended_level,
    input.instructor_comments ?? null, input.admissions_recommendation ?? null];
}

export async function saveTrialResult(actor, leadId, appointmentId, rawInput, { requestId, ip } = {}) {
  uuid.parse(leadId); uuid.parse(appointmentId); assertWriter(actor);
  const input = createSchema.parse(rawInput); validateScore(input);
  return tx(async (client) => {
    const lead = await lockLead(client, actor, leadId);
    const appointment = await appointmentForWrite(client, actor, lead.id, appointmentId);
    const { rows: [existing] } = await client.query('SELECT id FROM trial_results WHERE org_id=$1 AND appointment_id=$2 FOR UPDATE', [actor.orgId, appointment.id]);
    if (existing) throw new HttpError(409, 'A result already exists for this appointment', { code: 'TRIAL_RESULT_EXISTS' });
    if (appointment.status !== 'scheduled') throw new HttpError(409, 'Completed appointments can only edit their existing result', { code: 'APPOINTMENT_NOT_ELIGIBLE' });
    const { rows: [result] } = await client.query(`INSERT INTO trial_results
      (org_id,lead_id,appointment_id,score_value,score_scale,score_max,recommended_level,instructor_comments,admissions_recommendation,created_by,updated_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$10) RETURNING *`, [actor.orgId,lead.id,appointment.id,...values(input),actor.id]);
    await client.query("UPDATE appointments SET status='completed',updated_at=now() WHERE org_id=$1 AND id=$2", [actor.orgId, appointment.id]);
    const { rows: [activity] } = await client.query(`INSERT INTO activities
      (org_id,lead_id,user_id,type,subject,content,occurred_at)
      VALUES ($1,$2,$3,'trial_class','Assessment result recorded',$4,clock_timestamp()) RETURNING id`,
    [actor.orgId,lead.id,actor.id,`${appointment.appointment_type === 'placement_test' ? 'Placement test' : 'Trial class'} result recorded.`]);
    await appendAudit(client, { orgId: actor.orgId, actorId: actor.id, action: 'create', entityType: 'trial_result', entityId: result.id, ip,
      changes: { lead_id: lead.id, appointment_id: appointment.id, result: { ...result }, activity_id: activity.id, request_id: requestId ?? null } });
    return { ...result, appointment_status: 'completed' };
  });
}

export async function updateTrialResult(actor, leadId, appointmentId, rawInput, { ip } = {}) {
  uuid.parse(leadId); uuid.parse(appointmentId); assertWriter(actor);
  const input = editSchema.parse(rawInput); validateScore(input);
  return tx(async (client) => {
    await lockLead(client, actor, leadId);
    const appointment = await appointmentForWrite(client, actor, leadId, appointmentId);
    if (appointment.status !== 'completed') throw new HttpError(409, 'Only a completed appointment result can be edited', { code: 'APPOINTMENT_NOT_ELIGIBLE' });
    const { rows: [current] } = await client.query('SELECT * FROM trial_results WHERE org_id=$1 AND lead_id=$2 AND appointment_id=$3 FOR UPDATE', [actor.orgId,leadId,appointmentId]);
    if (!current) throw new HttpError(404, 'Trial result not found');
    if (input.expected_version !== current.version) throw new HttpError(409, 'Trial result changed since it was loaded', { code: 'STALE_TRIAL_RESULT_VERSION', current_version: current.version });
    const { rows: [saved] } = await client.query(`UPDATE trial_results SET score_value=$1,score_scale=$2,score_max=$3,recommended_level=$4,
      instructor_comments=$5,admissions_recommendation=$6,version=version+1,updated_by=$7,updated_at=now()
      WHERE org_id=$8 AND id=$9 AND version=$10 RETURNING *`, [...values(input),actor.id,actor.orgId,current.id,input.expected_version]);
    if (!saved) throw new HttpError(409, 'Trial result changed since it was loaded', { code: 'STALE_TRIAL_RESULT_VERSION' });
    await appendAudit(client, { orgId: actor.orgId, actorId: actor.id, action: 'update', entityType: 'trial_result', entityId: saved.id, ip,
      changes: { before: current, after: saved } });
    return { ...saved, appointment_status: appointment.status };
  });
}

export async function getLatestAssessedLevel(client, orgId, leadId) {
  const { rows: [row] } = await client.query(`SELECT tr.recommended_level FROM trial_results tr
    JOIN appointments a ON a.org_id=tr.org_id AND a.id=tr.appointment_id
    WHERE tr.org_id=$1 AND tr.lead_id=$2 AND a.status='completed'
    ORDER BY a.scheduled_at DESC,tr.created_at DESC,tr.id DESC LIMIT 1`, [orgId,leadId]);
  return row?.recommended_level ?? null;
}
