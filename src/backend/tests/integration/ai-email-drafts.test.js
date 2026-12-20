import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { authenticate } from '../../src/middleware/auth.js';
import { getEmailLeadContext, getEmailContext, emailContextOptions, selectEmailDraftContext }
  from '../../src/modules/ai/email-context.service.js';
import { suggestCourses } from '../../src/modules/crm/course-suggestion.service.js';
import { prepareEmailDraftContent } from '../../src/modules/ai/email-content.js';
import { HttpError } from '../../src/utils/errors.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

// Service integration through real login/session middleware. Production F09
// routes are tested separately when the orchestration task connects them.
let http;
test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  http = await requestApp();
});
test.after(async () => {
  try { if (http) await http.close(); } finally { await pool.end(); }
});

async function withStaff(run) {
  const fixture = await staffFixture(pool);
  try { return await run(fixture); }
  finally {
    await assertTestDatabase(pool);
    await pool.query('DELETE FROM lead_assignment_history WHERE org_id=$1', [fixture.orgId]);
    await pool.query('DELETE FROM leads WHERE org_id=$1', [fixture.orgId]);
    await fixture.cleanup();
  }
}
const createLead = async (f, ownerId = f.users.counselorA.id, extra = {}) => (await pool.query(`INSERT INTO leads
  (org_id,full_name,guardian_name,email,phone,owner_id,archived_at,archived_by,team_id)
  VALUES ($1,'Synthetic Learner','Synthetic Guardian','synthetic@example.test','0900000000',$2,$3,$4,$5) RETURNING id`,
[f.orgId, ownerId, extra.archivedAt ?? null, extra.archivedAt ? f.users.manager.id : null,
  ownerId === f.users.counselorB.id ? f.teams[1] : f.teams[0]])).rows[0].id;
function authenticatedActor(token) {
  const req = { headers: token ? { authorization: `Bearer ${token}` } : {} };
  return new Promise((resolve, reject) => {
    authenticate(req, {}, (error) => error ? reject(error) : resolve(req.user));
  });
}
const readContext = async (token, leadId) => getEmailLeadContext(await authenticatedActor(token), leadId);
const status = (expected, code) => (error) => error instanceof HttpError && error.status === expected
  && (!code || error.details?.code === code);

test('F09 T005: real Counselor session reads only permitted Lead projection', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const token = await loginFixture(http, f);
  const result = await readContext(token, leadId);
  assert.deepEqual(result.lead, { id: leadId, displayName: 'Synthetic Learner' });
  assert.deepEqual(result.personalization, { learnerName: 'Synthetic Learner', guardianName: 'Synthetic Guardian',
    senderName: 'Synthetic counselorA' });
  assert.ok(result.privateContacts.emails.includes('synthetic@example.test'));
  assert.deepEqual(result.privateContacts.phones, ['0900000000']);
  assert.doesNotMatch(JSON.stringify(result.lead), /example\.test|0900000000|password_hash/);
  await assert.rejects(readContext(undefined, leadId), status(401));
}));

test('F09 T005: Manager can read own, team and unassigned team Leads but not another team', async () => withStaff(async (f) => {
  const token = await loginFixture(http, f, 'manager');
  for (const owner of [f.users.manager.id, f.users.counselorA.id, null]) {
    const leadId = await createLead(f, owner);
    assert.equal((await readContext(token, leadId)).lead.id, leadId);
  }
  await assert.rejects(readContext(token, await createLead(f, f.users.counselorB.id)), status(404));
}));

test('F09 T005: Admin is forbidden even for an existing Lead in the organization', async () => withStaff(async (f) => {
  const token = await loginFixture(http, f, 'admin');
  await assert.rejects(readContext(token, await createLead(f)), status(403));
}));

test('F09 T005: foreign organization and missing Lead both return scope-hiding 404', async () => withStaff(async (f) => {
  const token = await loginFixture(http, f, 'manager');
  await withStaff(async (other) => {
    await assert.rejects(readContext(token, await createLead(other, null)), status(404));
  });
  await assert.rejects(readContext(token, randomUUID()), status(404));
}));

test('F09 T005: assignment history grants no drafting access to former Counselor', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const formerToken = await loginFixture(http, f);
  await pool.query('UPDATE leads SET owner_id=$1 WHERE id=$2 AND org_id=$3', [f.users.counselorB.id, leadId, f.orgId]);
  await pool.query(`INSERT INTO lead_assignment_history(org_id,lead_id,from_owner_id,to_owner_id,actor_id,note)
    VALUES ($1,$2,$3,$4,$5,'Synthetic handover')`,
  [f.orgId, leadId, f.users.counselorA.id, f.users.counselorB.id, f.users.manager.id]);
  await assert.rejects(readContext(formerToken, leadId), status(404));
  const currentToken = await loginFixture(http, f, 'counselorB');
  assert.equal((await readContext(currentToken, leadId)).lead.id, leadId);
}));

