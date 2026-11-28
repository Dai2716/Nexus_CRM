import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

let fixture;
let secondFixture;
let http;
let tokens;

test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool);
  secondFixture = await staffFixture(pool);
  http = await requestApp();
  tokens = {};
  for (const role of ['admin', 'manager', 'counselorA', 'counselorB']) {
    tokens[role] = await loginFixture(http, fixture, role);
  }
  tokens.otherOrg = await loginFixture(http, secondFixture, 'counselorA');
});

test.after(async () => {
  try {
    if (http) await http.close();
    if (fixture) await fixture.cleanup();
    if (secondFixture) await secondFixture.cleanup();
  } finally {
    await pool.end();
  }
});

async function api(method, path, token, body) {
  return http.request(path, { method, token, ...(body === undefined ? {} : { body }) });
}

async function createLead() {
  const suffix = String(Number.parseInt(randomUUID().replaceAll('-', '').slice(0, 8), 16) % 100000000).padStart(8, '0');
  const response = await api('POST', '/api/leads', tokens.counselorA, {
    full_name: `Interaction Lead ${randomUUID().slice(0, 8)}`,
    phone: `09${suffix}`,
    email: `${randomUUID()}@example.test`,
    source: 'Website',
    course_ids: [],
  });
  assert.equal(response.status, 201, JSON.stringify(response.data));
  return response.data;
}

