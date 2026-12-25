import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';
import { assertLeadNotLost, leadTeamReadScopeClause } from '../crm/lead-policy.js';
import { loadCourseSuggestions } from '../crm/course-suggestion.service.js';
import { EMAIL_DRAFT_PURPOSES, EMAIL_DRAFT_LANGUAGES, EMAIL_DRAFT_TONES, emailDraftRequestSchema } from './email-draft.schema.js';

const identitySchema = z.object({ id: z.string().uuid(), orgId: z.string().uuid(), sessionId: z.string().uuid() });
const leadIdSchema = z.string().uuid();

// Internal transaction primitive, also reusable at quota admission. Only trusted
// middleware identity is accepted; role/team claims are refreshed from the DB.
export async function loadEmailLeadContext(client, identity, leadId) {
  const parsed = identitySchema.safeParse(identity);
  if (!parsed.success) throw new HttpError(401, 'Unauthenticated');
  const id = leadIdSchema.parse(leadId);
  const { id: userId, orgId, sessionId } = parsed.data;
  const { rows: [user] } = await client.query(`SELECT u.id,u.org_id,u.team_id,u.role,u.full_name,u.email
    FROM users u JOIN auth_sessions s ON s.user_id=u.id
    WHERE u.id=$1 AND u.org_id=$2 AND s.id=$3 AND u.is_active
      AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp()`, [userId, orgId, sessionId]);
  if (!user) throw new HttpError(401, 'Unauthenticated');

  const actor = { id: user.id, orgId: user.org_id, teamId: user.team_id, role: user.role, sessionId };
  const scope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
  const { rows: [lead] } = await client.query(`SELECT l.id,l.full_name,l.guardian_name,l.archived_at,l.status,
      l.email,l.phone,l.guardian_email,l.guardian_phone
    FROM leads l WHERE l.id=$1 AND l.org_id=$2 AND ${scope.clause}`, [id, actor.orgId, ...scope.params]);
  if (!lead) throw new HttpError(404, 'Lead not found');
  if (lead.archived_at) throw new HttpError(409, 'Lead is archived', { code: 'ARCHIVED_LEAD' });
  assertLeadNotLost(lead);

  // Never serialize this internal object as an API response/provider prompt.
  // Only `lead` is public; names/contacts are request-local minimizer inputs.
  return {
    actor,
    lead: { id: lead.id, displayName: lead.full_name },
    personalization: { learnerName: lead.full_name, guardianName: lead.guardian_name ?? null, senderName: user.full_name },
    privateContacts: { emails: [lead.email, lead.guardian_email, user.email].filter(Boolean),
      phones: [lead.phone, lead.guardian_phone].filter(Boolean) },
  };
}

export async function getEmailLeadContext(identity, leadId) {
  return tx((client) => loadEmailLeadContext(client, identity, leadId), { readOnly: true });
}

const contextUnavailable = () => new HttpError(422, 'Required email context is unavailable', { code: 'AI_CONTEXT_UNAVAILABLE' });
const contextChanged = () => new HttpError(409, 'Email context changed', { code: 'AI_CONTEXT_CHANGED' });
const appointmentTypes = ['placement_test', 'trial_class'];

function uniqueCourses(suggestions) {
  const courses = new Map();
  for (const item of suggestions) {
    if (!courses.has(item.course_id)) courses.set(item.course_id, {
      id: item.course_id, code: item.course_code, name: item.course_name, level: item.course_level,
      durationWeeks: item.duration_weeks, tuition: item.tuition, hasAvailableIntake: false,
    });
    if (item.remaining_seats > 0) courses.get(item.course_id).hasAvailableIntake = true;
  }
  return [...courses.values()];
}

function appointmentProjection(row) {
  const start = new Date(row.scheduled_at); const end = new Date(row.ends_at);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) return null;
  if (!appointmentTypes.includes(row.appointment_type) || typeof row.room !== 'string'
    || !row.room.trim() || row.room.trim().length > 120) return null;
  return { id: row.id, courseId: row.course_id, type: row.appointment_type,
    startAt: start.toISOString(), endAt: end.toISOString(), room: row.room.trim(), timezone: 'Asia/Ho_Chi_Minh' };
}

function boundSummary(value) {
  // This bounded CRM text is still untrusted; provider sanitization belongs to
  // the content boundary. Do not expose it in the options response.
  let text = (value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, 500);
  if (/[\ud800-\udbff]$/.test(text)) text = text.slice(0, -1);
  return text;
}

