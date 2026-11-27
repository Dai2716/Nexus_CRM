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

// Thin adapter over the shared helper (`http.request` -> { status, data }) exposing { status, body }.
const call = async (method, path, token, body) => {
  const r = await http.request(path, { method, token, ...(body ? { body } : {}) });
  return { status: r.status, body: r.data };
};
const api = {
  get: (path, token) => call('GET', path, token),
  post: (path, token, body) => call('POST', path, token, body),
  patch: (path, token, body) => call('PATCH', path, token, body),
  delete: (path, token) => call('DELETE', path, token),
};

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

function phone() {
  const suffix = String(Number.parseInt(randomUUID().replaceAll('-', '').slice(0, 8), 16) % 100000000).padStart(8, '0');
  return `09${suffix}`;
}

async function createLead(token, ownerId) {
  const res = await api.post('/api/leads', token, {
    full_name: `Lead ${randomUUID().slice(0, 8)}`,
    phone: phone(),
    email: `${randomUUID()}@example.test`,
    source: 'Website',
    course_ids: [],
    ...(ownerId ? { owner_id: ownerId } : {}),
  });
  assert.equal(res.status, 201);
  return res.body;
}

test('F06/UC-002: Create follow-up task with future deadline', async () => {
  const lead = await createLead(tokens.counselorA);
  const futureDate = new Date(Date.now() + 3 * 86400000).toISOString();

  const res = await api.post('/api/tasks', tokens.counselorA, {
    leadId: lead.id,
    title: 'Call lead to confirm placement test',
    description: 'Check if student needs evening slot',
    priority: 'high',
    dueAt: futureDate,
  });

  assert.equal(res.status, 201);
  assert.equal(res.body.title, 'Call lead to confirm placement test');
  assert.equal(res.body.status, 'todo');
  assert.equal(res.body.priority, 'high');
  assert.equal(res.body.is_overdue, false);
  assert.equal(res.body.lead_id, lead.id);
});

test('F06/UC-002: Reject task creation with past deadline', async () => {
  const lead = await createLead(tokens.counselorA);
  const pastDate = new Date(Date.now() - 3600000).toISOString();

  const res = await api.post('/api/tasks', tokens.counselorA, {
    leadId: lead.id,
    title: 'Invalid past task',
    dueAt: pastDate,
  });

  assert.equal(res.status, 400);
});

test('F06/UC-002: Reject task creation with empty title', async () => {
  const lead = await createLead(tokens.counselorA);
  const futureDate = new Date(Date.now() + 86400000).toISOString();

  const res = await api.post('/api/tasks', tokens.counselorA, {
    leadId: lead.id,
    title: '   ',
    dueAt: futureDate,
  });

  assert.equal(res.status, 400);
});

test('F06/UC-002: Dynamic overdue detection and reschedule flow', async () => {
  const lead = await createLead(tokens.counselorA);
  const futureDate = new Date(Date.now() + 86400000).toISOString();

  // Create valid task
  const createRes = await api.post('/api/tasks', tokens.counselorA, {
    leadId: lead.id,
    title: 'Follow-up for intake discount',
    priority: 'medium',
    dueAt: futureDate,
  });
  assert.equal(createRes.status, 201);
  const taskId = createRes.body.id;

  // Artificially age the due date in database to simulate overdue
  await pool.query(
    `UPDATE tasks SET due_at = NOW() - INTERVAL '2 hours' WHERE id = $1`,
    [taskId]
  );

  // List tasks: verify is_overdue = true
  const listRes = await api.get(`/api/tasks?leadId=${lead.id}`, tokens.counselorA);
  assert.equal(listRes.status, 200);
  const targetTask = listRes.body.data.find((t) => t.id === taskId);
  assert.ok(targetTask);
  assert.equal(targetTask.is_overdue, true);

  // Reschedule with a new future deadline
  const newFutureDate = new Date(Date.now() + 5 * 86400000).toISOString();
  const rescheduleRes = await api.patch(`/api/tasks/${taskId}/reschedule`, tokens.counselorA, {
    dueAt: newFutureDate,
    reason: 'Customer requested reschedule',
  });
  assert.equal(rescheduleRes.status, 200);
  assert.equal(rescheduleRes.body.is_overdue, false);
});

test('F06/UC-002: Complete task with outcome note', async () => {
  const lead = await createLead(tokens.counselorA);
  const futureDate = new Date(Date.now() + 86400000).toISOString();

  const createRes = await api.post('/api/tasks', tokens.counselorA, {
    leadId: lead.id,
    title: 'Consultation follow-up',
    priority: 'low',
    dueAt: futureDate,
  });
  assert.equal(createRes.status, 201);
  const taskId = createRes.body.id;

  const completeRes = await api.patch(`/api/tasks/${taskId}/complete`, tokens.counselorA, {
    outcome: 'Student agreed to attend placement test on Saturday.',
  });
  assert.equal(completeRes.status, 200);
  assert.equal(completeRes.body.status, 'done');
  assert.equal(completeRes.body.outcome, 'Student agreed to attend placement test on Saturday.');
  assert.ok(completeRes.body.completed_at);
  assert.equal(completeRes.body.is_overdue, false);
});