test('F06/UC-001: validates interaction input, scopes access and records session author', async () => {
  const lead = await createLead();
  const emptyHistory = await api('GET', `/api/leads/${lead.id}/interactions`, tokens.counselorA);
  assert.equal(emptyHistory.status, 200);
  assert.deepEqual(emptyHistory.data.data, []);
  const expiredSession = await api('POST', `/api/leads/${lead.id}/interactions`, 'invalid.token',
    { type: 'call', summary: 'Expired session must not persist' });
  assert.equal(expiredSession.status, 401);

  const invalidRequests = [
    { type: 'call', summary: '   ' },
    { type: 'call', summary: 'x'.repeat(2001) },
    { type: 'email', summary: 'Valid content' },
    { type: 'note', summary: 'Valid content', author_id: fixture.users.counselorB.id },
  ];
  for (const body of invalidRequests) {
    const response = await api('POST', `/api/leads/${lead.id}/interactions`, tokens.counselorA, body);
    assert.equal(response.status, 400);
  }
  const emptyAfterInvalid = await pool.query('SELECT count(*)::int AS count FROM activities WHERE org_id=$1 AND lead_id=$2',
    [fixture.orgId, lead.id]);
  assert.equal(emptyAfterInvalid.rows[0].count, 0);

  const deniedWrite = await api('POST', `/api/leads/${lead.id}/interactions`, tokens.counselorB,
    { type: 'call', summary: 'Unauthorized write' });
  assert.equal(deniedWrite.status, 404);
  const deniedRead = await api('GET', `/api/leads/${lead.id}/interactions`, tokens.counselorB);
  assert.equal(deniedRead.status, 404);
  const deniedRole = await api('POST', `/api/leads/${lead.id}/interactions`, tokens.admin,
    { type: 'call', summary: 'Admin is outside the Lead Management roles' });
  assert.equal(deniedRole.status, 403);
  const crossTenant = await api('POST', `/api/leads/${lead.id}/interactions`, tokens.otherOrg,
    { type: 'call', summary: 'Cross tenant write' });
  assert.equal(crossTenant.status, 404);
  assert.equal((await api('GET', `/api/leads/${lead.id}/interactions`, tokens.otherOrg)).status, 404);

  const created = await api('POST', `/api/leads/${lead.id}/interactions`, tokens.counselorA,
    { type: 'meeting', summary: '  Discussed placement test.  ' });
  assert.equal(created.status, 201, JSON.stringify(created.data));
  assert.equal(created.data.summary, 'Discussed placement test.');
  assert.equal(created.data.author_id, fixture.users.counselorA.id);
  assert.equal(created.data.author_name, 'Synthetic counselorA');

  const maximumLength = await api('POST', `/api/leads/${lead.id}/interactions`, tokens.counselorA,
    { type: 'note', summary: 'x'.repeat(2000) });
  assert.equal(maximumLength.status, 201, JSON.stringify(maximumLength.data));
  assert.equal(maximumLength.data.summary.length, 2000);

  const call = await api('POST', `/api/leads/${lead.id}/interactions`, tokens.counselorA,
    { type: 'call', summary: 'Called about the placement test' });
  assert.equal(call.status, 201, JSON.stringify(call.data));
  assert.equal(call.data.type, 'call');

  const managerWrite = await api('POST', `/api/leads/${lead.id}/interactions`, tokens.manager,
    { type: 'note', summary: 'Manager handoff note' });
  assert.equal(managerWrite.status, 201, JSON.stringify(managerWrite.data));
  assert.equal(managerWrite.data.author_id, fixture.users.manager.id);

  const history = await api('GET', `/api/leads/${lead.id}/interactions`, tokens.counselorA);
  assert.equal(history.status, 200);
  assert.deepEqual(history.data.data.map((entry) => entry.id),
    [managerWrite.data.id, call.data.id, maximumLength.data.id, created.data.id]);
  assert.deepEqual(new Set(history.data.data.map((entry) => entry.type)), new Set(['call', 'meeting', 'note']));
  assert.ok(history.data.data.every((entry, index, entries) => index === 0
    || new Date(entries[index - 1].occurred_at) >= new Date(entry.occurred_at)));
  assert.equal(history.data.data.some((entry) => entry.author_name === 'Synthetic manager'), true);

  const tiedTimestamp = new Date().toISOString();
  await pool.query('UPDATE activities SET occurred_at=$3 WHERE org_id=$1 AND lead_id=$2',
    [fixture.orgId, lead.id, tiedTimestamp]);
  const tiedHistory = await api('GET', `/api/leads/${lead.id}/interactions`, tokens.counselorA);
  assert.equal(tiedHistory.status, 200);
  assert.deepEqual(tiedHistory.data.data.map((entry) => entry.id),
    [created.data.id, maximumLength.data.id, call.data.id, managerWrite.data.id].sort((a, b) => b.localeCompare(a)));

  const genericScopedList = await api('GET', `/api/activities?lead_id=${lead.id}`, tokens.counselorB);
  assert.equal(genericScopedList.status, 200);
  assert.equal(genericScopedList.data.data.length, 0);
  assert.equal((await api('GET', `/api/activities/${created.data.id}`, tokens.counselorB)).status, 404);
  assert.equal((await api('GET', '/api/leads/not-a-uuid/interactions', tokens.counselorA)).status, 400);

  const audit = await pool.query(`SELECT action,entity_type,entity_id,changes->>'lead_id' AS lead_id
    FROM audit_logs WHERE org_id=$1 AND entity_id=ANY($2::text[]) ORDER BY created_at`,
    [fixture.orgId, [created.data.id, maximumLength.data.id, call.data.id, managerWrite.data.id]]);
  assert.equal(audit.rowCount, 4);
  assert.ok(audit.rows.every((row) => row.action === 'interaction.create' && row.entity_type === 'activity' && row.lead_id === lead.id));
});

