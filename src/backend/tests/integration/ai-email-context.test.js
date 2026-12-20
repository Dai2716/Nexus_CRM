import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { env } from '../../src/config/env.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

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
  const f = await staffFixture(pool);
  try { return await run(f); } finally { await f.cleanup(); }
}
const path = (leadId) => `/api/ai/email-drafts/context?leadId=${leadId}`;
async function lead(f, { owner = f.users.counselorA.id, team = f.teams[0], archived = false } = {}) {
  return (await pool.query(`INSERT INTO leads(org_id,team_id,owner_id,full_name,guardian_name,email,phone,archived_at,archived_by)
    VALUES ($1,$2,$3,'Synthetic Learner','Private Guardian','private@example.test','0900000000',$4,$5) RETURNING id`,
  [f.orgId, team, owner, archived ? new Date() : null, archived ? f.users.manager.id : null])).rows[0].id;
}
async function profile(f) {
  const leadId = await lead(f);
  const courseId = (await pool.query(`INSERT INTO courses(org_id,code,name,program,curriculum,level,duration_weeks,tuition,status)
    VALUES ($1,'SYN-B2','Synthetic B2','Program','Curriculum','B2',12,1000000,'open') RETURNING id`, [f.orgId])).rows[0].id;
  await pool.query(`INSERT INTO class_intakes(org_id,course_id,intake_code,start_date,end_date,schedule,schedule_slots,
    capacity,occupancy,status,created_by) VALUES ($1,$2,'SYN-I1',current_date+30,current_date+120,'Mon',
    ARRAY['weekday_evening'],10,0,'upcoming',$3)`, [f.orgId, courseId, f.users.manager.id]);
  await pool.query(`UPDATE leads SET interested_course_id=$1,availability_slots=ARRAY['weekday_evening'] WHERE id=$2 AND org_id=$3`,
    [courseId, leadId, f.orgId]);
  const past = await appointment(f, leadId, courseId, -7200000);
  const token = await loginFixture(http, f);
  const result = await http.request(`/api/leads/${leadId}/appointments/${past.id}/result`, {
    method: 'POST', token, body: { score_value: 82, score_max: 100, recommended_level: ' b2 ' },
  });
  assert.equal(result.status, 201, JSON.stringify(result.data));
  return { leadId, courseId, token };
}
async function appointment(f, leadId, courseId, offset = 86400000, status = 'scheduled') {
  const start = new Date(Date.now() + offset);
  return (await pool.query(`INSERT INTO appointments(org_id,lead_id,course_id,owner_id,created_by,title,
    scheduled_at,ends_at,room,appointment_type,status)
    VALUES ($1,$2,$3,$4,$5,'Synthetic appointment',$6,$7,'Synthetic Room','trial_class',$8)
    RETURNING id,scheduled_at,ends_at`, [f.orgId, leadId, courseId, f.users.counselorB.id,
  f.users.manager.id, start, new Date(start.getTime() + 3600000), status])).rows[0];
}
async function snapshot(f) {
  const result = {};
  for (const table of ['leads', 'lead_courses', 'courses', 'class_intakes', 'appointments', 'trial_results',
    'activities', 'tasks', 'email_drafts', 'audit_logs', 'ai_generation_attempts']) {
    result[table] = (await pool.query(`SELECT to_jsonb(t) AS value FROM ${table} t
      WHERE org_id=$1 ORDER BY to_jsonb(t)::text`, [f.orgId])).rows;
  }
  return result;
}