test('F06/UC-002: Scope isolation between counselors', async () => {
  const leadA = await createLead(tokens.counselorA);
  const futureDate = new Date(Date.now() + 86400000).toISOString();

  const taskA = await api.post('/api/tasks', tokens.counselorA, {
    leadId: leadA.id,
    title: 'Private task for Counselor A',
    dueAt: futureDate,
  });
  assert.equal(taskA.status, 201);

  // Counselor B attempts to view or update task A
  const getRes = await api.get(`/api/tasks/${taskA.body.id}`, tokens.counselorB);
  assert.equal(getRes.status, 404);

  const completeRes = await api.patch(`/api/tasks/${taskA.body.id}/complete`, tokens.counselorB, {
    outcome: 'Unauthorized complete attempt',
  });
  assert.equal(completeRes.status, 404);
});

test('F06/UC-002: Manager creates a task assigned to the active owning counselor', async () => {
  const lead = await createLead(tokens.manager, fixture.users.counselorA.id);
  const res = await api.post('/api/tasks', tokens.manager, {
    leadId: lead.id,
    title: 'Manager follow-up for counselor',
    dueAt: new Date(Date.now() + 86400000).toISOString(),
  });
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.equal(res.body.assignee_id, fixture.users.counselorA.id);
  assert.equal(res.body.created_by, fixture.users.manager.id);
});

test('F06/UC-002: Reject task when the lead owner is no longer an active counselor', async () => {
  const lead = await createLead(tokens.manager, fixture.users.counselorA.id);
  await pool.query('UPDATE leads SET owner_id = $1 WHERE id = $2', [fixture.users.inactiveCounselor.id, lead.id]);
  const res = await api.post('/api/tasks', tokens.manager, {
    leadId: lead.id,
    title: 'Task for inactive owner',
    dueAt: new Date(Date.now() + 86400000).toISOString(),
  });
  assert.equal(res.status, 409);
  const { rows: [{ count }] } = await pool.query('SELECT count(*)::int AS count FROM tasks WHERE lead_id = $1', [lead.id]);
  assert.equal(count, 0);
});

test('F06/UC-002: Cancel is scoped, audited, and blocked for terminal tasks', async () => {
  const lead = await createLead(tokens.counselorA);
  const created = await api.post('/api/tasks', tokens.counselorA, {
    leadId: lead.id,
    title: 'Task to cancel',
    dueAt: new Date(Date.now() + 86400000).toISOString(),
  });
  assert.equal(created.status, 201);
  const taskId = created.body.id;

  const foreign = await api.delete(`/api/tasks/${taskId}`, tokens.counselorB);
  assert.equal(foreign.status, 404);
  const { rows: [still] } = await pool.query('SELECT status FROM tasks WHERE id = $1', [taskId]);
  assert.equal(still.status, 'todo');

  const cancelled = await api.delete(`/api/tasks/${taskId}`, tokens.counselorA);
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.body.status, 'cancelled');

  const again = await api.delete(`/api/tasks/${taskId}`, tokens.counselorA);
  assert.equal(again.status, 409);
  const reschedule = await api.patch(`/api/tasks/${taskId}/reschedule`, tokens.counselorA, {
    dueAt: new Date(Date.now() + 2 * 86400000).toISOString(),
  });
  assert.equal(reschedule.status, 409);

  // A cancelled task past its deadline is never overdue (DEC-09).
  await pool.query(`UPDATE tasks SET due_at = NOW() - INTERVAL '1 hour' WHERE id = $1`, [taskId]);
  const detail = await api.get(`/api/tasks/${taskId}`, tokens.counselorA);
  assert.equal(detail.body.is_overdue, false);

  const { rows: [{ count }] } = await pool.query(
    `SELECT count(*)::int AS count FROM audit_logs WHERE entity_type = 'task' AND entity_id = $1 AND action = 'task.cancel'`, [taskId]);
  assert.equal(count, 1);
});


test('F06/UC-002: Task queue search matches task title or lead name within scope', async () => {
  const lead = await createLead(tokens.counselorA);
  const marker = `Zq${randomUUID().slice(0, 6)}`;
  const created = await api.post('/api/tasks', tokens.counselorA, {
    leadId: lead.id,
    title: `Confirm ${marker} schedule`,
    dueAt: new Date(Date.now() + 86400000).toISOString(),
  });
  assert.equal(created.status, 201);

  const byTitle = await api.get(`/api/tasks?q=${marker}`, tokens.counselorA);
  assert.deepEqual(byTitle.body.data.map((t) => t.id), [created.body.id]);
  const byLead = await api.get(`/api/tasks?q=${encodeURIComponent(lead.full_name)}`, tokens.counselorA);
  assert.ok(byLead.body.data.some((t) => t.id === created.body.id));
  const wildcard = await api.get('/api/tasks?q=%25', tokens.counselorA);
  assert.equal(wildcard.body.data.length, 0);
  const otherCounselor = await api.get(`/api/tasks?q=${marker}`, tokens.counselorB);
  assert.equal(otherCounselor.body.data.length, 0);
});
