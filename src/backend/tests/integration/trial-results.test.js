import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

let fixture; let otherFixture; let http; let tokens;
test.before(async () => {
  await assertTestDatabase(pool); await runMigrations(pool);
  fixture = await staffFixture(pool); otherFixture = await staffFixture(pool); http = await requestApp(); tokens = {};
  for (const role of ['admin','manager','counselorA','counselorB']) tokens[role] = await loginFixture(http, fixture, role);
  tokens.otherOrg = await loginFixture(http, otherFixture, 'counselorA');
});
test.after(async () => {
  try { if (http) await http.close(); if (fixture) await fixture.cleanup(); if (otherFixture) await otherFixture.cleanup(); }
  finally { await pool.end(); }
});

function phone() { return `09${String(Number.parseInt(randomUUID().replaceAll('-', '').slice(0, 8), 16) % 100000000).padStart(8, '0')}`; }
async function lead(name) {
  const response = await http.request('/api/leads', { method: 'POST', token: tokens.counselorA, body: {
    full_name: name, phone: phone(), email: `${randomUUID()}@example.test`, source: 'Walk-in', course_ids: [],
  } });
  assert.equal(response.status, 201, JSON.stringify(response.data));
  let item = response.data;
  for (const stage of ['contacted','consulting']) {
    const changed = await http.request(`/api/leads/${item.id}/stage`, { method: 'PATCH', token: tokens.counselorA,
      body: { stage, expected_version: item.version } });
    assert.equal(changed.status, 200); item = changed.data;
  }
  return item;
}
let apptSlot = 1;
async function appointment(item, { type = 'placement_test', status = 'scheduled', start = new Date(Date.now() - (++apptSlot * 7200000)) } = {}) {
  const startAt = new Date(start).toISOString(); const endAt = new Date(Date.parse(startAt) + 3600000).toISOString();
  if (status === 'scheduled' && type) {
    const result = await http.request(`/api/leads/${item.id}/appointments`, { method: 'POST', token: tokens.counselorA,
      body: { appointment_type: type, room: 'Test room', start_at: startAt, end_at: endAt } });
    assert.equal(result.status, 201, JSON.stringify(result.data)); return result.data;
  }
  const { rows: [row] } = await pool.query(`INSERT INTO appointments(org_id,lead_id,owner_id,title,scheduled_at,ends_at,status,created_by,appointment_type)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$3,$8) RETURNING *`, [fixture.orgId,item.id,fixture.users.counselorA.id,'Synthetic appointment',startAt,endAt,status,type]);
  return row;
}
const resultBody = { score_value: 82, score_scale: 'points', score_max: 100, recommended_level: 'B1', instructor_comments: 'Good speaking', admissions_recommendation: 'Continue' };
const resultPath = (item, appt) => `/api/leads/${item.id}/appointments/${appt.id}/result`;