test('F09 GET context: production HTTP route reads persisted F04/F05/F06 options without side effects', async () => withStaff(async (f) => {
  const { leadId, courseId, token } = await profile(f);
  const eligible = await appointment(f, leadId, courseId);
  await appointment(f, leadId, courseId, 172800000, 'cancelled');
  await pool.query(`INSERT INTO activities(org_id,lead_id,user_id,type,subject,content)
    VALUES ($1,$2,$3,'note','Private consultation','Private consultation sentinel')`, [f.orgId, leadId, f.users.counselorA.id]);
  const before = await snapshot(f);
  const response = await http.request(path(leadId), { token });
  assert.equal(response.status, 200, JSON.stringify(response.data));
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(Object.keys(response.data).sort(), ['lead', 'purposes', 'languages', 'tones', 'courses',
    'appointments', 'contextIssues', 'mode', 'quota'].sort());
  assert.deepEqual(response.data.lead, { id: leadId, displayName: 'Synthetic Learner' });
  assert.deepEqual(response.data.courses, [{ id: courseId, code: 'SYN-B2', name: 'Synthetic B2', level: 'B2' }]);
  assert.deepEqual(response.data.appointments, [{ id: eligible.id, courseId, type: 'trial_class',
    startAt: eligible.scheduled_at.toISOString(), endAt: eligible.ends_at.toISOString(), room: 'Synthetic Room' }]);
  assert.deepEqual(response.data.contextIssues, []);
  assert.equal(response.data.mode, env.aiMode);
  assert.deepEqual(response.data.quota, { limit: 10, remaining: 10, resetsAt: null });
  assert.doesNotMatch(JSON.stringify(response.data), /private@example|0900000000|Private Guardian|sentinel|personalization|providerRequest|tuition|recentConsultations/);
  assert.deepEqual(await snapshot(f), before);
  assert.equal((await http.request(path(leadId), { token })).status, 200);
  assert.deepEqual(await snapshot(f), before, 'repeated reads must not consume quota or mutate CRM');
}));

test('F09 GET context: query shape is strict and validation errors do not echo submitted values', async () => withStaff(async (f) => {
  const token = await loginFixture(http, f);
  const id = await lead(f);
  for (const query of ['', '?leadId=private-invalid-sentinel', `?leadId=${id}&leadId=${id}`,
    `?leadId=${id}&notes=private-invalid-sentinel`, `?leadId[id]=${id}`]) {
    const response = await http.request(`/api/ai/email-drafts/context${query}`, { token });
    assert.equal(response.status, 400, query);
    assert.equal(response.data.code, 'VALIDATION_ERROR');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.doesNotMatch(JSON.stringify(response.data), /private-invalid-sentinel/);
  }
}));

test('F09 GET context: authentication and role denials use no-store and reveal no options', async () => withStaff(async (f) => {
  const id = await lead(f);
  for (const token of [undefined, 'invalid-synthetic-token']) {
    const response = await http.request(path(id), { token });
    assert.equal(response.status, 401);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.data.courses, undefined);
  }
  const denied = await http.request(path(id), { token: await loginFixture(http, f, 'admin') });
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get('cache-control'), 'no-store');
  assert.equal(denied.data.lead, undefined);
}));

test('F09 GET context: current ownership, team and organization isolate Lead options', async () => withStaff(async (f) => {
  const id = await lead(f);
  const counselor = await loginFixture(http, f);
  const manager = await loginFixture(http, f, 'manager');
  assert.equal((await http.request(path(id), { token: manager })).status, 200);
  const unassigned = await lead(f, { owner: null });
  assert.equal((await http.request(path(unassigned), { token: manager })).status, 200);
  const otherTeam = await lead(f, { owner: f.users.counselorB.id, team: f.teams[1] });
  assert.equal((await http.request(path(otherTeam), { token: manager })).status, 404);
  const noTeam = await lead(f, { team: null });
  assert.equal((await http.request(path(noTeam), { token: counselor })).status, 404);
  const missing = await http.request(path(randomUUID()), { token: counselor });
  await withStaff(async (other) => {
    const foreign = await http.request(path(await lead(other)), { token: counselor });
    assert.equal(foreign.status, 404);
    assert.deepEqual({ ...foreign.data, requestId: null }, { ...missing.data, requestId: null });
  });
  await pool.query('UPDATE leads SET owner_id=$1,team_id=$2 WHERE id=$3 AND org_id=$4',
    [f.users.counselorB.id, f.teams[1], id, f.orgId]);
  assert.equal((await http.request(path(id), { token: counselor })).status, 404);
  assert.equal((await http.request(path(id), { token: manager })).status, 404);
}));

