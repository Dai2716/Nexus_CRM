import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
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
  for (const role of ['admin','manager','counselorA','counselorB']) tokens[role] = await loginFixture(http, fixture, role);
  tokens.otherOrg = await loginFixture(http, secondFixture, 'counselorA');
});

test.after(async () => {
  try {
    if (http) await http.close();
    if (fixture) await fixture.cleanup();
    if (secondFixture) await secondFixture.cleanup();
  } finally { await pool.end(); }
});

function phone() {
  const suffix = String(Number.parseInt(randomUUID().replaceAll('-', '').slice(0, 8), 16) % 100000000).padStart(8, '0');
  return `09${suffix}`;
}

function payload(name, ownerId) {
  return {
    full_name: name, phone: phone(), email: `${randomUUID()}@example.test`,
    source: 'Walk-in', course_ids: [], ...(ownerId ? { owner_id: ownerId } : {}),
  };
}

async function createLead(data, token = tokens.counselorA) {
  const result = await http.request('/api/leads', { method: 'POST', token, body: data });
  assert.equal(result.status, 201, JSON.stringify(result.data));
  return result.data;
}

test('UC-LM-01–08 lead flows enforce scope, lifecycle, archive and assignment contracts', async () => {
  const ownerA = fixture.users.counselorA.id;
  const ownerB = fixture.users.counselorB.id;
  const manager = tokens.manager;
  const counselor = tokens.counselorA;

  // UC-LM-01: self ownership and privacy-safe duplicate confirmation/retry.
  const firstPayload = payload('Synthetic Lead Main');
  const courses = await pool.query(`INSERT INTO courses(org_id,code,name) VALUES
    ($1,$2,'Synthetic Course One'),($1,$3,'Synthetic Course Two') RETURNING id`,
  [fixture.orgId, `C-${randomUUID()}`, `C-${randomUUID()}`]);
  firstPayload.course_ids = courses.rows.map((course) => course.id);
  const lead = await createLead(firstPayload, counselor);
  assert.equal(lead.status, 'new');
  assert.equal(lead.owner_id, ownerA);
  assert.deepEqual(lead.course_ids, courses.rows.map((course) => course.id));
  const duplicate = await http.request('/api/leads', { method: 'POST', token: counselor, body: firstPayload });
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.data.code, 'DUPLICATE_CONFIRMATION_REQUIRED');
  const confirmed = await createLead({ ...firstPayload, duplicate_confirmation_token: duplicate.data.confirmationToken }, counselor);

  // UC-LM-02/03: masked active list, scoped detail, and tenant nondisclosure.
  const list = await http.request('/api/leads', { token: counselor });
  assert.equal(list.status, 200);
  assert.ok(list.data.data.some((item) => item.id === lead.id));
  const listLead = list.data.data.find((item) => item.id === lead.id);
  assert.match(listLead.phone, /\*\*\*\d{4}$/);
  assert.match(listLead.email, /^.[*]{3}@example\.test$/);
  const detail = await http.request(`/api/leads/${lead.id}`, { token: counselor });
  assert.equal(detail.status, 200);
  assert.equal(detail.data.stage_history[0].to_stage, 'new');
  assert.equal(detail.data.authorized_actions.assign, false);
  const crossOrg = await http.request(`/api/leads/${lead.id}`, { token: tokens.otherOrg });
  assert.equal(crossOrg.status, 404);

  // UC-LM-04: optimistic edit, allowlist enforcement, and contact duplicate confirmation.
  const edited = await http.request(`/api/leads/${lead.id}`, { method: 'PATCH', token: counselor,
    body: { full_name: 'Synthetic Lead Edited', expected_version: lead.version } });
  assert.equal(edited.status, 200);
  assert.equal(edited.data.full_name, 'Synthetic Lead Edited');
  const forbiddenEdit = await http.request(`/api/leads/${lead.id}`, { method: 'PATCH', token: counselor,
    body: { owner_id: ownerB, expected_version: edited.data.version } });
  assert.equal(forbiddenEdit.status, 400);
  const contactMatch = await createLead(payload('Synthetic Contact Match'));
  const duplicateEdit = await http.request(`/api/leads/${lead.id}`, { method: 'PATCH', token: counselor,
    body: { email: contactMatch.email, expected_version: edited.data.version } });
  assert.equal(duplicateEdit.status, 409);
  assert.equal(duplicateEdit.data.code, 'DUPLICATE_CONFIRMATION_REQUIRED');
  const confirmedEdit = await http.request(`/api/leads/${lead.id}`, { method: 'PATCH', token: counselor,
    body: { email: contactMatch.email, expected_version: edited.data.version,
      duplicate_confirmation_token: duplicateEdit.data.confirmationToken } });
  assert.equal(confirmedEdit.status, 200);

  // UC-LM-05: transition reasons, manager-only reopen, and immutable stage history.
  const contacted = await http.request(`/api/leads/${lead.id}/stage`, { method: 'PATCH', token: counselor,
    body: { stage: 'contacted', expected_version: confirmedEdit.data.version } });
  assert.equal(contacted.status, 200);
  const lostNoReason = await http.request(`/api/leads/${lead.id}/stage`, { method: 'PATCH', token: counselor,
    body: { stage: 'lost', expected_version: contacted.data.version } });
  assert.equal(lostNoReason.status, 400);
  const lost = await http.request(`/api/leads/${lead.id}/stage`, { method: 'PATCH', token: counselor,
    body: { stage: 'lost', expected_version: contacted.data.version, reason: 'Could not reach contact' } });
  assert.equal(lost.status, 200);
  const deniedReopen = await http.request(`/api/leads/${lead.id}/stage`, { method: 'PATCH', token: counselor,
    body: { stage: 'new', expected_version: lost.data.version, reason: 'Manager review' } });
  assert.equal(deniedReopen.status, 403);
  const reopened = await http.request(`/api/leads/${lead.id}/stage`, { method: 'PATCH', token: manager,
    body: { stage: 'new', expected_version: lost.data.version, reason: 'Manager review' } });
  assert.equal(reopened.status, 200);

  // UC-LM-07 and UC-LM-08: bounded search, workload scope, atomic handover and outbox delivery.
  const search = await http.request('/api/leads/search?q=Synthetic%20Lead%20Edited', { token: manager });
  assert.equal(search.status, 200);
  assert.ok(search.data.data.some((item) => item.id === lead.id));
  const workload = await http.request('/api/leads/assignment/workload', { token: manager });
  assert.equal(workload.status, 200);
  assert.ok(workload.data.data.some((person) => person.id === ownerA));
  const counselorWorkload = await http.request('/api/leads/assignment/workload', { token: counselor });
  assert.equal(counselorWorkload.status, 403);

  await pool.query(`INSERT INTO tasks(org_id,title,status,assignee_id,lead_id,created_by)
    VALUES ($1,'Open handover task','todo',$2,$3,$2),($1,'Completed task','done',$2,$3,$2)`, [fixture.orgId, ownerA, lead.id]);
  await pool.query(`INSERT INTO appointments(org_id,lead_id,owner_id,title,scheduled_at,ends_at,status,created_by)
    VALUES ($1,$2,$3,'Scheduled handover',now()+interval '1 day',now()+interval '1 day 1 hour','scheduled',$3),
      ($1,$2,$3,'Completed appointment',now()-interval '1 day',now()-interval '23 hours','completed',$3)`, [fixture.orgId, lead.id, ownerA]);
  const managerSameTeam = await pool.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role)
    VALUES ($1,$2,$3,$4,'Synthetic Counselor C','counselor') RETURNING id`,
  [fixture.orgId, fixture.teams[0], `counselor-c-${randomUUID()}@example.test`, await bcrypt.hash(fixture.password, 10)]);
  const ownerC = managerSameTeam.rows[0].id;
  const assigned = await http.request(`/api/leads/${lead.id}/assignment`, { method: 'PATCH', token: manager,
    body: { owner_id: ownerC, expected_version: reopened.data.version, note: 'Priority follow up' } });
  assert.equal(assigned.status, 200, JSON.stringify(assigned.data));
  assert.equal(assigned.data.notification_delivery.status, 'delivered');
  const handoverDetail = await http.request(`/api/leads/${lead.id}`, { token: manager });
  assert.equal(handoverDetail.status, 200);
  assert.ok(handoverDetail.data.assignment_history.some((event) => event.to_owner_id === ownerC && event.note === 'Priority follow up'));
  assert.ok(handoverDetail.data.stage_history.some((event) => event.to_stage === 'lost' && event.reason === 'Could not reach contact'));
  const counts = await pool.query(`SELECT
    (SELECT count(*)::int FROM tasks WHERE lead_id=$1 AND assignee_id=$2 AND status='todo') AS open_tasks,
    (SELECT count(*)::int FROM tasks WHERE lead_id=$1 AND assignee_id=$3 AND status='done') AS done_tasks,
    (SELECT count(*)::int FROM appointments WHERE lead_id=$1 AND owner_id=$2 AND status='scheduled') AS scheduled,
    (SELECT count(*)::int FROM appointments WHERE lead_id=$1 AND owner_id=$3 AND status='completed') AS completed`,
  [lead.id, ownerC, ownerA]);
  assert.deepEqual(counts.rows[0], { open_tasks: 1, done_tasks: 1, scheduled: 1, completed: 1 });
  assert.equal((await pool.query('SELECT count(*)::int count FROM notifications WHERE recipient_id=$1 AND event_type=$2', [ownerC, 'lead_assigned'])).rows[0].count, 1);
  const stale = await http.request(`/api/leads/${lead.id}/assignment`, { method: 'PATCH', token: manager,
    body: { owner_id: ownerA, expected_version: reopened.data.version } });
  assert.equal(stale.status, 409);

  const bulkOne = await createLead(payload('Synthetic Bulk One'));
  const bulkTwo = await createLead(payload('Synthetic Bulk Two'));
  const bulk = await http.request('/api/leads/assignments', { method: 'POST', token: manager,
    body: { owner_id: ownerC, leads: [bulkOne, bulkTwo].map((item) => ({ id: item.id, expected_version: item.version })), note: 'Team handover' } });
  assert.equal(bulk.status, 200, JSON.stringify(bulk.data));
  assert.ok(bulk.data.bulkOperationId);
  assert.equal(bulk.data.data.length, 2);
  assert.equal(bulk.data.data.every((item) => item.owner_id === ownerC), true);
  assert.ok(bulk.data.notification_delivery.delivered >= 2);
  const bulkHistory = await pool.query(`SELECT bulk_operation_id,count(*)::int count FROM lead_assignment_history
    WHERE lead_id=ANY($1::uuid[]) GROUP BY bulk_operation_id`, [[bulkOne.id, bulkTwo.id]]);
  assert.equal(bulkHistory.rows.length, 1);
  assert.equal(bulkHistory.rows[0].bulk_operation_id, bulk.data.bulkOperationId);
  assert.equal(bulkHistory.rows[0].count, 2);
  const blockedBulk = await http.request('/api/leads/assignments', { method: 'POST', token: manager,
    body: { owner_id: ownerA, leads: [bulkOne, bulkTwo].map((item) => ({ id: item.id, expected_version: item.version })), note: 'Stale attempt' } });
  assert.equal(blockedBulk.status, 409);
  const unchanged = await pool.query('SELECT count(*)::int count FROM leads WHERE id=ANY($1::uuid[]) AND owner_id=$2',
    [[bulkOne.id, bulkTwo.id], ownerC]);
  assert.equal(unchanged.rows[0].count, 2);
  const managerCrossTeam = await http.request(`/api/leads/${bulkOne.id}/assignment`, { method: 'PATCH', token: manager,
    body: { owner_id: ownerB, expected_version: bulk.data.data[0].version } });
  assert.equal(managerCrossTeam.status, 403);
  const counselorAssign = await http.request(`/api/leads/${bulkOne.id}/assignment`, { method: 'PATCH', token: counselor,
    body: { owner_id: ownerC, expected_version: bulk.data.data[0].version } });
  assert.equal(counselorAssign.status, 403);
  const adminCrossTeam = await http.request(`/api/leads/${bulkOne.id}/assignment`, { method: 'PATCH', token: tokens.admin,
    body: { owner_id: ownerB, expected_version: bulk.data.data[0].version } });
  // F03/UC-008 is Manager-only; the System Admin role is retired, so Admin cannot assign across teams.
  assert.equal(adminCrossTeam.status, 403, JSON.stringify(adminCrossTeam.data));

  // UC-LM-06: archive retains the record as a duplicate candidate but removes active visibility.
  const counselorArchive = await http.request(`/api/leads/${lead.id}/archive`, { method: 'POST', token: counselor });
  assert.equal(counselorArchive.status, 403);
  const archived = await http.request(`/api/leads/${lead.id}/archive`, { method: 'POST', token: manager });
  assert.equal(archived.status, 200);
  assert.equal(archived.data.archived_by, fixture.users.manager.id);
  assert.equal((await http.request('/api/leads/search?q=Synthetic%20Lead%20Edited', { token: manager })).data.data.some((item) => item.id === lead.id), false);
  assert.equal((await http.request('/api/leads', { token: manager })).data.data.some((item) => item.id === lead.id), false);
  const retainedHistory = await pool.query(`SELECT
    (SELECT count(*)::int FROM lead_stage_history WHERE lead_id=$1) AS stage_events,
    (SELECT count(*)::int FROM lead_assignment_history WHERE lead_id=$1) AS assignment_events,
    (SELECT count(*)::int FROM audit_logs WHERE entity_type='lead' AND entity_id=$1::text AND action='archive') AS archive_audits`, [lead.id]);
  assert.deepEqual(retainedHistory.rows[0], { stage_events: 4, assignment_events: 1, archive_audits: 1 });
  const archivedDuplicate = await http.request('/api/leads', { method: 'POST', token: counselor, body: firstPayload });
  assert.equal(archivedDuplicate.status, 409);

  const enrolledLead = await createLead(payload('Synthetic Enrolled'));
  const toContacted = await http.request(`/api/leads/${enrolledLead.id}/stage`, { method: 'PATCH', token: counselor,
    body: { stage: 'contacted', expected_version: enrolledLead.version } });
  const toConsulting = await http.request(`/api/leads/${enrolledLead.id}/stage`, { method: 'PATCH', token: counselor,
    body: { stage: 'consulting', expected_version: toContacted.data.version } });
  assert.equal(toConsulting.status, 200);
  assert.equal((await http.request(`/api/leads/${enrolledLead.id}/convert`, { method: 'POST', token: counselor,
    body: { student: { full_name: 'Synthetic Enrolled Student' } } })).status, 201);
  // Conversion no longer enrolls the Lead (class registration does), so force the Enrolled state to test the archive guard.
  await pool.query("UPDATE leads SET status='enrolled' WHERE id=$1", [enrolledLead.id]);
  const enrolledArchive = await http.request(`/api/leads/${enrolledLead.id}/archive`, { method: 'POST', token: manager });
  assert.equal(enrolledArchive.status, 409);
});