test('F09 T005: archived Lead conflicts only after scope authorization', async () => withStaff(async (f) => {
  const leadId = await createLead(f, f.users.counselorA.id, { archivedAt: new Date() });
  await assert.rejects(readContext(await loginFixture(http, f), leadId), status(409, 'ARCHIVED_LEAD'));
  await assert.rejects(readContext(await loginFixture(http, f, 'counselorB'), leadId), status(404));
}));

test('F09 T005: service rechecks session revocation after middleware authentication', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const token = await loginFixture(http, f);
  const actor = await authenticatedActor(token);
  await pool.query('UPDATE auth_sessions SET revoked_at=clock_timestamp() WHERE id=$1 AND user_id=$2', [actor.sessionId, actor.id]);
  await assert.rejects(getEmailLeadContext(actor, leadId), status(401));
  await assert.rejects(readContext(token, leadId), status(401));
}));

test('F09 T005: service rechecks session expiry after middleware authentication', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const actor = await authenticatedActor(await loginFixture(http, f));
  await pool.query(`UPDATE auth_sessions SET created_at=clock_timestamp()-interval '2 seconds',
    expires_at=clock_timestamp()-interval '1 second' WHERE id=$1 AND user_id=$2`,
    [actor.sessionId, actor.id]);
  await assert.rejects(getEmailLeadContext(actor, leadId), status(401));
}));

test('F09 T005: service rechecks account activation after middleware authentication', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const actor = await authenticatedActor(await loginFixture(http, f));
  await pool.query('UPDATE users SET is_active=false WHERE id=$1 AND org_id=$2', [actor.id, f.orgId]);
  await assert.rejects(getEmailLeadContext(actor, leadId), status(401));
}));

test('F09 T005: service uses changed role and current team rather than stale middleware claims', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const actor = await authenticatedActor(await loginFixture(http, f, 'manager'));
  await pool.query('UPDATE users SET team_id=$1 WHERE id=$2 AND org_id=$3', [f.teams[1], actor.id, f.orgId]);
  await assert.rejects(getEmailLeadContext(actor, leadId), status(404));
  await pool.query("UPDATE users SET role='admin' WHERE id=$1 AND org_id=$2", [actor.id, f.orgId]);
  await assert.rejects(getEmailLeadContext(actor, leadId), status(403));
}));

test('F09 T005: service binds refreshed identity to authenticated organization', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const actor = await authenticatedActor(await loginFixture(http, f));
  await assert.rejects(getEmailLeadContext({ ...actor, orgId: randomUUID() }, leadId), status(401));
}));

// These service-isolation cases supply a synthetic assessed level. Public-route
// coverage in ai-email-context.test.js instead reads persisted F04 results.
const assessedB2 = { resolveLevel: async () => 'B2' };
const generateInput = (leadId, courseId, extra = {}) => ({ operation: 'generate', leadId, courseId,
  purpose: 'consultation', language: 'vi', tone: 'professional', ...extra });
async function createCourse(f) {
  const code = `SYN-${randomUUID().slice(0, 8).replace(/\d/g, (digit) => String.fromCharCode(65 + Number(digit)))}`;
  return (await pool.query(`INSERT INTO courses(org_id,code,name,program,curriculum,level,duration_weeks,tuition,status)
    VALUES ($1,$2,$2,'Synthetic Program','Synthetic Curriculum','B2',12,0,'open') RETURNING id`, [f.orgId, code])).rows[0].id;
}
async function createIntake(f, courseId, { full = false } = {}) {
  return (await pool.query(`INSERT INTO class_intakes(org_id,course_id,intake_code,start_date,end_date,schedule,
    schedule_slots,capacity,occupancy,status,created_by)
    VALUES ($1,$2,$3,current_date+30,current_date+120,'Mon',ARRAY['weekday_evening'],10,$4,'upcoming',$5) RETURNING id`,
  [f.orgId, courseId, `SYN-${randomUUID()}`, full ? 10 : 0, f.users.manager.id])).rows[0].id;
}
async function preparedContext(f) {
  const leadId = await createLead(f);
  const courseId = await createCourse(f);
  await createIntake(f, courseId);
  await pool.query("UPDATE leads SET interested_course_id=$1,availability_slots=ARRAY['weekday_evening'] WHERE id=$2 AND org_id=$3",
    [courseId, leadId, f.orgId]);
  return { leadId, courseId, actor: await authenticatedActor(await loginFixture(http, f)) };
}
async function createAppointment(f, leadId, courseId, extra = {}) {
  const start = extra.start ?? new Date(Date.now() + 86400000);
  const end = new Date(start.getTime() + 3600000);
  return (await pool.query(`INSERT INTO appointments(org_id,lead_id,course_id,owner_id,created_by,title,
    scheduled_at,ends_at,room,appointment_type,status)
    VALUES ($1,$2,$3,$4,$5,'Synthetic appointment',$6,$7,$8,$9,$10) RETURNING id`,
  [f.orgId, leadId, courseId, extra.owner ?? f.users.counselorB.id, f.users.manager.id, start, end,
    Object.hasOwn(extra, 'room') ? extra.room : 'Synthetic Room',
    Object.hasOwn(extra, 'type') ? extra.type : 'trial_class', extra.status ?? 'scheduled'])).rows[0].id;
}