test('F09 GET context: archived and revoked-session requests cannot retrieve context', async () => withStaff(async (f) => {
  const id = await lead(f, { archived: true });
  const token = await loginFixture(http, f);
  const archived = await http.request(path(id), { token });
  assert.equal(archived.status, 409);
  assert.equal(archived.data.code, 'ARCHIVED_LEAD');
  assert.equal(archived.headers.get('cache-control'), 'no-store');
  const other = await loginFixture(http, f, 'counselorB');
  assert.equal((await http.request(path(id), { token: other })).status, 404);
  await pool.query('UPDATE auth_sessions SET revoked_at=clock_timestamp() WHERE user_id=$1', [f.users.counselorA.id]);
  assert.equal((await http.request(path(id), { token })).status, 401);
}));

test('F09 GET context: incomplete profile and no matches remain distinct successful reads', async () => withStaff(async (f) => {
  const token = await loginFixture(http, f);
  const missing = await http.request(path(await lead(f)), { token });
  assert.equal(missing.status, 200);
  assert.deepEqual(missing.data.contextIssues, ['COURSE_PROFILE_INCOMPLETE']);
  assert.deepEqual(missing.data.courses, []);
  assert.deepEqual(missing.data.appointments, []);
  const complete = await profile(f);
  await pool.query("UPDATE class_intakes SET status='closed' WHERE org_id=$1", [f.orgId]);
  const empty = await http.request(path(complete.leadId), { token });
  assert.equal(empty.status, 200);
  assert.deepEqual(empty.data.contextIssues, ['NO_SUITABLE_COURSE']);
  assert.deepEqual(empty.data.courses, []);
}));

test('F09 GET context: quota counts only this user and organization in the rolling hour without writes', async () => withStaff(async (f) => {
  const token = await loginFixture(http, f);
  const id = await lead(f);
  await pool.query(`INSERT INTO ai_generation_attempts(org_id,user_id,accepted_at)
    SELECT $1,$2,clock_timestamp()-interval '61 minutes' FROM generate_series(1,10)`, [f.orgId, f.users.counselorA.id]);
  const insert = async (orgId, userId, count) => pool.query(`INSERT INTO ai_generation_attempts(org_id,user_id,accepted_at)
    SELECT $1,$2,clock_timestamp()-interval '15 minutes' FROM generate_series(1,$3::int)`, [orgId, userId, count]);
  await insert(f.orgId, f.users.counselorA.id, 3);
  await insert(f.orgId, f.users.counselorB.id, 10);
  await withStaff(async (other) => {
    await insert(other.orgId, other.users.counselorA.id, 10);
    const { rows: [oldest] } = await pool.query(`SELECT min(accepted_at)+interval '60 minutes' AS reset
      FROM ai_generation_attempts WHERE org_id=$1 AND user_id=$2 AND accepted_at>clock_timestamp()-interval '60 minutes'`,
    [f.orgId, f.users.counselorA.id]);
    const before = await snapshot(f);
    const response = await http.request(path(id), { token });
    assert.equal(response.status, 200);
    assert.deepEqual(response.data.quota, { limit: 10, remaining: 7, resetsAt: oldest.reset.toISOString() });
    assert.deepEqual(await snapshot(f), before);
  });
  await insert(f.orgId, f.users.counselorA.id, 8);
  const exhausted = await http.request(path(id), { token });
  assert.equal(exhausted.status, 200, 'exhausted quota must still allow reading options');
  assert.equal(exhausted.data.quota.remaining, 0);
}));