// Internal request-local context only. Call for every generation/rewrite; never
// accept an earlier browser options response as authorization or current facts.
export async function loadEmailContext(client, identity, leadId, courseOptions = {}) {
  const base = await loadEmailLeadContext(client, identity, leadId);
  let courses = []; const contextIssues = [];
  try {
    const suggestions = await loadCourseSuggestions(client, base.actor, base.lead.id, courseOptions);
    courses = uniqueCourses(suggestions.data);
    if (!courses.length) contextIssues.push('NO_SUITABLE_COURSE');
  } catch (error) {
    if (!(error instanceof HttpError && error.status === 422 && error.details?.code === 'INSUFFICIENT_LEARNING_PROFILE')) throw error;
    contextIssues.push('COURSE_PROFILE_INCOMPLETE');
  }

  let appointments = [];
  if (courses.length) {
    const { rows } = await client.query(`SELECT a.id,a.course_id,a.appointment_type,a.scheduled_at,a.ends_at,a.room
      FROM appointments a WHERE a.org_id=$1 AND a.lead_id=$2 AND a.course_id=ANY($3::uuid[])
        AND a.status='scheduled' AND a.scheduled_at>clock_timestamp() AND a.ends_at>a.scheduled_at
        AND a.appointment_type IN ('placement_test','trial_class')
        AND char_length(btrim(a.room)) BETWEEN 1 AND 120
      ORDER BY a.scheduled_at,a.id`, [base.actor.orgId, base.lead.id, courses.map((course) => course.id)]);
    appointments = rows.map(appointmentProjection).filter(Boolean);
  }
  const { rows: consultations } = await client.query(`SELECT a.type,a.occurred_at,left(a.content,500) AS summary
    FROM activities a WHERE a.org_id=$1 AND a.lead_id=$2 AND a.type IN ('call','meeting','note')
    ORDER BY a.occurred_at DESC,a.id DESC LIMIT 3`, [base.actor.orgId, base.lead.id]);

  return { ...base, courses, appointments, contextIssues, recentConsultations: consultations.map((item) => ({
    type: item.type, occurredAt: new Date(item.occurred_at).toISOString(), summary: boundSummary(item.summary),
  })) };
}

export async function getEmailContext(identity, leadId, courseOptions = {}) {
  return tx((client) => loadEmailContext(client, identity, leadId, courseOptions),
    { isolation: 'REPEATABLE READ', readOnly: true });
}

// Public choices only. Mode/quota/no-store headers are added by orchestration.
export function emailContextOptions(context) {
  return {
    lead: { id: context.lead.id, displayName: context.lead.displayName },
    purposes: [...EMAIL_DRAFT_PURPOSES], languages: [...EMAIL_DRAFT_LANGUAGES], tones: [...EMAIL_DRAFT_TONES],
    courses: context.courses.map(({ id, code, name, level }) => ({ id, code, name, level })),
    appointments: context.appointments.map(({ id, courseId, type, startAt, endAt, room }) => ({ id, courseId, type, startAt, endAt, room })),
    contextIssues: [...context.contextIssues],
  };
}

// The caller must load fresh authorized context in the current request before
// selecting it. This result remains internal and is not yet a provider payload.
export function selectEmailDraftContext(context, rawInput, { now = Date.now() } = {}) {
  const input = emailDraftRequestSchema.parse(rawInput);
  if (input.leadId !== context.lead.id) throw contextChanged();
  if (context.contextIssues.length || !context.courses.length) throw contextUnavailable();
  const course = context.courses.find((item) => item.id === input.courseId);
  if (!course) throw contextChanged();
  let appointment = null;
  if (['appointment_confirmation', 'trial_reminder'].includes(input.purpose)) {
    const eligible = context.appointments.filter((item) => item.courseId === course.id
      && Date.parse(item.startAt) > now && Date.parse(item.endAt) > Date.parse(item.startAt)
      && (input.purpose === 'trial_reminder' ? item.type === 'trial_class' : appointmentTypes.includes(item.type)));
    if (!eligible.length) throw contextUnavailable();
    appointment = eligible.find((item) => item.id === input.appointmentId);
    if (!appointment) throw contextChanged();
  }
  return { actor: context.actor, lead: context.lead, personalization: context.personalization, privateContacts: context.privateContacts,
    course, appointment, recentConsultations: context.recentConsultations };
}