test('F04 result create/edit persists atomic lifecycle, timeline and optimistic version', async () => {
  const item = await lead('F04 result success'); const appt = await appointment(item);
  const historyBefore = await http.request(`/api/leads/${item.id}`, { token: tokens.counselorA });
  assert.equal(historyBefore.data.stage_history.length, 3);
  const saved = await http.request(resultPath(item, appt), { method: 'POST', token: tokens.counselorA, body: resultBody });
  assert.equal(saved.status, 201, JSON.stringify(saved.data)); assert.equal(saved.data.version, 1);
  const { rows: [state] } = await pool.query(`SELECT a.status AS appointment_status,tr.version,tr.score_value,tr.recommended_level,
    (SELECT count(*)::int FROM activities WHERE org_id=$1 AND appointment_id=$2) AS activities,
    (SELECT count(*)::int FROM audit_logs WHERE org_id=$1 AND entity_type='trial_result' AND entity_id=tr.id::text AND action='create') AS audits
    FROM appointments a JOIN trial_results tr ON tr.org_id=a.org_id AND tr.appointment_id=a.id WHERE a.org_id=$1 AND a.id=$2`, [fixture.orgId,appt.id]);
  assert.deepEqual(state, { appointment_status: 'completed', version: 1, score_value: '82.0000', recommended_level: 'B1', activities: 1, audits: 1 });
  const detail = await http.request(`/api/leads/${item.id}`, { token: tokens.counselorA });
  assert.equal(detail.data.trial_results.length, 1); assert.equal(detail.data.trial_results[0].recommended_level, 'B1');
  assert.deepEqual(detail.data.stage_history, historyBefore.data.stage_history, 'saving a trial result must not append stage history');
  const edited = await http.request(resultPath(item, appt), { method: 'PATCH', token: tokens.counselorA, body: { ...resultBody, score_value: 90, recommended_level: 'B2', expected_version: 1 } });
  assert.equal(edited.status, 200, JSON.stringify(edited.data)); assert.equal(edited.data.version, 2);
  const stale = await http.request(resultPath(item, appt), { method: 'PATCH', token: tokens.counselorA, body: { ...resultBody, expected_version: 1 } });
  assert.equal(stale.status, 409); assert.equal(stale.data.code, 'STALE_TRIAL_RESULT_VERSION');
  const duplicate = await http.request(resultPath(item, appt), { method: 'POST', token: tokens.counselorA, body: resultBody });
  assert.equal(duplicate.status, 409); assert.equal(duplicate.data.code, 'TRIAL_RESULT_EXISTS');
  assert.equal((await pool.query('SELECT score_value,version FROM trial_results WHERE org_id=$1 AND appointment_id=$2', [fixture.orgId,appt.id])).rows[0].score_value, '90.0000');
  const stage = await pool.query('SELECT status,version FROM leads WHERE org_id=$1 AND id=$2', [fixture.orgId,item.id]);
  assert.equal(stage.rows[0].status, 'consulting'); assert.equal(stage.rows[0].version, item.version);
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    const response = await http.request(`/api/leads/${item.id}/stage-history`, { method, token: tokens.counselorA, body: {} });
    assert.equal(response.status, 404, `${method} stage-history must not be a writable API`);
  }
  const historyAfterAttempts = await http.request(`/api/leads/${item.id}`, { token: tokens.counselorA });
  assert.deepEqual(historyAfterAttempts.data.stage_history, historyBefore.data.stage_history);
});

test('F04 blocks Lost to Enrolled and direct Enrolled transitions without changing history', async () => {
  const item = await lead('F04 lost cannot bypass registration');
  const directEnrolled = await http.request(`/api/leads/${item.id}/stage`, { method: 'PATCH', token: tokens.counselorA,
    body: { stage: 'enrolled', expected_version: item.version } });
  assert.equal(directEnrolled.status, 409);
  assert.equal(directEnrolled.data.code, 'CLASS_REGISTRATION_REQUIRED');
  const lost = await http.request(`/api/leads/${item.id}/stage`, { method: 'PATCH', token: tokens.counselorA,
    body: { stage: 'lost', expected_version: item.version, reason: 'No response' } });
  assert.equal(lost.status, 200, JSON.stringify(lost.data));
  const before = await http.request(`/api/leads/${item.id}`, { token: tokens.counselorA });
  const lostToEnrolled = await http.request(`/api/leads/${item.id}/stage`, { method: 'PATCH', token: tokens.counselorA,
    body: { stage: 'enrolled', expected_version: lost.data.version } });
  assert.equal(lostToEnrolled.status, 409);
  assert.equal(lostToEnrolled.data.code, 'STAGE_TRANSITION_CONFLICT');
  const after = await http.request(`/api/leads/${item.id}`, { token: tokens.counselorA });
  assert.equal(after.data.status, 'lost');
  assert.deepEqual(after.data.stage_history, before.data.stage_history);
});