test('F06/UC-001: blocks writes to archived leads and protects append-only activity history', async () => {
  const lead = await createLead();
  const taskTitle = `UC001 side-effect ${randomUUID().slice(0, 8)}`;
  const task = await api('POST', '/api/tasks', tokens.counselorA, {
    leadId: lead.id,
    title: taskTitle,
    dueAt: new Date(Date.now() + 86400000).toISOString(),
  });
  assert.equal(task.status, 201, JSON.stringify(task.data));
  const taskActivity = await api('GET', `/api/leads/${lead.id}/interactions`, tokens.counselorA);
  assert.equal(taskActivity.status, 200);
  assert.ok(taskActivity.data.data.some((entry) => entry.subject === `Follow-up task created: ${taskTitle}`));

  const archived = await api('POST', `/api/leads/${lead.id}/archive`, tokens.manager);
  assert.equal(archived.status, 200, JSON.stringify(archived.data));

  const deniedWrite = await api('POST', `/api/leads/${lead.id}/interactions`, tokens.counselorA,
    { type: 'note', summary: 'No more writes after archive' });
  assert.equal(deniedWrite.status, 409);
  const retainedRead = await api('GET', `/api/leads/${lead.id}/interactions`, tokens.manager);
  assert.equal(retainedRead.status, 200);

  const genericWrite = await api('POST', '/api/activities', tokens.counselorA, {
    type: 'note', subject: 'Attempt to bypass Lead scope', content: 'Must use Lead endpoint', lead_id: lead.id,
  });
  assert.equal(genericWrite.status, 400);
  const patch = await api('PATCH', `/api/activities/${randomUUID()}`, tokens.manager, { content: 'Overwrite' });
  assert.equal(patch.status, 405);
  const remove = await api('DELETE', `/api/activities/${randomUUID()}`, tokens.manager);
  assert.equal(remove.status, 405);

  // The generic activity list/detail and non-Lead create flow remain available.
  const nonLeadCreate = await api('POST', '/api/activities', tokens.counselorA,
    { type: 'note', subject: 'Non-Lead activity', content: 'Still supported' });
  assert.equal(nonLeadCreate.status, 201, JSON.stringify(nonLeadCreate.data));
  assert.equal((await api('GET', `/api/activities/${nonLeadCreate.data.id}`, tokens.counselorB)).status, 200);
  const activityList = await api('GET', '/api/activities?q=Non-Lead%20activity', tokens.counselorA);
  assert.equal(activityList.status, 200);
  assert.ok(activityList.data.data.some((item) => item.id === nonLeadCreate.data.id));
});

test('F06/UC-001: rolls back activity when audit insertion fails', async () => {
  const lead = await createLead();
  const suffix = randomUUID().replaceAll('-', '');
  const triggerName = `test_fail_interaction_audit_${suffix}`;
  const functionName = `test_fail_interaction_audit_fn_${suffix}`;
  const actorId = fixture.users.counselorA.id;
  try {
    await pool.query(`CREATE FUNCTION ${functionName}() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.action='interaction.create' AND NEW.user_id='${actorId}'::uuid THEN
          RAISE EXCEPTION 'synthetic interaction audit failure';
        END IF;
        RETURN NEW;
      END;
      $$`);
    await pool.query(`CREATE TRIGGER ${triggerName} BEFORE INSERT ON audit_logs
      FOR EACH ROW EXECUTE FUNCTION ${functionName}()`);

    const failed = await api('POST', `/api/leads/${lead.id}/interactions`, tokens.counselorA,
      { type: 'call', summary: 'This activity must roll back' });
    assert.equal(failed.status, 500);
    const persisted = await pool.query(`SELECT count(*)::int AS count FROM activities
      WHERE org_id=$1 AND lead_id=$2 AND content='This activity must roll back'`, [fixture.orgId, lead.id]);
    assert.equal(persisted.rows[0].count, 0);
    const auditRows = await pool.query(`SELECT count(*)::int AS count FROM audit_logs
      WHERE org_id=$1 AND action='interaction.create' AND changes->>'lead_id'=$2`, [fixture.orgId, lead.id]);
    assert.equal(auditRows.rows[0].count, 0);
  } finally {
    await pool.query(`DROP TRIGGER IF EXISTS ${triggerName} ON audit_logs`);
    await pool.query(`DROP FUNCTION IF EXISTS ${functionName}()`);
  }
});
