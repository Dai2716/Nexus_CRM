import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

// F06 (and F04 trial results) must follow the F03 Lead team scope: NULL-team Leads are
// quarantined in every flow, and a Manager cannot act on another team's ownerless Lead.

let fixture; let http; let tokens;

test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool);
  http = await requestApp();
  tokens = {
    manager: await loginFixture(http, fixture, 'manager'),
    counselorA: await loginFixture(http, fixture, 'counselorA'),
  };
});

test.after(async () => {
  try {
    if (http) await http.close();
    if (fixture) await fixture.cleanup();
  } finally { await pool.end(); }
});

const api = (method, path, token, body) => http.request(path, { method, token, ...(body === undefined ? {} : { body }) });
const phone = () => `09${String(Number.parseInt(randomUUID().replaceAll('-', '').slice(0, 8), 16) % 100000000).padStart(8, '0')}`;
const future = (hours) => new Date(Date.now() + hours * 3600_000);
const vn = (date) => new Date(date.getTime() + 7 * 3600_000).toISOString().replace(/\.\d{3}Z$/, '+07:00');
const denied = (res, label) => assert.ok([403, 404].includes(res.status), `${label}: expected 403/404, got ${res.status}`);

async function counts(leadId) {
  const { rows: [row] } = await pool.query(`SELECT
    (SELECT count(*)::int FROM activities WHERE org_id=$1 AND lead_id=$2) AS activities,
    (SELECT count(*)::int FROM tasks WHERE org_id=$1 AND lead_id=$2) AS tasks,
    (SELECT count(*)::int FROM appointments WHERE org_id=$1 AND lead_id=$2) AS appointments,
    (SELECT count(*)::int FROM trial_results WHERE org_id=$1 AND lead_id=$2) AS results,
    (SELECT count(*)::int FROM audit_logs WHERE org_id=$1) AS audits`, [fixture.orgId, leadId]);
  return row;
}

async function consultingLead() {
  const created = await api('POST', '/api/leads', tokens.counselorA, { full_name: `Scope Lead ${randomUUID().slice(0, 6)}`,
    phone: phone(), email: `${randomUUID()}@example.test`, source: 'Website', course_ids: [] });
  assert.equal(created.status, 201, JSON.stringify(created.data));
  const contacted = await api('PATCH', `/api/leads/${created.data.id}/stage`, tokens.counselorA,
    { stage: 'contacted', expected_version: created.data.version });
  const consulting = await api('PATCH', `/api/leads/${created.data.id}/stage`, tokens.counselorA,
    { stage: 'consulting', expected_version: contacted.data.version });
  assert.equal(consulting.status, 200, JSON.stringify(consulting.data));
  return created.data.id;
}

