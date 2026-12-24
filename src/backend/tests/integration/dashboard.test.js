import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

let fixture;
let otherFixture;
let http;
let tokens;

test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool);
  otherFixture = await staffFixture(pool);
  http = await requestApp();
  tokens = {
    admin: await loginFixture(http, fixture, 'admin'),
    manager: await loginFixture(http, fixture, 'manager'),
    counselorA: await loginFixture(http, fixture, 'counselorA'),
    counselorB: await loginFixture(http, fixture, 'counselorB'),
    otherCounselor: await loginFixture(http, otherFixture, 'counselorA'),
  };
});

test.after(async () => {
  try {
    if (http) await http.close();
    if (fixture) await fixture.cleanup();
    if (otherFixture) await otherFixture.cleanup();
  } finally {
    await pool.end();
  }
});

function phone() {
  const suffix = String(Number.parseInt(randomUUID().replaceAll('-', '').slice(0, 8), 16) % 100000000).padStart(8, '0');
  return `09${suffix}`;
}

test('F08/UC-001 dashboard summary enforces FR-038 scoping, filter validation, and reflects registrations', async () => {
  // Unauthenticated access is rejected.
  const unauth = await http.request('/api/dashboard/summary');
  assert.equal(unauth.status, 401);

  // Invalid date range (from > to) returns 400.
  const badRange = await http.request('/api/dashboard/summary?from=2026-12-10&to=2026-12-01', { token: tokens.manager });
  assert.equal(badRange.status, 400);

  // Create course and class intake.
  const { rows: [course] } = await pool.query(
    `INSERT INTO courses(org_id,code,name,status) VALUES ($1,$2,'Dashboard IELTS','open') RETURNING id`,
    [fixture.orgId, `DASH-${randomUUID().slice(0, 8)}`],
  );
  const intakeRes = await http.request('/api/class-intakes', {
    method: 'POST',
    token: tokens.manager,
    body: {
      course_id: course.id,
      intake_code: `DASH-INT-${randomUUID().slice(0, 6)}`,
      start_date: '2026-12-15',
      end_date: '2027-02-15',
      schedule: 'Tue/Thu 18:30-20:30',
      schedule_slots: ['weekday_evening'],
      capacity: 10,
    },
  });
  assert.equal(intakeRes.status, 201);
  const intakeId = intakeRes.data.id;

  // Counselor A creates a lead, moves to consulting, converts, and enrolls.
  const leadARes = await http.request('/api/leads', {
    method: 'POST',
    token: tokens.counselorA,
    body: { full_name: 'Dash Lead A', phone: phone(), email: `${randomUUID()}@example.test`, source: 'Walk-in', course_ids: [course.id] },
  });
  assert.equal(leadARes.status, 201);
  const s1 = await http.request(`/api/leads/${leadARes.data.id}/stage`, {
    method: 'PATCH', token: tokens.counselorA, body: { stage: 'contacted', expected_version: leadARes.data.version },
  });
  const s2 = await http.request(`/api/leads/${leadARes.data.id}/stage`, {
    method: 'PATCH', token: tokens.counselorA, body: { stage: 'consulting', expected_version: s1.data.version },
  });
  const conv = await http.request(`/api/leads/${leadARes.data.id}/convert`, {
    method: 'POST', token: tokens.counselorA, body: { student: { full_name: 'Dash Student A' } },
  });
  assert.equal(conv.status, 201);
  const enroll = await http.request(`/api/leads/${leadARes.data.id}/registrations`, {
    method: 'POST', token: tokens.counselorA, body: { class_intake_id: intakeId },
  });
  assert.equal(enroll.status, 201);
  const registrationId = enroll.data.registration.id;

  // Counselor A creates a second lead in Team A and marks it lost with reason.
  const leadA2Res = await http.request('/api/leads', {
    method: 'POST',
    token: tokens.counselorA,
    body: { full_name: 'Dash Lead A2', phone: phone(), email: `${randomUUID()}@example.test`, source: 'Facebook', course_ids: [course.id] },
  });
  assert.equal(leadA2Res.status, 201);
  const lostRes = await http.request(`/api/leads/${leadA2Res.data.id}/stage`, {
    method: 'PATCH', token: tokens.counselorA, body: { stage: 'lost', expected_version: leadA2Res.data.version, reason: 'Tuition budget' },
  });
  assert.equal(lostRes.status, 200);

  // Counselor B (Team B) creates a lead — must NOT be counted in Team A Manager's dashboard.
  const leadBRes = await http.request('/api/leads', {
    method: 'POST',
    token: tokens.counselorB,
    body: { full_name: 'Dash Lead B', phone: phone(), email: `${randomUUID()}@example.test`, source: 'Facebook', course_ids: [course.id] },
  });
  assert.equal(leadBRes.status, 201);

  // Create one done task and one overdue task for Counselor A.
  await pool.query(
    `INSERT INTO tasks(org_id,lead_id,assignee_id,created_by,title,status,due_at,completed_at)
     VALUES ($1,$2,$3,$3,'Done Follow-up','done',now() + interval '1 day',now()),
            ($1,$2,$3,$3,'Overdue Follow-up','todo',now() - interval '2 days',NULL)`,
    [fixture.orgId, leadARes.data.id, fixture.users.counselorA.id],
  );

  const today = new Date().toISOString().slice(0, 10);
  // Manager views the consolidated team dashboard. Counselor B and their Lead are in Team B.
  const mgrRes = await http.request(`/api/dashboard/summary?from=${today}&to=${today}&courseId=${course.id}`, { token: tokens.manager });
  assert.equal(mgrRes.status, 200, JSON.stringify(mgrRes.data));
  assert.equal(mgrRes.data.newLeads, 2);
  assert.equal(mgrRes.data.convertedLeads, 1);
  assert.equal(mgrRes.data.activeEnrollments, 1);
  assert.equal(mgrRes.data.conversionRate, 50);
  assert.equal(mgrRes.data.enrollmentsByCourse[0].enrollments, 1);
  assert.ok(mgrRes.data.lostReasons.some((r) => r.reason === 'Tuition budget' && r.count === 1));
  assert.equal(mgrRes.data.taskSummary.done, 1);
  assert.equal(mgrRes.data.taskSummary.overdue, 1);
  assert.equal(mgrRes.data.classCapacity[0].occupancy, 1);
  assert.equal(mgrRes.data.classCapacity[0].remaining_seats, 9);

  // Manager filters by Counselor A; out-of-org counselor returns 403.
  const mgrFilterA = await http.request(`/api/dashboard/summary?from=${today}&to=${today}&counselorId=${fixture.users.counselorA.id}`, { token: tokens.manager });
  assert.equal(mgrFilterA.status, 200);
  assert.equal(mgrFilterA.data.newLeads, 2);
  assert.equal(mgrFilterA.data.counselorPerformance.length, 1);

  const mgrBadFilter = await http.request(`/api/dashboard/summary?counselorId=${otherFixture.users.counselorA.id}`, { token: tokens.manager });
  assert.equal(mgrBadFilter.status, 403);

  // Counselor A sees only own lead/task metrics, while seeing org-wide class capacity.
  const cARes = await http.request(`/api/dashboard/summary?from=${today}&to=${today}&courseId=${course.id}`, { token: tokens.counselorA });
  assert.equal(cARes.status, 200);
  assert.equal(cARes.data.newLeads, 2);
  assert.equal(cARes.data.activeEnrollments, 1);
  assert.equal(cARes.data.counselorPerformance.length, 1);
  assert.equal(cARes.data.counselorPerformance[0].id, fixture.users.counselorA.id);
  assert.equal(cARes.data.classCapacity.length, 1);

  // Counselor A cannot query Counselor B's metrics.
  const cAForbidden = await http.request(`/api/dashboard/summary?counselorId=${fixture.users.counselorB.id}`, { token: tokens.counselorA });
  assert.equal(cAForbidden.status, 403);

  // Manager cancels registration -> dashboard activeEnrollments drops to 0 and remaining_seats becomes 10.
  const cancelRes = await http.request(`/api/registrations/${registrationId}/cancel`, {
    method: 'PATCH', token: tokens.manager, body: { reason: 'Testing dashboard sync' },
  });
  assert.equal(cancelRes.status, 200);

  const afterCancel = await http.request(`/api/dashboard/summary?from=${today}&to=${today}&courseId=${course.id}`, { token: tokens.manager });
  assert.equal(afterCancel.status, 200);
  assert.equal(afterCancel.data.activeEnrollments, 0);
  assert.equal(afterCancel.data.classCapacity[0].remaining_seats, 10);

  // Team scope check: unassigned lead in Manager's team (teams[0]) is counted;
  // unassigned leads with team_id = NULL or in another team (teams[1]) are excluded.
  const { rows: [nullTeamLead] } = await pool.query(
    `INSERT INTO leads(org_id,team_id,owner_id,full_name,phone,email,source,status)
     VALUES ($1,$2,NULL,'Unassigned Team A Lead',$4,$5,'Website','new'),
            ($1,NULL,$8,'Counselor A Null-Team Lead',$6,$7,'Website','new'),
            ($1,$3,NULL,'Unassigned Team B Lead',$9,$10,'Website','new')
     RETURNING id`,
    [
      fixture.orgId, fixture.teams[0], fixture.teams[1],
      phone(), `${randomUUID()}@example.test`,
      phone(), `${randomUUID()}@example.test`,
      fixture.users.counselorA.id,
      phone(), `${randomUUID()}@example.test`,
    ],
  );
  // Actually retrieve the null-team lead id and add tasks:
  const { rows: [nullLeadRow] } = await pool.query(
    `SELECT id FROM leads WHERE org_id=$1 AND team_id IS NULL LIMIT 1`,
    [fixture.orgId],
  );
  // Add: (1) task with lead_id = NULL for counselorA (counted),
  // (2) task linked to NULL-team lead for counselorA (excluded),
  // (3) task linked to Team B lead for counselorA (excluded).
  await pool.query(
    `INSERT INTO tasks(org_id,lead_id,assignee_id,created_by,title,status,due_at,completed_at)
     VALUES ($1,NULL,$2,$2,'Standalone Task','todo',now() + interval '1 day',NULL),
            ($1,$3,$2,$2,'Null-Team Lead Task','done',now() + interval '1 day',now()),
            ($1,$4,$2,$2,'Team-B Lead Overdue Task','todo',now() - interval '2 days',NULL)`,
    [fixture.orgId, fixture.users.counselorA.id, nullLeadRow.id, leadBRes.data.id],
  );

  const teamScopeRes = await http.request(`/api/dashboard/summary?from=${today}&to=${today}`, { token: tokens.manager });
  assert.equal(teamScopeRes.status, 200);
  assert.equal(teamScopeRes.data.newLeads, 3);
  assert.equal(teamScopeRes.data.taskSummary.pending, 1);
  assert.equal(teamScopeRes.data.taskSummary.done, 1);
  assert.equal(teamScopeRes.data.taskSummary.overdue, 1);
  assert.equal(teamScopeRes.data.counselorPerformance[0].tasks_done, 1);
  assert.equal(teamScopeRes.data.counselorPerformance[0].tasks_overdue, 1);

  // Counselor A coverage: own Team A leads (2) are counted;
  // unassigned Team A lead, NULL-team lead (even owned by Counselor A), and Team B lead are excluded;
  // standalone task (lead_id = NULL) is counted while NULL-team/Team-B lead tasks are excluded.
  const counselorScopeRes = await http.request(`/api/dashboard/summary?from=${today}&to=${today}`, { token: tokens.counselorA });
  assert.equal(counselorScopeRes.status, 200);
  assert.equal(counselorScopeRes.data.newLeads, 2);
  assert.equal(counselorScopeRes.data.taskSummary.pending, 1);
  assert.equal(counselorScopeRes.data.taskSummary.done, 1);
  assert.equal(counselorScopeRes.data.taskSummary.overdue, 1);
  assert.equal(counselorScopeRes.data.counselorPerformance[0].leads, 2);
  assert.equal(counselorScopeRes.data.counselorPerformance[0].tasks_done, 1);
  assert.equal(counselorScopeRes.data.counselorPerformance[0].tasks_overdue, 1);

  // Admin policy check: Admin can view dashboard across Team A + Team B (5 team-scoped leads),
  // while NULL-team leads are still excluded per F03 policy.
  const adminRes = await http.request(`/api/dashboard/summary?from=${today}&to=${today}`, { token: tokens.admin });
  assert.equal(adminRes.status, 200);
  assert.equal(adminRes.data.newLeads, 5);
});