test('F09 T006: course choices equal deduplicated F05 ranking, with full-capacity facts retained', async () => withStaff(async (f) => {
  const { leadId, courseId, actor } = await preparedContext(f);
  await createIntake(f, courseId, { full: true });
  const otherCourse = await createCourse(f); await createIntake(f, otherCourse, { full: true });
  const f05 = await suggestCourses(actor, leadId, assessedB2);
  const context = await getEmailContext(actor, leadId, assessedB2);
  assert.deepEqual(context.courses.map((course) => course.id), [...new Set(f05.data.map((item) => item.course_id))]);
  assert.equal(context.courses.find((course) => course.id === courseId).hasAvailableIntake, true);
  assert.equal(context.courses.find((course) => course.id === otherCourse).hasAvailableIntake, false);
  assert.equal(context.courses[0].tuition, 0);
}));

test('F09 T006: missing F04 profile and no suitable intake yield distinct issues and block selection', async () => withStaff(async (f) => {
  const { leadId, courseId, actor } = await preparedContext(f);
  const missing = await getEmailContext(actor, leadId);
  assert.deepEqual(missing.contextIssues, ['COURSE_PROFILE_INCOMPLETE']);
  assert.deepEqual(missing.courses, []);
  assert.throws(() => selectEmailDraftContext(missing, generateInput(leadId, courseId)), status(422, 'AI_CONTEXT_UNAVAILABLE'));
  await pool.query("UPDATE class_intakes SET status='closed' WHERE org_id=$1", [f.orgId]);
  const empty = await getEmailContext(actor, leadId, assessedB2);
  assert.deepEqual(empty.contextIssues, ['NO_SUITABLE_COURSE']);
  assert.throws(() => selectEmailDraftContext(empty, generateInput(leadId, courseId)), status(422, 'AI_CONTEXT_UNAVAILABLE'));
}));

test('F09 T006: appointments require current Lead/org/course, future scheduled state, type and room', async () => withStaff(async (f) => {
  const { leadId, courseId, actor } = await preparedContext(f);
  const valid = await createAppointment(f, leadId, courseId);
  const placement = await createAppointment(f, leadId, courseId, { type: 'placement_test' });
  for (const extra of [{ status: 'cancelled' }, { status: 'completed' }, { start: new Date(Date.now() - 86400000) },
    { type: null }, { room: null }, { room: '   ' }]) await createAppointment(f, leadId, courseId, extra);
  await createAppointment(f, leadId, null);
  await createAppointment(f, await createLead(f), courseId);
  await createAppointment(f, leadId, await createCourse(f)); // no intake, so not a current F05 option
  await withStaff(async (foreign) => {
    await createAppointment(foreign, await createLead(foreign), await createCourse(foreign));
    const context = await getEmailContext(actor, leadId, assessedB2);
    assert.deepEqual(context.appointments.map((item) => item.id).sort(), [valid, placement].sort());
    const selected = selectEmailDraftContext(context, generateInput(leadId, courseId,
      { purpose: 'trial_reminder', appointmentId: valid }));
    assert.equal(selected.appointment.id, valid); // appointment owner differs from current Lead owner
    assert.equal(selected.appointment.timezone, 'Asia/Ho_Chi_Minh');
    assert.throws(() => selectEmailDraftContext(context, generateInput(leadId, courseId,
      { purpose: 'trial_reminder', appointmentId: placement })), status(409, 'AI_CONTEXT_CHANGED'));
  });
}));