test('F06 team scope: a NULL-team Lead is hidden and immutable in interaction, task, appointment and result flows', async () => {
  const leadId = await consultingLead();
  // Records created while the Lead still had a team.
  const start = future(48);
  const appt = await api('POST', `/api/leads/${leadId}/appointments`, tokens.counselorA, { appointment_type: 'placement_test',
    room: 'Synthetic Room', start_at: vn(start), end_at: vn(new Date(start.getTime() + 3600_000)) });
  assert.equal(appt.status, 201, JSON.stringify(appt.data));
  const task = await api('POST', '/api/tasks', tokens.counselorA, { leadId, title: 'Synthetic follow-up', dueAt: future(24).toISOString() });
  assert.equal(task.status, 201, JSON.stringify(task.data));
  const taskId = task.data.id ?? task.body?.id;

  // Quarantine the Lead the way unresolved legacy data is stored.
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, leadId]);
  const before = await counts(leadId);

  denied(await api('GET', `/api/leads/${leadId}/interactions`, tokens.counselorA), 'read interactions');
  denied(await api('POST', `/api/leads/${leadId}/interactions`, tokens.counselorA, { type: 'call', summary: 'Must not persist' }), 'create interaction');
  const activityList = await api('GET', `/api/activities?lead_id=${leadId}`, tokens.counselorA);
  assert.equal(activityList.status, 200);
  assert.equal(activityList.data.data.length, 0, 'activities of a NULL-team Lead must not be listed');

  denied(await api('POST', '/api/tasks', tokens.counselorA, { leadId, title: 'Must not persist', dueAt: future(24).toISOString() }), 'create task');
  const taskList = await api('GET', `/api/tasks?leadId=${leadId}`, tokens.counselorA);
  assert.equal(taskList.status, 200);
  assert.equal((taskList.data.data ?? taskList.data).length, 0, 'tasks of a NULL-team Lead must not be listed');
  denied(await api('GET', `/api/tasks/${taskId}`, tokens.counselorA), 'read task');
  denied(await api('PATCH', `/api/tasks/${taskId}/reschedule`, tokens.counselorA, { dueAt: future(72).toISOString() }), 'reschedule task');
  denied(await api('PATCH', `/api/tasks/${taskId}/complete`, tokens.counselorA, {}), 'complete task');
  denied(await api('DELETE', `/api/tasks/${taskId}`, tokens.counselorA), 'cancel task');

  const later = future(96);
  denied(await api('POST', `/api/leads/${leadId}/appointments`, tokens.counselorA, { appointment_type: 'trial_class',
    room: 'Synthetic Room', start_at: vn(later), end_at: vn(new Date(later.getTime() + 3600_000)) }), 'schedule appointment');
  denied(await api('POST', `/api/leads/${leadId}/appointments/${appt.data.id}/result`, tokens.counselorA, { score_value: 80,
    score_scale: 'points', score_max: 100, recommended_level: 'B1' }), 'record trial result');

  const schedule = await api('GET', '/api/appointments', tokens.counselorA);
  assert.equal(schedule.status, 200);
  assert.ok(!schedule.data.data.some((item) => item.lead_id === leadId), 'NULL-team appointments must not be listed');

  for (const token of [tokens.counselorA, tokens.manager]) {
    denied(await api('POST', `/api/leads/${leadId}/interactions`, token, { type: 'note', summary: 'Must not persist' }), 'any role');
  }
  assert.deepEqual(await counts(leadId), before, 'denied requests must not create activities, tasks, appointments, results or audits');
});

test('F06 team scope: a Manager cannot act on an ownerless Lead of another team', async () => {
  const { rows: [lead] } = await pool.query(`INSERT INTO leads(org_id,team_id,owner_id,full_name,phone,email,source,status)
    VALUES ($1,$2,NULL,'Other Team Lead',$3,$4,'Website','consulting') RETURNING id`,
  [fixture.orgId, fixture.teams[1], phone(), `${randomUUID()}@example.test`]);
  const before = await counts(lead.id);
  const start = future(48);

  denied(await api('GET', `/api/leads/${lead.id}/interactions`, tokens.manager), 'read interactions');
  denied(await api('POST', `/api/leads/${lead.id}/interactions`, tokens.manager, { type: 'call', summary: 'Must not persist' }), 'create interaction');
  denied(await api('POST', '/api/tasks', tokens.manager, { leadId: lead.id, title: 'Must not persist', dueAt: future(24).toISOString() }), 'create task');
  denied(await api('POST', `/api/leads/${lead.id}/appointments`, tokens.manager, { appointment_type: 'placement_test', room: 'Synthetic Room',
    owner_id: fixture.users.counselorA.id, start_at: vn(start), end_at: vn(new Date(start.getTime() + 3600_000)) }), 'schedule appointment');
  assert.deepEqual(await counts(lead.id), before);

  // Control: the same Manager still works on an ownerless Lead of their own team.
  const { rows: [own] } = await pool.query(`INSERT INTO leads(org_id,team_id,owner_id,full_name,phone,email,source,status)
    VALUES ($1,$2,NULL,'Own Team Lead',$3,$4,'Website','consulting') RETURNING id`,
  [fixture.orgId, fixture.teams[0], phone(), `${randomUUID()}@example.test`]);
  const ok = await api('POST', `/api/leads/${own.id}/interactions`, tokens.manager, { type: 'call', summary: 'Own team call' });
  assert.equal(ok.status, 201, JSON.stringify(ok.data));
});