test('F04 result scope, eligibility and score validation leave DB unchanged', async () => {
  const item = await lead('F04 result denied'); const appt = await appointment(item);
  const denied = await http.request(resultPath(item, appt), { method: 'POST', token: tokens.counselorB, body: resultBody });
  assert.equal(denied.status, 404);
  assert.equal((await http.request(resultPath(item, appt), { method: 'POST', token: tokens.admin, body: resultBody })).status, 403);
  assert.equal((await http.request(resultPath(item, appt), { method: 'POST', token: tokens.otherOrg, body: resultBody })).status, 404);
  for (const body of [{ ...resultBody, score_value: 101 }, { ...resultBody, score_value: -1 }, { ...resultBody, recommended_level: ' ' }]) {
    assert.equal((await http.request(resultPath(item, appt), { method: 'POST', token: tokens.counselorA, body })).status, 400);
  }
  const cancelled = await appointment(item, { status: 'cancelled' });
  const cancelledResponse = await http.request(resultPath(item, cancelled), { method: 'POST', token: tokens.counselorA, body: resultBody });
  assert.equal(cancelledResponse.status, 409);
  const future = await appointment(item, { start: new Date(Date.now() + 3600000) });
  const futureResponse = await http.request(resultPath(item, future), { method: 'POST', token: tokens.counselorA, body: resultBody });
  assert.equal(futureResponse.status, 409);
  const unsupported = await appointment(item, { type: null });
  const unsupportedResponse = await http.request(resultPath(item, unsupported), { method: 'POST', token: tokens.counselorA, body: resultBody });
  assert.equal(unsupportedResponse.status, 400);
  const counts = await pool.query(`SELECT (SELECT count(*)::int FROM trial_results WHERE org_id=$1 AND lead_id=$2) AS results,
    (SELECT count(*)::int FROM activities WHERE org_id=$1 AND lead_id=$2 AND subject='Assessment result recorded') AS result_activities`, [fixture.orgId,item.id]);
  assert.deepEqual(counts.rows[0], { results: 0, result_activities: 0 });
});

test('T060 NULL-team Lead cannot create a trial result or change appointment state', async () => {
  const item = await lead('T060 NULL-team trial result');
  const appt = await appointment(item);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, item.id]);
  const denied = await http.request(resultPath(item, appt), {
    method: 'POST', token: tokens.counselorA, body: resultBody,
  });
  assert.equal(denied.status, 404);
  const { rows: [state] } = await pool.query(`SELECT a.status,
    (SELECT count(*)::int FROM trial_results WHERE org_id=$1 AND lead_id=$2) AS results,
    (SELECT count(*)::int FROM activities WHERE org_id=$1 AND lead_id=$2 AND subject='Assessment result recorded') AS activities,
    (SELECT count(*)::int FROM audit_logs WHERE org_id=$1 AND entity_type='trial_result'
      AND changes->>'lead_id'=$2::text) AS audits
    FROM appointments a WHERE a.org_id=$1 AND a.id=$3`, [fixture.orgId,item.id,appt.id]);
  assert.deepEqual(state, { status: 'scheduled', results: 0, activities: 0, audits: 0 });
});

test('F04 result transaction rolls back result and appointment when audit or timeline insert fails', async () => {
  const item = await lead('F04 result rollback'); const appt = await appointment(item);
  await pool.query(`CREATE FUNCTION public.t013_reject_result_write() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
    IF TG_TABLE_NAME='audit_logs' THEN
      IF NEW.entity_type='trial_result' THEN RAISE EXCEPTION 'injected audit failure'; END IF;
    ELSIF TG_TABLE_NAME='activities' AND NEW.subject='Assessment result recorded' THEN RAISE EXCEPTION 'injected timeline failure'; END IF;
    RETURN NEW; END $$`);
  try {
    for (const table of ['activities','audit_logs']) {
      await pool.query(`CREATE TRIGGER t013_reject_result BEFORE INSERT ON ${table} FOR EACH ROW EXECUTE FUNCTION public.t013_reject_result_write()`);
      try {
        const failed = await http.request(resultPath(item, appt), { method: 'POST', token: tokens.counselorA, body: resultBody });
        assert.equal(failed.status, 500);
        const { rows: [state] } = await pool.query(`SELECT a.status,(SELECT count(*)::int FROM trial_results WHERE org_id=$1 AND appointment_id=$2) AS results,
          (SELECT count(*)::int FROM activities WHERE org_id=$1 AND lead_id=$3 AND subject='Assessment result recorded') AS activities,
          (SELECT count(*)::int FROM audit_logs WHERE org_id=$1 AND entity_type='trial_result' AND changes->>'appointment_id'=$2::text) AS audits
          FROM appointments a WHERE a.org_id=$1 AND a.id=$2`, [fixture.orgId,appt.id,item.id]);
        assert.deepEqual(state, { status: 'scheduled', results: 0, activities: 0, audits: 0 });
      } finally { await pool.query(`DROP TRIGGER IF EXISTS t013_reject_result ON ${table}`); }
    }
  } finally { await pool.query('DROP FUNCTION IF EXISTS public.t013_reject_result_write()'); }
});