test('T060 Manager and Counselor dashboard Lead metrics exclude NULL-team Leads', async () => {
  const metrics = (body) => ({
    newLeads: body.newLeads,
    convertedLeads: body.convertedLeads,
    stages: body.stageDistribution,
    counselorPerformance: body.counselorPerformance.map((row) => ({
      id: row.id, active_leads: row.active_leads, leads: row.leads, converted: row.converted,
    })),
  });
  const managerBefore = await http.request('/api/dashboard/summary', { token: tokens.manager });
  const counselorBefore = await http.request('/api/dashboard/summary', { token: tokens.counselorA });
  assert.equal(managerBefore.status, 200, JSON.stringify(managerBefore.data));
  assert.equal(counselorBefore.status, 200, JSON.stringify(counselorBefore.data));

  const lead = await http.request('/api/leads', { method: 'POST', token: tokens.counselorA, body: {
    full_name: 'Synthetic T060 dashboard NULL-team', phone: phone(),
    email: `${randomUUID()}@example.test`, source: 'Walk-in', course_ids: [],
  } });
  assert.equal(lead.status, 201, JSON.stringify(lead.data));
  const managerControl = await http.request('/api/dashboard/summary', { token: tokens.manager });
  const counselorControl = await http.request('/api/dashboard/summary', { token: tokens.counselorA });
  assert.equal(managerControl.status, 200, JSON.stringify(managerControl.data));
  assert.equal(counselorControl.status, 200, JSON.stringify(counselorControl.data));
  assert.equal(managerBefore.data.newLeads >= 1, true, 'same-team control is counted for Manager');
  assert.equal(counselorBefore.data.newLeads >= 1, true, 'same-team control is counted for Counselor');
  assert.equal(managerControl.data.newLeads, managerBefore.data.newLeads + 1);
  assert.equal(counselorControl.data.newLeads, counselorBefore.data.newLeads + 1);

  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.data.id]);
  const { rows: [saved] } = await pool.query('SELECT team_id,owner_id FROM leads WHERE id=$1', [lead.data.id]);
  assert.deepEqual(saved, { team_id: null, owner_id: fixture.users.counselorA.id });

  const managerAfter = await http.request('/api/dashboard/summary', { token: tokens.manager });
  const counselorAfter = await http.request('/api/dashboard/summary', { token: tokens.counselorA });
  assert.equal(managerAfter.status, 200, JSON.stringify(managerAfter.data));
  assert.equal(counselorAfter.status, 200, JSON.stringify(counselorAfter.data));
  assert.deepEqual(metrics(managerAfter.data), metrics(managerBefore.data));
  assert.deepEqual(metrics(counselorAfter.data), metrics(counselorBefore.data));
});