test('F09 T006: fresh context rejects changed course and appointment associations', async () => withStaff(async (f) => {
  const { leadId, courseId, actor } = await preparedContext(f);
  const appointmentId = await createAppointment(f, leadId, courseId);
  const input = generateInput(leadId, courseId, { purpose: 'trial_reminder', appointmentId });
  assert.equal(selectEmailDraftContext(await getEmailContext(actor, leadId, assessedB2), input).appointment.id, appointmentId);
  await pool.query('UPDATE appointments SET course_id=NULL WHERE id=$1 AND org_id=$2', [appointmentId, f.orgId]);
  const changedAppointment = await getEmailContext(actor, leadId, assessedB2);
  assert.throws(() => selectEmailDraftContext(changedAppointment, input), status(422, 'AI_CONTEXT_UNAVAILABLE'));
  const otherCourse = await createCourse(f); await createIntake(f, otherCourse);
  await pool.query("UPDATE courses SET status='closed' WHERE id=$1 AND org_id=$2", [courseId, f.orgId]);
  const changed = await getEmailContext(actor, leadId, assessedB2);
  assert.throws(() => selectEmailDraftContext(changed, generateInput(leadId, courseId)), status(409, 'AI_CONTEXT_CHANGED'));
}));

test('F09 T006: consultation projection uses latest three permitted types with deterministic ties and length bound', async () => withStaff(async (f) => {
  const { leadId, actor } = await preparedContext(f);
  const insert = async (type, content, target = leadId, when = new Date()) => (await pool.query(`INSERT INTO activities
    (org_id,lead_id,user_id,type,subject,content,occurred_at) VALUES ($1,$2,$3,$4,'Synthetic consultation',$5,$6) RETURNING id`,
  [f.orgId, target, f.users.counselorB.id, type, content, when])).rows[0].id;
  const tie = new Date(Date.now() - 10000);
  for (const [type, summary] of [['call', 'First'], ['meeting', 'Second'], ['note', 'Third'], ['call', 'Fourth']]) {
    await insert(type, summary, leadId, tie);
  }
  const latest = 'a'.repeat(499) + '😀' + 'b'.repeat(100);
  await insert('note', latest);
  await insert('email', 'Excluded email'); await insert('trial_class', 'Excluded trial');
  await insert('note', 'Other Lead secret', await createLead(f));
  const expected = (await pool.query(`SELECT type,content FROM activities WHERE org_id=$1 AND lead_id=$2
    AND type IN ('call','meeting','note') ORDER BY occurred_at DESC,id DESC LIMIT 3`, [f.orgId, leadId])).rows;
  const context = await getEmailContext(actor, leadId, assessedB2);
  assert.equal(context.recentConsultations.length, 3);
  assert.deepEqual(context.recentConsultations.map((item) => item.type), expected.map((item) => item.type));
  assert.equal(context.recentConsultations[0].summary, 'a'.repeat(499));
  assert.deepEqual(context.recentConsultations.slice(1).map((item) => item.summary), expected.slice(1).map((item) => item.content));
  assert.doesNotMatch(JSON.stringify(emailContextOptions(context)), /summary|Consultations|secret|Synthetic counselor/);
}));

test('F09 T006: full context retains active role/current-owner authorization', async () => withStaff(async (f) => {
  const { leadId } = await preparedContext(f);
  const otherCounselor = await authenticatedActor(await loginFixture(http, f, 'counselorB'));
  await assert.rejects(getEmailContext(otherCounselor, leadId, assessedB2), status(404));
  const admin = await authenticatedActor(await loginFixture(http, f, 'admin'));
  await assert.rejects(getEmailContext(admin, leadId, assessedB2), status(403));
}));

test('F09 T006: context reads leave CRM rows, stored drafts and audit unchanged', async () => withStaff(async (f) => {
  const { leadId, courseId, actor } = await preparedContext(f);
  await createAppointment(f, leadId, courseId);
  const snapshot = async () => {
    const values = {};
    for (const table of ['leads', 'lead_courses', 'courses', 'class_intakes', 'appointments', 'activities', 'tasks', 'email_drafts', 'audit_logs']) {
      values[table] = (await pool.query(`SELECT to_jsonb(t) AS value FROM ${table} t WHERE org_id=$1 ORDER BY to_jsonb(t)::text`, [f.orgId])).rows;
    }
    return values;
  };
  const before = await snapshot();
  const context = await getEmailContext(actor, leadId, assessedB2);
  const input = generateInput(leadId, courseId, { operation: 'rewrite',
    currentDraft: { subject: 'Synthetic course', body: 'Synthetic Guardian: synthetic@example.test or 0900000000.' },
    feedback: 'Ask Synthetic Learner to reply.',
  });
  const selected = selectEmailDraftContext(context, input);
  const prepared = prepareEmailDraftContent(selected, input);
  try {
    const payload = JSON.stringify(prepared.providerRequest);
    assert.doesNotMatch(payload, /synthetic@example\.test|0900000000|Synthetic Guardian|Synthetic Learner/);
    assert.ok(!payload.includes(leadId)); assert.ok(!payload.includes(actor.id));
  } finally { prepared.dispose(); }
  emailContextOptions(context);
  assert.deepEqual(await snapshot(), before);
}));
