import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { pool, tx } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';
import { clearLeadTeamForDisband } from '../../src/modules/crm/lead-assignment.service.js';
import {
  requestLeadTeamHandover,
  listIncomingLeadTeamHandoverRequests,
  decideLeadTeamHandoverRequest,
} from '../../src/modules/crm/lead-handover.service.js';

let fixture;
let secondFixture;
let http;
let tokens;
let destinationManager;

test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool);
  secondFixture = await staffFixture(pool);
  http = await requestApp();
  tokens = {};
  for (const role of ['admin','manager','counselorA','counselorB']) tokens[role] = await loginFixture(http, fixture, role);
  tokens.otherOrg = await loginFixture(http, secondFixture, 'counselorA');
  const { rows: [destinationManagerRow] } = await pool.query(`INSERT INTO users
    (org_id,team_id,email,password_hash,full_name,role)
    SELECT org_id,$2,$3,password_hash,$4,'manager' FROM users WHERE id=$1
    RETURNING id,email,full_name`, [fixture.users.admin.id, fixture.teams[1],
    `synthetic-destination-manager-${randomUUID()}@example.test`, 'Synthetic Destination Manager']);
  fixture.users.destinationManager = destinationManagerRow;
  destinationManager = {
    id: destinationManagerRow.id,
    orgId: fixture.orgId,
    role: 'manager',
    teamId: fixture.teams[1],
  };
  tokens.destinationManager = await loginFixture(http, fixture, 'destinationManager');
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

async function assignmentSnapshot(ids) {
  const textIds = ids.map(String);
  const [leads, history, tasks, appointments, activities, audits, outbox, notifications] = await Promise.all([
    pool.query('SELECT id,owner_id,team_id,version FROM leads WHERE id=ANY($1::uuid[]) ORDER BY id', [ids]),
    pool.query(`SELECT id,lead_id,from_owner_id,to_owner_id,actor_id,note,bulk_operation_id
      FROM lead_assignment_history WHERE lead_id=ANY($1::uuid[]) ORDER BY id`, [ids]),
    pool.query('SELECT id,lead_id,assignee_id,status,updated_at FROM tasks WHERE lead_id=ANY($1::uuid[]) ORDER BY id', [ids]),
    pool.query('SELECT id,lead_id,owner_id,status,updated_at FROM appointments WHERE lead_id=ANY($1::uuid[]) ORDER BY id', [ids]),
    pool.query('SELECT id,lead_id,subject,content FROM activities WHERE lead_id=ANY($1::uuid[]) ORDER BY id', [ids]),
    pool.query(`SELECT id,action,entity_type,entity_id,changes FROM audit_logs
      WHERE entity_type='lead' AND entity_id=ANY($1::text[]) ORDER BY id`, [textIds]),
    pool.query(`SELECT id,recipient_id,event_type,payload,status FROM notification_outbox
      WHERE payload->>'leadId'=ANY($1::text[]) ORDER BY id`, [textIds]),
    pool.query(`SELECT id,recipient_id,event_type,payload FROM notifications
      WHERE payload->>'leadId'=ANY($1::text[]) ORDER BY id`, [textIds]),
  ]);
  return {
    leads: leads.rows,
    history: history.rows,
    tasks: tasks.rows,
    appointments: appointments.rows,
    activities: activities.rows,
    audits: audits.rows,
    outbox: outbox.rows,
    notifications: notifications.rows,
  };
}

async function createNullTeamLead(name) {
  const lead = await createLead(payload(name), tokens.counselorB);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]);
  return { ...lead, team_id: null };
}

async function seedAssignmentSideEffects(lead) {
  await pool.query(`INSERT INTO tasks(org_id,title,status,assignee_id,lead_id,created_by)
    VALUES ($1,$2,'todo',$3,$4,$3)`, [fixture.orgId, `Synthetic T060 task ${randomUUID()}`, lead.owner_id, lead.id]);
  await pool.query(`INSERT INTO appointments(org_id,lead_id,owner_id,title,scheduled_at,ends_at,status,created_by)
    VALUES ($1,$2,$3,$4,now()+interval '1 day',now()+interval '1 day 1 hour','scheduled',$3)`,
  [fixture.orgId, lead.id, lead.owner_id, `Synthetic T060 appointment ${randomUUID()}`]);
}

async function seedHandoverWork(lead) {
  const taskIds = [];
  for (const status of ['todo', 'doing', 'done']) {
    const { rows: [task] } = await pool.query(`INSERT INTO tasks
      (org_id,title,status,assignee_id,lead_id,created_by)
      VALUES ($1,$2,$3,$4,$5,$4) RETURNING id`,
    [fixture.orgId, `Synthetic handover ${status} ${randomUUID()}`, status, lead.owner_id, lead.id]);
    taskIds.push(task.id);
  }
  const appointmentIds = [];
  for (const status of ['scheduled', 'completed', 'cancelled']) {
    const { rows: [appointment] } = await pool.query(`INSERT INTO appointments
      (org_id,lead_id,owner_id,title,scheduled_at,ends_at,status,created_by)
      VALUES ($1,$2,$3,$4,now()+interval '2 days',now()+interval '2 days 1 hour',$5,$3)
      RETURNING id`,
    [fixture.orgId, lead.id, lead.owner_id, `Synthetic handover ${status} ${randomUUID()}`, status]);
    appointmentIds.push(appointment.id);
  }
  return { taskIds, appointmentIds };
}

async function handoverState(leadId) {
  const [lead, tasks, appointments, history, activities] = await Promise.all([
    pool.query('SELECT id,team_id,owner_id,status,version,updated_at FROM leads WHERE id=$1', [leadId]),
    pool.query(`SELECT id,status,assignee_id,updated_at FROM tasks WHERE lead_id=$1 ORDER BY id`, [leadId]),
    pool.query(`SELECT id,status,owner_id,updated_at FROM appointments WHERE lead_id=$1 ORDER BY id`, [leadId]),
    pool.query(`SELECT id,from_owner_id,to_owner_id,actor_id,note FROM lead_assignment_history
      WHERE lead_id=$1 ORDER BY id`, [leadId]),
    pool.query(`SELECT id,type,subject,content,user_id FROM activities WHERE lead_id=$1 ORDER BY id`, [leadId]),
  ]);
  return {
    lead: lead.rows,
    tasks: tasks.rows,
    appointments: appointments.rows,
    history: history.rows,
    activities: activities.rows,
  };
}

test('PA5 F03 cross-team Lead handover HTTP routes enforce Manager scope and decisions', async () => {
  const rejectedLead = await createLead(payload('Synthetic HTTP pending reject Lead', fixture.users.counselorA.id), tokens.manager);
  const counselorCreate = await http.request(`/api/leads/${rejectedLead.id}/team-handover-requests`, {
    method: 'POST', token: tokens.counselorA,
    body: { destination_team_id: fixture.teams[1], note: 'Request by Counselor should fail' },
  });
  assert.equal(counselorCreate.status, 403);

  const outOfScopeCreate = await http.request(`/api/leads/${rejectedLead.id}/team-handover-requests`, {
    method: 'POST', token: tokens.destinationManager,
    body: { destination_team_id: fixture.teams[0], note: 'Wrong source team manager' },
  });
  assert.equal(outOfScopeCreate.status, 404);

  const pending = await http.request(`/api/leads/${rejectedLead.id}/team-handover-requests`, {
    method: 'POST', token: tokens.manager,
    body: { destination_team_id: fixture.teams[1], note: 'Please review synthetic Lead' },
  });
  assert.equal(pending.status, 201, JSON.stringify(pending.data));
  assert.equal(pending.data.status, 'pending');
  assert.equal(pending.data.lead_id, rejectedLead.id);
  assert.equal(pending.data.source_team_id, fixture.teams[0]);
  assert.equal(pending.data.destination_team_id, fixture.teams[1]);

  const sourceInbox = await http.request('/api/team-handover-requests?status=pending', { token: tokens.manager });
  assert.equal(sourceInbox.status, 200);
  assert.deepEqual(sourceInbox.data, { data: [] });
  const counselorInbox = await http.request('/api/team-handover-requests?status=pending', { token: tokens.counselorB });
  assert.equal(counselorInbox.status, 403);
  const adminInbox = await http.request('/api/team-handover-requests?status=pending', { token: tokens.admin });
  assert.equal(adminInbox.status, 403);

  const incoming = await http.request('/api/team-handover-requests?status=pending', {
    token: tokens.destinationManager,
  });
  assert.equal(incoming.status, 200, JSON.stringify(incoming.data));
  const listed = incoming.data.data.find((item) => item.id === pending.data.id);
  assert.ok(listed);
  assert.equal(listed.lead_id, rejectedLead.id);
  assert.equal(listed.lead_status, rejectedLead.status);
  assert.equal(listed.source_team_id, fixture.teams[0]);
  assert.equal(listed.destination_team_id, fixture.teams[1]);
  assert.equal(listed.requested_by, fixture.users.manager.id);
  assert.equal(listed.request_note, 'Please review synthetic Lead');
  assert.ok(listed.requested_at);
  assert.equal(JSON.stringify(listed).includes(rejectedLead.full_name), false);
  assert.equal(JSON.stringify(listed).includes(rejectedLead.phone), false);
  assert.equal(JSON.stringify(listed).includes(rejectedLead.email), false);
  assert.deepEqual(Object.keys(listed).sort(), [
    'destination_team_id', 'destination_team_name', 'id', 'lead_id', 'lead_status',
    'request_note', 'requested_at', 'requested_by', 'requested_by_name',
    'source_team_id', 'source_team_name',
  ].sort());

  const sourceDecision = await http.request(`/api/team-handover-requests/${pending.data.id}/decision`, {
    method: 'POST', token: tokens.manager, body: { decision: 'reject' },
  });
  assert.equal(sourceDecision.status, 404);
  const rejected = await http.request(`/api/team-handover-requests/${pending.data.id}/decision`, {
    method: 'POST', token: tokens.destinationManager,
    body: { decision: 'reject', note: 'Synthetic destination rejection' },
  });
  assert.equal(rejected.status, 200, JSON.stringify(rejected.data));
  assert.equal(rejected.data.request.status, 'rejected');
  const repeatedReject = await http.request(`/api/team-handover-requests/${pending.data.id}/decision`, {
    method: 'POST', token: tokens.destinationManager, body: { decision: 'reject' },
  });
  assert.equal(repeatedReject.status, 409);

  const approvedLead = await createLead(payload('Synthetic HTTP approved Lead', fixture.users.counselorA.id), tokens.manager);
  const approvalRequest = await http.request(`/api/leads/${approvedLead.id}/team-handover-requests`, {
    method: 'POST', token: tokens.manager,
    body: { destination_team_id: fixture.teams[1], note: 'Please approve synthetic Lead' },
  });
  assert.equal(approvalRequest.status, 201, JSON.stringify(approvalRequest.data));
  const wrongOwner = await http.request(`/api/team-handover-requests/${approvalRequest.data.id}/decision`, {
    method: 'POST', token: tokens.destinationManager,
    body: { decision: 'approve', owner_id: fixture.users.counselorA.id },
  });
  assert.equal(wrongOwner.status, 400);
  const approved = await http.request(`/api/team-handover-requests/${approvalRequest.data.id}/decision`, {
    method: 'POST', token: tokens.destinationManager,
    body: { decision: 'approve', owner_id: fixture.users.counselorB.id },
  });
  assert.equal(approved.status, 200, JSON.stringify(approved.data));
  assert.equal(approved.data.request.status, 'approved');
  assert.equal(approved.data.lead.team_id, fixture.teams[1]);
  assert.equal(approved.data.lead.owner_id, fixture.users.counselorB.id);
  const repeatedApprove = await http.request(`/api/team-handover-requests/${approvalRequest.data.id}/decision`, {
    method: 'POST', token: tokens.destinationManager,
    body: { decision: 'approve', owner_id: fixture.users.counselorB.id },
  });
  assert.equal(repeatedApprove.status, 409);
});

test('PA5 F03 T060 a Manager cannot request cross-team handover for a NULL-team Lead', async () => {
  const lead = await createLead(payload('Synthetic T060 NULL-team handover', fixture.users.counselorA.id), tokens.manager);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]);

  const beforeLeadState = await handoverState(lead.id);
  const beforeRequests = await pool.query(`SELECT id,status,source_team_id,destination_team_id,requested_by
    FROM lead_team_handover_requests WHERE org_id=$1 AND lead_id=$2 ORDER BY id`, [fixture.orgId, lead.id]);
  const beforeAudits = await pool.query(`SELECT id,action,entity_type,entity_id,changes
    FROM audit_logs WHERE org_id=$1 AND entity_type='lead_team_handover_request'
      AND changes->>'leadId'=$2 ORDER BY id`, [fixture.orgId, lead.id]);

  const response = await http.request(`/api/leads/${lead.id}/team-handover-requests`, {
    method: 'POST', token: tokens.manager,
    body: { destination_team_id: fixture.teams[1], note: 'Synthetic NULL-team handover must be denied' },
  });

  assert.equal(response.status, 404, JSON.stringify(response.data));
  assert.equal(JSON.stringify(response.data).includes(lead.id), false);
  assert.equal(JSON.stringify(response.data).includes(lead.full_name), false);
  assert.deepEqual(await handoverState(lead.id), beforeLeadState);
  const afterRequests = await pool.query(`SELECT id,status,source_team_id,destination_team_id,requested_by
    FROM lead_team_handover_requests WHERE org_id=$1 AND lead_id=$2 ORDER BY id`, [fixture.orgId, lead.id]);
  const afterAudits = await pool.query(`SELECT id,action,entity_type,entity_id,changes
    FROM audit_logs WHERE org_id=$1 AND entity_type='lead_team_handover_request'
      AND changes->>'leadId'=$2 ORDER BY id`, [fixture.orgId, lead.id]);
  assert.deepEqual(afterRequests.rows, beforeRequests.rows);
  assert.deepEqual(afterAudits.rows, beforeAudits.rows);
});

test('GET /api/teams/handover-destinations returns only active same-organization teams to active Managers', async () => {
  const { rows: [inactiveTeam] } = await pool.query(`INSERT INTO teams(org_id,name,is_active)
    VALUES ($1,$2,false) RETURNING id`, [fixture.orgId, `Synthetic Inactive Handover Team ${randomUUID()}`]);
  const expectedFromTeamA = [{ id: fixture.teams[1], name: 'Synthetic Team B' }];
  const managerResult = await http.request('/api/teams/handover-destinations', { token: tokens.manager });
  assert.equal(managerResult.status, 200, JSON.stringify(managerResult.data));
  assert.deepEqual(managerResult.data.data, expectedFromTeamA);
  assert.deepEqual(Object.keys(managerResult.data.data[0]).sort(), ['id', 'name']);
  assert.equal(managerResult.data.data.some(({ id }) => id === fixture.teams[0]), false);
  assert.equal(managerResult.data.data.some(({ id }) => id === inactiveTeam.id), false);
  assert.equal(managerResult.data.data.some(({ id }) => id === secondFixture.teams[0]), false);

  const managerResultFromTeamB = await http.request('/api/teams/handover-destinations', {
    token: tokens.destinationManager,
  });
  assert.equal(managerResultFromTeamB.status, 200, JSON.stringify(managerResultFromTeamB.data));
  assert.deepEqual(managerResultFromTeamB.data.data, [{ id: fixture.teams[0], name: 'Synthetic Team A' }]);

  for (const role of ['counselorA', 'counselorB', 'admin']) {
    const denied = await http.request('/api/teams/handover-destinations', { token: tokens[role] });
    assert.equal(denied.status, 403, `${role} should not access handover destinations`);
  }

  await pool.query('UPDATE teams SET is_active=false WHERE org_id=$1 AND id=$2', [fixture.orgId, fixture.teams[0]]);
  try {
    const inactiveSourceTeam = await http.request('/api/teams/handover-destinations', { token: tokens.manager });
    assert.equal(inactiveSourceTeam.status, 403);
  } finally {
    await pool.query('UPDATE teams SET is_active=true WHERE org_id=$1 AND id=$2', [fixture.orgId, fixture.teams[0]]);
  }

  await pool.query('UPDATE users SET is_active=false WHERE org_id=$1 AND id=$2', [fixture.orgId, fixture.users.manager.id]);
  try {
    const inactiveManager = await http.request('/api/teams/handover-destinations', { token: tokens.manager });
    assert.equal(inactiveManager.status, 401);
  } finally {
    await pool.query('UPDATE users SET is_active=true WHERE org_id=$1 AND id=$2', [fixture.orgId, fixture.users.manager.id]);
  }
});

test('PA5 F03 handover request and rejection preserve source Lead scope and related work', async () => {
  const lead = await createLead(payload('Synthetic handover pending and reject', fixture.users.counselorA.id), tokens.manager);
  const { taskIds, appointmentIds } = await seedHandoverWork(lead);
  const before = await handoverState(lead.id);
  const request = await requestLeadTeamHandover(
    { id: fixture.users.manager.id, orgId: fixture.orgId, role: 'manager', teamId: fixture.teams[0] },
    lead.id,
    { destination_team_id: fixture.teams[1], note: 'Please review this team transfer' },
  );
  assert.equal(request.status, 'pending');
  assert.equal(request.lead_id, lead.id);
  assert.deepEqual(await handoverState(lead.id), before);

  const incoming = await listIncomingLeadTeamHandoverRequests(destinationManager);
  assert.equal(incoming.data.length, 1);
  assert.deepEqual(Object.keys(incoming.data[0]).sort(), [
    'destination_team_id', 'destination_team_name', 'id', 'lead_id', 'lead_status',
    'request_note', 'requested_at', 'requested_by', 'requested_by_name',
    'source_team_id', 'source_team_name',
  ].sort());
  assert.equal(incoming.data[0].lead_id, lead.id);
  assert.equal(incoming.data[0].lead_status, lead.status);
  assert.equal(incoming.data[0].source_team_id, fixture.teams[0]);
  assert.equal(incoming.data[0].destination_team_id, fixture.teams[1]);
  assert.equal(JSON.stringify(incoming.data).includes(lead.full_name), false);
  assert.equal(JSON.stringify(incoming.data).includes(lead.phone), false);
  const sourceInbox = await listIncomingLeadTeamHandoverRequests({
    id: fixture.users.manager.id, orgId: fixture.orgId, role: 'manager', teamId: fixture.teams[0],
  });
  assert.deepEqual(sourceInbox, { data: [] });
  await assert.rejects(() => decideLeadTeamHandoverRequest(
    { id: fixture.users.manager.id, orgId: fixture.orgId, role: 'manager', teamId: fixture.teams[0] },
    request.id, { decision: 'reject' },
  ), (error) => error.status === 404);
  await assert.rejects(() => requestLeadTeamHandover(
    { id: fixture.users.manager.id, orgId: fixture.orgId, role: 'manager', teamId: fixture.teams[0] },
    lead.id, { destination_team_id: fixture.teams[1] },
  ), (error) => error.status === 409);

  const rejected = await decideLeadTeamHandoverRequest(destinationManager, request.id, {
    decision: 'reject', note: 'This destination team cannot accept it now',
  });
  assert.equal(rejected.request.status, 'rejected');
  assert.deepEqual(await handoverState(lead.id), before);
  const persistedRequest = await pool.query(`SELECT status,decided_by,destination_owner_id FROM lead_team_handover_requests
    WHERE id=$1`, [request.id]);
  assert.deepEqual(persistedRequest.rows[0], {
    status: 'rejected', decided_by: destinationManager.id, destination_owner_id: null,
  });
  const decisionAudits = await pool.query(`SELECT action FROM audit_logs
    WHERE entity_type='lead_team_handover_request' AND entity_id=$1 ORDER BY action`, [request.id]);
  assert.deepEqual(decisionAudits.rows.map(({ action }) => action).sort(), ['reject_handover', 'request_handover']);
  assert.equal(taskIds.length, 3);
  assert.equal(appointmentIds.length, 3);
  await assert.rejects(() => decideLeadTeamHandoverRequest(destinationManager, request.id, {
    decision: 'reject',
  }), (error) => error.status === 409);
});

test('PA5 F03 handover approval moves Lead and only open related work to destination Counselor', async () => {
  const lead = await createLead(payload('Synthetic handover approval', fixture.users.counselorA.id), tokens.manager);
  const { taskIds, appointmentIds } = await seedHandoverWork(lead);
  const request = await requestLeadTeamHandover(
    { id: fixture.users.manager.id, orgId: fixture.orgId, role: 'manager', teamId: fixture.teams[0] },
    lead.id, { destination_team_id: fixture.teams[1], note: 'Transfer this lead to Team B' },
  );
  const beforeDecision = await handoverState(lead.id);
  await assert.rejects(() => decideLeadTeamHandoverRequest(destinationManager, request.id, {
    decision: 'approve', owner_id: fixture.users.counselorA.id,
  }), (error) => error.status === 400);
  assert.deepEqual(await handoverState(lead.id), beforeDecision);

  const result = await decideLeadTeamHandoverRequest(destinationManager, request.id, {
    decision: 'approve', owner_id: fixture.users.counselorB.id,
  });
  assert.equal(result.request.status, 'approved');
  assert.equal(result.lead.team_id, fixture.teams[1]);
  assert.equal(result.lead.owner_id, fixture.users.counselorB.id);
  assert.deepEqual(result.transferred_work, { openTasksTransferred: 2, scheduledAppointmentsTransferred: 1 });

  const after = await handoverState(lead.id);
  assert.equal(after.lead[0].version, beforeDecision.lead[0].version + 1);
  assert.deepEqual(after.tasks.filter(({ id }) => taskIds.includes(id)).map(({ status, assignee_id }) => [status, assignee_id])
    .sort(([a], [b]) => a.localeCompare(b)), [
    ['done', fixture.users.counselorA.id],
    ['doing', fixture.users.counselorB.id],
    ['todo', fixture.users.counselorB.id],
  ].sort(([a], [b]) => a.localeCompare(b)));
  assert.deepEqual(after.appointments.filter(({ id }) => appointmentIds.includes(id))
    .map(({ status, owner_id }) => [status, owner_id])
    .sort(([a], [b]) => a.localeCompare(b)), [
    ['cancelled', fixture.users.counselorA.id],
    ['completed', fixture.users.counselorA.id],
    ['scheduled', fixture.users.counselorB.id],
  ].sort(([a], [b]) => a.localeCompare(b)));
  assert.equal(after.history.length, beforeDecision.history.length + 1);
  assert.deepEqual(after.history.at(-1), {
    id: after.history.at(-1).id,
    from_owner_id: fixture.users.counselorA.id,
    to_owner_id: fixture.users.counselorB.id,
    actor_id: destinationManager.id,
    note: 'Transfer this lead to Team B',
  });
  assert.equal(after.activities.length, beforeDecision.activities.length + 1);
  const savedRequest = await pool.query(`SELECT status,decided_by,destination_owner_id FROM lead_team_handover_requests
    WHERE id=$1`, [request.id]);
  assert.deepEqual(savedRequest.rows[0], {
    status: 'approved', decided_by: destinationManager.id, destination_owner_id: fixture.users.counselorB.id,
  });
  await assert.rejects(() => decideLeadTeamHandoverRequest(destinationManager, request.id, {
    decision: 'reject',
  }), (error) => error.status === 409);
});

test('PA5 F03 handover approval rolls back all changes when transactional audit fails', async () => {
  const lead = await createLead(payload('Synthetic handover audit rollback', fixture.users.counselorA.id), tokens.manager);
  await seedHandoverWork(lead);
  const request = await requestLeadTeamHandover(
    { id: fixture.users.manager.id, orgId: fixture.orgId, role: 'manager', teamId: fixture.teams[0] },
    lead.id, { destination_team_id: fixture.teams[1], note: 'Transfer this lead safely' },
  );
  const before = await handoverState(lead.id);
  const tableRequest = await pool.query('SELECT status,decided_by,decided_at,decision_note,destination_owner_id FROM lead_team_handover_requests WHERE id=$1', [request.id]);
  const suffix = randomUUID().replaceAll('-', '');
  const functionName = `handover_audit_failure_${suffix}`;
  const triggerName = `handover_audit_failure_${suffix}`;
  let triggerCreated = false;
  try {
    await pool.query(`CREATE FUNCTION public.${functionName}() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.entity_type='lead_team_handover_request' AND NEW.action='approve_handover' THEN
          RAISE EXCEPTION 'forced handover audit failure';
        END IF;
        RETURN NEW;
      END $$`);
    await pool.query(`CREATE TRIGGER ${triggerName} BEFORE INSERT ON audit_logs
      FOR EACH ROW EXECUTE FUNCTION public.${functionName}()`);
    triggerCreated = true;
    await assert.rejects(() => decideLeadTeamHandoverRequest(destinationManager, request.id, {
      decision: 'approve', owner_id: fixture.users.counselorB.id,
    }), /forced handover audit failure/);
  } finally {
    if (triggerCreated) await pool.query(`DROP TRIGGER IF EXISTS ${triggerName} ON audit_logs`);
    await pool.query(`DROP FUNCTION IF EXISTS public.${functionName}()`);
  }
  assert.deepEqual(await handoverState(lead.id), before);
  const afterRequest = await pool.query('SELECT status,decided_by,decided_at,decision_note,destination_owner_id FROM lead_team_handover_requests WHERE id=$1', [request.id]);
  assert.deepEqual(afterRequest.rows, tableRequest.rows);
});

test('NULL-team legacy contacts do not trigger create or edit duplicate confirmation for Counselor or Manager', async () => {
  const insertNullTeamLegacyLead = async (contactPhone) => {
    const { rows: [legacyLead] } = await pool.query(`INSERT INTO leads
      (org_id,full_name,phone,source,status,owner_id,created_by,team_id)
      VALUES ($1,$2,$3,'Website','new',$4,$4,NULL) RETURNING id`,
    [fixture.orgId, `Synthetic NULL-team legacy ${randomUUID()}`, contactPhone, fixture.users.counselorA.id]);
    return legacyLead;
  };

  const legacyCreatePhone = phone();
  await insertNullTeamLegacyLead(legacyCreatePhone);
  const createPayload = payload('Synthetic Create Against NULL-team Legacy');
  createPayload.phone = legacyCreatePhone;
  const created = await http.request('/api/leads', { method: 'POST', token: tokens.counselorA, body: createPayload });
  assert.equal(created.status, 201, JSON.stringify(created.data));

  const legacyEditPhone = phone();
  await insertNullTeamLegacyLead(legacyEditPhone);
  const editTarget = await createLead(payload('Synthetic Edit Against NULL-team Legacy'), tokens.counselorA);
  const edited = await http.request(`/api/leads/${editTarget.id}`, { method: 'PATCH', token: tokens.counselorA,
    body: { phone: legacyEditPhone, expected_version: editTarget.version } });
  assert.equal(edited.status, 200, JSON.stringify(edited.data));

  const managerLegacyCreatePhone = phone();
  await insertNullTeamLegacyLead(managerLegacyCreatePhone);
  const managerCreatePayload = payload('Synthetic Manager Create Against NULL-team Legacy');
  managerCreatePayload.phone = managerLegacyCreatePhone;
  const managerCreated = await http.request('/api/leads', {
    method: 'POST', token: tokens.manager, body: managerCreatePayload,
  });
  assert.equal(managerCreated.status, 201, JSON.stringify(managerCreated.data));

  const managerLegacyEditPhone = phone();
  await insertNullTeamLegacyLead(managerLegacyEditPhone);
  const managerEditTarget = await createLead(
    payload('Synthetic Manager Edit Against NULL-team Legacy'), tokens.manager);
  const managerEdited = await http.request(`/api/leads/${managerEditTarget.id}`, {
    method: 'PATCH', token: tokens.manager,
    body: { phone: managerLegacyEditPhone, expected_version: managerEditTarget.version },
  });
  assert.equal(managerEdited.status, 200, JSON.stringify(managerEdited.data));
  assert.equal(managerEdited.data.phone, `+84${managerLegacyEditPhone.slice(1)}`);
});

test('PA5 F03 T056 derives a new Lead team from the active actor identity', async () => {
  const counselorLead = await createLead(payload('Synthetic T056 Counselor Lead'), tokens.counselorA);
  assert.equal(counselorLead.team_id, fixture.teams[0]);
  assert.equal(counselorLead.owner_id, fixture.users.counselorA.id);

  const managerLead = await createLead(payload('Synthetic T056 Manager Ownerless Lead'), tokens.manager);
  assert.equal(managerLead.team_id, fixture.teams[0]);
  assert.equal(managerLead.owner_id, null);

  const managerAssignedLead = await createLead(
    payload('Synthetic T056 Manager Assigned Lead', fixture.users.counselorA.id), tokens.manager);
  assert.equal(managerAssignedLead.team_id, fixture.teams[0]);
  assert.equal(managerAssignedLead.owner_id, fixture.users.counselorA.id);

  const crossTeamOwner = await http.request('/api/leads', { method: 'POST', token: tokens.manager,
    body: payload('Synthetic T056 Cross Team Owner', fixture.users.counselorB.id) });
  assert.equal(crossTeamOwner.status, 403);

  const overridePayload = payload('Synthetic T056 Client Team Override');
  const override = await http.request('/api/leads', { method: 'POST', token: tokens.manager,
    body: { ...overridePayload, team_id: fixture.teams[1] } });
  assert.equal(override.status, 400);
  const overridePersisted = await pool.query('SELECT count(*)::int AS count FROM leads WHERE org_id=$1 AND email=$2',
    [fixture.orgId, overridePayload.email]);
  assert.equal(overridePersisted.rows[0].count, 0);

  const inactiveTeamPayload = payload('Synthetic T056 Inactive Team');
  try {
    await pool.query('UPDATE teams SET is_active=false WHERE org_id=$1 AND id=$2',
      [fixture.orgId, fixture.teams[0]]);
    const inactiveTeamResult = await http.request('/api/leads', { method: 'POST', token: tokens.manager,
      body: inactiveTeamPayload });
    assert.equal(inactiveTeamResult.status, 403);
    const inactiveTeamPersisted = await pool.query('SELECT count(*)::int AS count FROM leads WHERE org_id=$1 AND email=$2',
      [fixture.orgId, inactiveTeamPayload.email]);
    assert.equal(inactiveTeamPersisted.rows[0].count, 0);
  } finally {
    await pool.query('UPDATE teams SET is_active=true WHERE org_id=$1 AND id=$2',
      [fixture.orgId, fixture.teams[0]]);
  }
});

test('PA5 F03 T057 list, detail and quick search enforce non-NULL current-team scope', async () => {
  const managerTeamLead = await createLead(payload('Synthetic ScopeAlpha Manager Team Ownerless Lead'), tokens.manager);
  const otherTeamLead = await createLead(payload('Synthetic ScopeAlpha Other Team Lead'), tokens.counselorB);
  const counselorTeamLead = await createLead(payload('Synthetic ScopeAlpha Counselor Team Lead'), tokens.counselorA);
  const nullTeamCounselorLead = await createLead(payload('Synthetic ScopeAlpha NULL Team Counselor Lead'), tokens.counselorA);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2',
    [fixture.orgId, nullTeamCounselorLead.id]);

  const managerList = await http.request('/api/leads?q=Synthetic%20ScopeAlpha', { token: tokens.manager });
  assert.equal(managerList.status, 200);
  assert.equal(managerList.data.total, 2);
  assert.deepEqual(managerList.data.data.map((lead) => lead.id).sort(),
    [managerTeamLead.id, counselorTeamLead.id].sort());

  const counselorList = await http.request('/api/leads?q=Synthetic%20ScopeAlpha', { token: tokens.counselorA });
  assert.equal(counselorList.status, 200);
  assert.equal(counselorList.data.total, 1);
  assert.deepEqual(counselorList.data.data.map((lead) => lead.id), [counselorTeamLead.id]);

  const managerSearch = await http.request('/api/leads/search?q=Synthetic%20ScopeAlpha', { token: tokens.manager });
  assert.equal(managerSearch.status, 200);
  assert.deepEqual(managerSearch.data.data.map((lead) => lead.id).sort(),
    [managerTeamLead.id, counselorTeamLead.id].sort());
  const counselorSearch = await http.request('/api/leads/search?q=Synthetic%20ScopeAlpha', { token: tokens.counselorA });
  assert.equal(counselorSearch.status, 200);
  assert.deepEqual(counselorSearch.data.data.map((lead) => lead.id), [counselorTeamLead.id]);

  assert.equal((await http.request(`/api/leads/${managerTeamLead.id}`, { token: tokens.manager })).status, 200);
  assert.equal((await http.request(`/api/leads/${otherTeamLead.id}`, { token: tokens.manager })).status, 404);
  assert.equal((await http.request(`/api/leads/${nullTeamCounselorLead.id}`, { token: tokens.manager })).status, 404);
  assert.equal((await http.request(`/api/leads/${counselorTeamLead.id}`, { token: tokens.counselorA })).status, 200);
  assert.equal((await http.request(`/api/leads/${managerTeamLead.id}`, { token: tokens.counselorA })).status, 404);
  assert.equal((await http.request(`/api/leads/${nullTeamCounselorLead.id}`, { token: tokens.counselorA })).status, 404);
  assert.equal((await http.request('/api/leads?q=Synthetic%20ScopeAlpha', { token: tokens.admin })).status, 403);
  assert.equal((await http.request('/api/leads/search?q=Synthetic%20ScopeAlpha', { token: tokens.admin })).status, 403);
  assert.equal((await http.request(`/api/leads/${managerTeamLead.id}`, { token: tokens.admin })).status, 403);
});

test('T060 Manager excludes a NULL-team ownerless Lead from list, detail, search and total', async () => {
  const lead = await createLead(payload('Synthetic ScopeBeta Ownerless Legacy Lead'), tokens.manager);
  assert.equal(lead.team_id, fixture.teams[0]);
  assert.equal(lead.owner_id, null);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]);

  const persisted = await pool.query('SELECT team_id,owner_id FROM leads WHERE org_id=$1 AND id=$2',
    [fixture.orgId, lead.id]);
  assert.deepEqual(persisted.rows[0], { team_id: null, owner_id: null },
    'the fixture remains a synthetic NULL-team ownerless Lead');

  const list = await http.request('/api/leads?q=ScopeBeta', { token: tokens.manager });
  assert.equal(list.status, 200);
  assert.equal(list.data.total, 0, 'the NULL-team ownerless Lead must not contribute to total');
  assert.deepEqual(list.data.data, []);

  const search = await http.request('/api/leads/search?q=ScopeBeta', { token: tokens.manager });
  assert.equal(search.status, 200);
  assert.deepEqual(search.data.data, [], 'quick search must not return the NULL-team ownerless Lead');

  const detail = await http.request(`/api/leads/${lead.id}`, { token: tokens.manager });
  const missing = await http.request(`/api/leads/${randomUUID()}`, { token: tokens.manager });
  assert.equal(detail.status, 404);
  assert.deepEqual({ code: detail.data.code, message: detail.data.message },
    { code: missing.data.code, message: missing.data.message },
    'detail must not disclose a NULL-team ownerless Lead');
});

test('T060 Manager cannot change the stage of a NULL-team Lead or create side effects', async () => {
  const lead = await createLead(payload('Synthetic T060 NULL-team Stage Scope', fixture.users.counselorA.id), tokens.manager);
  assert.equal(lead.team_id, fixture.teams[0]);
  assert.equal(lead.owner_id, fixture.users.counselorA.id);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]);

  const snapshot = async () => {
    const [leadRows, historyRows, activityRows, auditRows] = await Promise.all([
      pool.query('SELECT to_jsonb(l) AS row FROM leads l WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(h) AS row FROM lead_stage_history h
        WHERE org_id=$1 AND lead_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(a) AS row FROM activities a
        WHERE org_id=$1 AND lead_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(a) AS row FROM audit_logs a
        WHERE org_id=$1 AND entity_type='lead' AND entity_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
    ]);
    return {
      lead: leadRows.rows[0].row,
      history: historyRows.rows.map(({ row }) => row),
      activities: activityRows.rows.map(({ row }) => row),
      audits: auditRows.rows.map(({ row }) => row),
    };
  };

  const before = await snapshot();
  const rejected = await http.request(`/api/leads/${lead.id}/stage`, {
    method: 'PATCH',
    token: tokens.manager,
    body: { stage: 'contacted', expected_version: lead.version },
  });
  assert.equal(rejected.status, 404);
  assert.equal(JSON.stringify(rejected.data).includes(lead.id), false);
  assert.equal(JSON.stringify(rejected.data).includes(lead.full_name), false);

  const missing = await http.request(`/api/leads/${randomUUID()}/stage`, {
    method: 'PATCH',
    token: tokens.manager,
    body: { stage: 'contacted', expected_version: lead.version },
  });
  assert.equal(missing.status, 404);
  assert.deepEqual({ code: rejected.data.code, message: rejected.data.message },
    { code: missing.data.code, message: missing.data.message });
  assert.deepEqual(await snapshot(), before);
});

test('T060 owning Counselor cannot change the stage of a NULL-team Lead or create side effects', async () => {
  const lead = await createLead(payload('Synthetic T060 NULL-team Counselor Stage Scope'), tokens.counselorA);
  assert.equal(lead.team_id, fixture.teams[0]);
  assert.equal(lead.owner_id, fixture.users.counselorA.id);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]);

  const snapshot = async () => {
    const [leadRows, historyRows, activityRows, auditRows] = await Promise.all([
      pool.query('SELECT to_jsonb(l) AS row FROM leads l WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(h) AS row FROM lead_stage_history h
        WHERE org_id=$1 AND lead_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(a) AS row FROM activities a
        WHERE org_id=$1 AND lead_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(a) AS row FROM audit_logs a
        WHERE org_id=$1 AND entity_type='lead' AND entity_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
    ]);
    return {
      lead: leadRows.rows[0].row,
      history: historyRows.rows.map(({ row }) => row),
      activities: activityRows.rows.map(({ row }) => row),
      audits: auditRows.rows.map(({ row }) => row),
    };
  };

  const before = await snapshot();
  const rejected = await http.request(`/api/leads/${lead.id}/stage`, {
    method: 'PATCH',
    token: tokens.counselorA,
    body: { stage: 'contacted', expected_version: lead.version },
  });
  assert.equal(rejected.status, 404);
  assert.equal(JSON.stringify(rejected.data).includes(lead.id), false);
  assert.equal(JSON.stringify(rejected.data).includes(lead.full_name), false);

  const missing = await http.request(`/api/leads/${randomUUID()}/stage`, {
    method: 'PATCH',
    token: tokens.counselorA,
    body: { stage: 'contacted', expected_version: lead.version },
  });
  assert.equal(missing.status, 404);
  assert.deepEqual({ code: rejected.data.code, message: rejected.data.message },
    { code: missing.data.code, message: missing.data.message });
  assert.deepEqual(await snapshot(), before);
});

test('T060 Manager cannot update a NULL-team Lead or create an audit event', async () => {
  const lead = await createLead(payload('Synthetic T060 NULL-team Update Scope', fixture.users.counselorA.id), tokens.manager);
  assert.equal(lead.team_id, fixture.teams[0]);
  assert.equal(lead.owner_id, fixture.users.counselorA.id);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]);

  const snapshot = async () => {
    const [leadRows, auditRows] = await Promise.all([
      pool.query('SELECT to_jsonb(l) AS row FROM leads l WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(a) AS row FROM audit_logs a
        WHERE org_id=$1 AND entity_type='lead' AND entity_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
    ]);
    return {
      lead: leadRows.rows[0].row,
      audits: auditRows.rows.map(({ row }) => row),
    };
  };

  const before = await snapshot();
  const body = { full_name: 'Synthetic T060 attempted out-of-scope edit', expected_version: lead.version };
  const rejected = await http.request(`/api/leads/${lead.id}`, {
    method: 'PATCH', token: tokens.manager, body,
  });
  assert.equal(rejected.status, 404);
  assert.equal(JSON.stringify(rejected.data).includes(lead.id), false);
  assert.equal(JSON.stringify(rejected.data).includes(lead.full_name), false);

  const missing = await http.request(`/api/leads/${randomUUID()}`, {
    method: 'PATCH', token: tokens.manager, body,
  });
  assert.equal(missing.status, 404);
  assert.deepEqual({ code: rejected.data.code, message: rejected.data.message },
    { code: missing.data.code, message: missing.data.message });
  assert.deepEqual(await snapshot(), before);
});

test('T060 owning Counselor cannot update a NULL-team Lead or create an audit event', async () => {
  const inScopeLead = await createLead(payload('Synthetic T060 Counselor Update Control'), tokens.counselorA);
  const allowedEdit = await http.request(`/api/leads/${inScopeLead.id}`, {
    method: 'PATCH',
    token: tokens.counselorA,
    body: { full_name: 'Synthetic T060 Counselor Update Control Edited', expected_version: inScopeLead.version },
  });
  assert.equal(allowedEdit.status, 200, JSON.stringify(allowedEdit.data));
  assert.equal(allowedEdit.data.full_name, 'Synthetic T060 Counselor Update Control Edited');
  assert.equal(allowedEdit.data.version, inScopeLead.version + 1);

  const lead = await createLead(payload('Synthetic T060 NULL-team Counselor Update Scope'), tokens.counselorA);
  assert.equal(lead.team_id, fixture.teams[0]);
  assert.equal(lead.owner_id, fixture.users.counselorA.id);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]);

  const snapshot = async () => {
    const [leadRows, auditRows] = await Promise.all([
      pool.query('SELECT to_jsonb(l) AS row FROM leads l WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(a) AS row FROM audit_logs a
        WHERE org_id=$1 AND entity_type='lead' AND entity_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
    ]);
    return {
      lead: leadRows.rows[0].row,
      audits: auditRows.rows.map(({ row }) => row),
    };
  };

  const before = await snapshot();
  const body = { full_name: 'Synthetic T060 attempted Counselor edit', expected_version: lead.version };
  const rejected = await http.request(`/api/leads/${lead.id}`, {
    method: 'PATCH', token: tokens.counselorA, body,
  });
  assert.equal(rejected.status, 404);
  assert.equal(JSON.stringify(rejected.data).includes(lead.id), false);
  assert.equal(JSON.stringify(rejected.data).includes(lead.full_name), false);

  const missing = await http.request(`/api/leads/${randomUUID()}`, {
    method: 'PATCH', token: tokens.counselorA, body,
  });
  assert.equal(missing.status, 404);
  assert.deepEqual({ code: rejected.data.code, message: rejected.data.message },
    { code: missing.data.code, message: missing.data.message });
  assert.deepEqual(await snapshot(), before);
});

test('T060 NULL-team Lead is quarantined from interaction, task, appointment, AI and conversion paths', async () => {
  let lead = await createLead(payload('Synthetic T060 cross-feature quarantine'), tokens.counselorA);
  for (const stage of ['contacted', 'consulting']) {
    const changed = await http.request(`/api/leads/${lead.id}/stage`, {
      method: 'PATCH', token: tokens.counselorA,
      body: { stage, expected_version: lead.version },
    });
    assert.equal(changed.status, 200, JSON.stringify(changed.data));
    lead = changed.data;
  }
  const task = await http.request('/api/tasks', { method: 'POST', token: tokens.counselorA, body: {
    leadId: lead.id, title: 'Synthetic T060 task before quarantine',
    dueAt: new Date(Date.now() + 3 * 86400000).toISOString(),
  } });
  assert.equal(task.status, 201, JSON.stringify(task.data));
  const startAt = new Date(Date.now() + 4 * 86400000);
  const appointment = await http.request(`/api/leads/${lead.id}/appointments`, {
    method: 'POST', token: tokens.counselorA, body: {
      appointment_type: 'placement_test', start_at: startAt.toISOString(),
      end_at: new Date(startAt.getTime() + 60 * 60 * 1000).toISOString(),
      room: 'Synthetic T060 room', owner_id: fixture.users.counselorA.id,
    },
  });
  assert.equal(appointment.status, 201, JSON.stringify(appointment.data));
  const { rows: [course] } = await pool.query(`INSERT INTO courses(org_id,code,name,status)
    VALUES ($1,$2,'Synthetic T060 board course','open') RETURNING id`, [fixture.orgId, `T060-${randomUUID()}`]);
  const { rows: [stage] } = await pool.query(`INSERT INTO pipeline_stages(org_id,name,position)
    VALUES ($1,$2,1) RETURNING id`, [fixture.orgId, `Synthetic T060 board ${randomUUID()}`]);
  const { rows: [enrollment] } = await pool.query(`INSERT INTO enrollments(org_id,lead_id,course_id,stage_id,owner_id)
    VALUES ($1,$2,$3,$4,$5) RETURNING id`, [fixture.orgId, lead.id, course.id, stage.id, fixture.users.counselorA.id]);
  const visibleBoard = await http.request('/api/enrollments/board/all', { token: tokens.counselorA });
  assert.equal(visibleBoard.status, 200, JSON.stringify(visibleBoard.data));
  assert.equal(visibleBoard.data.stages.flatMap((row) => row.items).find((row) => row.id === enrollment.id)?.person_name, lead.full_name);

  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]);
  const before = await assignmentSnapshot([lead.id]);
  const { rows: [beforeCounts] } = await pool.query(`SELECT
    (SELECT count(*)::int FROM students WHERE org_id=$1) AS students,
    (SELECT count(*)::int FROM email_drafts WHERE org_id=$1 AND lead_id=$2) AS drafts,
    (SELECT count(*)::int FROM audit_logs WHERE org_id=$1
      AND (changes->>'lead_id'=$2::text OR changes->>'leadId'=$2::text)) AS lead_audits`, [fixture.orgId, lead.id]);

  assert.equal((await http.request(`/api/leads/${lead.id}/interactions`, { token: tokens.counselorA })).status, 404);
  assert.equal((await http.request(`/api/leads/${lead.id}/interactions`, { method: 'POST', token: tokens.counselorA,
    body: { type: 'note', summary: 'Must not append to a NULL-team Lead' } })).status, 404);
  const activityQueue = await http.request(`/api/activities?lead_id=${lead.id}`, { token: tokens.counselorA });
  assert.equal(activityQueue.status, 200);
  assert.deepEqual(activityQueue.data.data, [], 'activity list must hide rows linked to a NULL-team Lead');
  if (before.activities[0]) {
    assert.equal((await http.request(`/api/activities/${before.activities[0].id}`, { token: tokens.counselorA })).status, 404);
  }
  assert.equal((await http.request('/api/tasks', { method: 'POST', token: tokens.counselorA, body: {
    leadId: lead.id, title: 'Synthetic T060 blocked task', dueAt: new Date(Date.now() + 5 * 86400000).toISOString(),
  } })).status, 404);
  assert.deepEqual((await http.request(`/api/tasks?leadId=${lead.id}`, { token: tokens.counselorA })).data.data, []);
  assert.equal((await http.request(`/api/tasks/${task.data.id}`, { token: tokens.counselorA })).status, 404);
  assert.equal((await http.request(`/api/tasks/${task.data.id}/reschedule`, { method: 'PATCH', token: tokens.counselorA,
    body: { dueAt: new Date(Date.now() + 6 * 86400000).toISOString() } })).status, 404);
  assert.equal((await http.request(`/api/tasks/${task.data.id}/complete`, { method: 'PATCH', token: tokens.counselorA,
    body: { outcome: 'Must not complete out-of-scope task' } })).status, 404);
  assert.equal((await http.request(`/api/tasks/${task.data.id}`, { method: 'DELETE', token: tokens.counselorA })).status, 404);
  assert.equal((await http.request(`/api/leads/${lead.id}/appointments`, { method: 'POST', token: tokens.counselorA,
    body: { appointment_type: 'placement_test', start_at: new Date(Date.now() + 7 * 86400000).toISOString(),
      end_at: new Date(Date.now() + 7 * 86400000 + 3600000).toISOString(), room: 'Synthetic blocked room',
      owner_id: fixture.users.counselorA.id } })).status, 404);
  const calendar = await http.request('/api/appointments', { token: tokens.counselorA });
  assert.equal(calendar.status, 200);
  assert.equal(calendar.data.data.some((row) => row.id === appointment.data.id), false);
  const hiddenBoard = await http.request('/api/enrollments/board/all', { token: tokens.counselorA });
  assert.equal(hiddenBoard.status, 200, JSON.stringify(hiddenBoard.data));
  const boardItem = hiddenBoard.data.stages.flatMap((row) => row.items).find((row) => row.id === enrollment.id);
  assert.ok(boardItem, 'the Enrollment remains in its pipeline stage');
  assert.equal(boardItem.person_name, null, 'a NULL-team Lead does not supply a name to the board');
  assert.equal((await http.request('/api/ai/email-drafts/generate', { method: 'POST', token: tokens.counselorA,
    body: { operation: 'generate', leadId: lead.id, courseId: course.id,
      purpose: 'consultation', language: 'vi', tone: 'friendly' } })).status, 404);
  assert.equal((await http.request(`/api/leads/${lead.id}/convert`, { method: 'POST', token: tokens.counselorA,
    body: { student: { full_name: 'Synthetic T060 blocked conversion' } } })).status, 404);

  assert.deepEqual(await assignmentSnapshot([lead.id]), before,
    'blocked requests must not alter Lead, tasks, appointments, activity or Lead audit state');
  const { rows: [afterCounts] } = await pool.query(`SELECT
    (SELECT count(*)::int FROM students WHERE org_id=$1) AS students,
    (SELECT count(*)::int FROM email_drafts WHERE org_id=$1 AND lead_id=$2) AS drafts,
    (SELECT count(*)::int FROM audit_logs WHERE org_id=$1
      AND (changes->>'lead_id'=$2::text OR changes->>'leadId'=$2::text)) AS lead_audits`, [fixture.orgId, lead.id]);
  assert.deepEqual(afterCounts, beforeCounts);
});

test('T060 Manager cannot archive a NULL-team Lead or create side effects', async () => {
  const lead = await createLead(payload('Synthetic T060 NULL-team Archive Scope', fixture.users.counselorA.id), tokens.manager);
  assert.equal(lead.team_id, fixture.teams[0]);
  assert.equal(lead.owner_id, fixture.users.counselorA.id);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]);

  const snapshot = async () => {
    const [leadRows, stageHistoryRows, assignmentHistoryRows, activityRows, auditRows] = await Promise.all([
      pool.query('SELECT to_jsonb(l) AS row FROM leads l WHERE org_id=$1 AND id=$2', [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(h) AS row FROM lead_stage_history h
        WHERE org_id=$1 AND lead_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(h) AS row FROM lead_assignment_history h
        WHERE org_id=$1 AND lead_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(a) AS row FROM activities a
        WHERE org_id=$1 AND lead_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
      pool.query(`SELECT to_jsonb(a) AS row FROM audit_logs a
        WHERE org_id=$1 AND entity_type='lead' AND entity_id=$2 ORDER BY id`, [fixture.orgId, lead.id]),
    ]);
    return {
      lead: leadRows.rows[0].row,
      stageHistory: stageHistoryRows.rows.map(({ row }) => row),
      assignmentHistory: assignmentHistoryRows.rows.map(({ row }) => row),
      activities: activityRows.rows.map(({ row }) => row),
      audits: auditRows.rows.map(({ row }) => row),
    };
  };

  const before = await snapshot();
  const rejected = await http.request(`/api/leads/${lead.id}/archive`, {
    method: 'POST', token: tokens.manager,
  });
  assert.equal(rejected.status, 404);
  assert.equal(JSON.stringify(rejected.data).includes(lead.id), false);
  assert.equal(JSON.stringify(rejected.data).includes(lead.full_name), false);

  const missing = await http.request(`/api/leads/${randomUUID()}/archive`, {
    method: 'POST', token: tokens.manager,
  });
  assert.equal(missing.status, 404);
  assert.deepEqual({ code: rejected.data.code, message: rejected.data.message },
    { code: missing.data.code, message: missing.data.message });
  assert.deepEqual(await snapshot(), before);
});

test('PA5 F03 T060 T058 single assignment is team-scoped and preserves Lead team', async () => {
  const ownerless = await createLead(payload('Synthetic T060 Single Ownerless'), tokens.manager);
  assert.equal(ownerless.owner_id, null);
  const assigned = await http.request(`/api/leads/${ownerless.id}/assignment`, { method: 'PATCH', token: tokens.manager,
    body: { owner_id: fixture.users.counselorA.id, expected_version: ownerless.version } });
  assert.equal(assigned.status, 200, JSON.stringify(assigned.data));
  assert.equal(assigned.data.owner_id, fixture.users.counselorA.id);
  assert.equal(assigned.data.team_id, fixture.teams[0]);
  const savedOwnerless = await pool.query('SELECT owner_id,team_id FROM leads WHERE id=$1', [ownerless.id]);
  assert.deepEqual(savedOwnerless.rows[0], { owner_id: fixture.users.counselorA.id, team_id: fixture.teams[0] });

  const nullTeam = await createNullTeamLead('Synthetic T060 Single NULL Team');
  const otherTeam = await createLead(payload('Synthetic T060 Single Other Team'), tokens.counselorB);
  for (const lead of [nullTeam, otherTeam]) await seedAssignmentSideEffects(lead);

  for (const lead of [nullTeam, otherTeam]) {
    const before = await assignmentSnapshot([lead.id]);
    const rejected = await http.request(`/api/leads/${lead.id}/assignment`, { method: 'PATCH', token: tokens.manager,
      body: { owner_id: fixture.users.counselorA.id, expected_version: lead.version } });
    assert.equal(rejected.status, 404);
    assert.deepEqual(await assignmentSnapshot([lead.id]), before);
  }
});

test('PA5 F03 T060 T058 bulk assignment rejects NULL-team and cross-team batches atomically', async () => {
  const valid = await createLead(payload('Synthetic T060 Bulk Ownerless'), tokens.manager);
  const nullTeam = await createNullTeamLead('Synthetic T060 Bulk NULL Team');
  const otherTeam = await createLead(payload('Synthetic T060 Bulk Other Team'), tokens.counselorB);
  await seedAssignmentSideEffects(nullTeam);
  await seedAssignmentSideEffects(otherTeam);

  for (const rejectedLead of [nullTeam, otherTeam]) {
    const ids = [valid.id, rejectedLead.id];
    const before = await assignmentSnapshot(ids);
    const rejected = await http.request('/api/leads/assignments', { method: 'POST', token: tokens.manager,
      body: { owner_id: fixture.users.counselorA.id,
        leads: [valid, rejectedLead].map((lead) => ({ id: lead.id, expected_version: lead.version })),
        note: 'Synthetic T060 blocked bulk attempt' } });
    assert.equal(rejected.status, 404);
    assert.deepEqual(await assignmentSnapshot(ids), before);
  }
});

test('PA5 F03 T060 assignment workload excludes NULL-team Leads', async () => {
  const workloadCount = async () => {
    const result = await http.request('/api/leads/assignment/workload', { token: tokens.manager });
    assert.equal(result.status, 200);
    const counselor = result.data.data.find((person) => person.id === fixture.users.counselorA.id);
    assert.ok(counselor);
    return counselor.active_lead_count;
  };

  const baseline = await workloadCount();
  const controlLead = await createLead(
    payload('Synthetic T060 Workload Control', fixture.users.counselorA.id), tokens.manager);
  assert.equal(controlLead.team_id, fixture.teams[0]);
  assert.equal(controlLead.owner_id, fixture.users.counselorA.id);
  const beforeNullTeam = await workloadCount();
  assert.equal(beforeNullTeam, baseline + 1);

  const nullTeamLead = await createLead(
    payload('Synthetic T060 Workload NULL Team', fixture.users.counselorA.id), tokens.manager);
  assert.equal(nullTeamLead.team_id, fixture.teams[0]);
  assert.equal(nullTeamLead.owner_id, fixture.users.counselorA.id);
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, nullTeamLead.id]);
  const persistedNullTeam = await pool.query('SELECT owner_id,team_id FROM leads WHERE id=$1', [nullTeamLead.id]);
  assert.deepEqual(persistedNullTeam.rows[0], { owner_id: fixture.users.counselorA.id, team_id: null });

  const afterNullTeam = await workloadCount();
  assert.equal(afterNullTeam, beforeNullTeam);
});

test('PA5 F03 T058 changing Counselor team does not move existing Lead team', async () => {
  const lead = await createLead(payload('Synthetic T058 Membership Team Change'), tokens.counselorB);
  assert.equal(lead.team_id, fixture.teams[1]);
  assert.equal(lead.owner_id, fixture.users.counselorB.id);

  try {
    const movedCounselor = await http.request(`/api/users/${fixture.users.counselorB.id}`, {
      method: 'PATCH', token: tokens.admin, body: { teamId: fixture.teams[0] },
    });
    assert.equal(movedCounselor.status, 200, JSON.stringify(movedCounselor.data));
    assert.equal(movedCounselor.data.team_id, fixture.teams[0]);

    const unchangedLead = await pool.query('SELECT team_id,owner_id FROM leads WHERE id=$1', [lead.id]);
    assert.deepEqual(unchangedLead.rows[0], {
      team_id: fixture.teams[1], owner_id: fixture.users.counselorB.id,
    });
  } finally {
    const restoredCounselor = await http.request(`/api/users/${fixture.users.counselorB.id}`, {
      method: 'PATCH', token: tokens.admin, body: { teamId: fixture.teams[1] },
    });
    assert.equal(restoredCounselor.status, 200, JSON.stringify(restoredCounselor.data));
  }
});

test('PA5 F03 handed-over Lead leaves former Counselor scope and remains visible to its new owner and Manager', async () => {
  const lead = await createLead(
    payload('Synthetic ScopeGamma handover visibility', fixture.users.counselorA.id), tokens.manager);
  assert.equal(lead.team_id, fixture.teams[0]);
  assert.equal(lead.owner_id, fixture.users.counselorA.id);

  try {
    const movedCounselor = await http.request(`/api/users/${fixture.users.counselorB.id}`, {
      method: 'PATCH', token: tokens.admin, body: { teamId: fixture.teams[0] },
    });
    assert.equal(movedCounselor.status, 200, JSON.stringify(movedCounselor.data));
    assert.equal(movedCounselor.data.team_id, fixture.teams[0]);

    const assigned = await http.request(`/api/leads/${lead.id}/assignment`, {
      method: 'PATCH', token: tokens.manager,
      body: { owner_id: fixture.users.counselorB.id, expected_version: lead.version },
    });
    assert.equal(assigned.status, 200, JSON.stringify(assigned.data));
    assert.equal(assigned.data.owner_id, fixture.users.counselorB.id);
    assert.equal(assigned.data.team_id, fixture.teams[0], 'handover changes owner without moving team');

    const formerOwnerDetail = await http.request(`/api/leads/${lead.id}`, { token: tokens.counselorA });
    const missingDetail = await http.request(`/api/leads/${randomUUID()}`, { token: tokens.counselorA });
    assert.equal(formerOwnerDetail.status, 404);
    assert.equal(JSON.stringify(formerOwnerDetail.data).includes(lead.id), false);
    assert.equal(JSON.stringify(formerOwnerDetail.data).includes(lead.full_name), false);
    assert.deepEqual({ code: formerOwnerDetail.data.code, message: formerOwnerDetail.data.message },
      { code: missingDetail.data.code, message: missingDetail.data.message },
      'detail for the former owner must match an absent Lead');

    const formerOwnerList = await http.request('/api/leads?q=ScopeGamma', { token: tokens.counselorA });
    assert.equal(formerOwnerList.status, 200);
    assert.equal(formerOwnerList.data.total, 0);
    assert.deepEqual(formerOwnerList.data.data, []);
    const formerOwnerSearch = await http.request('/api/leads/search?q=ScopeGamma', { token: tokens.counselorA });
    assert.equal(formerOwnerSearch.status, 200);
    assert.deepEqual(formerOwnerSearch.data.data, []);

    for (const token of [tokens.counselorB, tokens.manager]) {
      assert.equal((await http.request(`/api/leads/${lead.id}`, { token })).status, 200);
      const list = await http.request('/api/leads?q=ScopeGamma', { token });
      assert.equal(list.status, 200);
      assert.deepEqual(list.data.data.map(({ id }) => id), [lead.id]);
      const search = await http.request('/api/leads/search?q=ScopeGamma', { token });
      assert.equal(search.status, 200);
      assert.deepEqual(search.data.data.map(({ id }) => id), [lead.id]);
    }
  } finally {
    const restoredCounselor = await http.request(`/api/users/${fixture.users.counselorB.id}`, {
      method: 'PATCH', token: tokens.admin, body: { teamId: fixture.teams[1] },
    });
    assert.equal(restoredCounselor.status, 200, JSON.stringify(restoredCounselor.data));
  }
});

test('PA5 F02 T060 clearLeadTeamForDisband preserves Lead and history across rollback and commit', async () => {
  const isolated = await staffFixture(pool);
  try {
    const synthetic = randomUUID();
    const { rows: [lead] } = await pool.query(`INSERT INTO leads
      (org_id,full_name,phone,email,source,status,owner_id,created_by,team_id)
      VALUES ($1,$2,$3,$4,'Website','new',$5,$6,$7) RETURNING id`, [
      isolated.orgId,
      `Synthetic T060 Disband Rollback ${synthetic}`,
      phone(),
      `${synthetic}@example.test`,
      isolated.users.counselorB.id,
      isolated.users.manager.id,
      isolated.teams[1],
    ]);
    await pool.query(`INSERT INTO lead_assignment_history
      (org_id,lead_id,from_owner_id,to_owner_id,actor_id,note)
      VALUES ($1,$2,NULL,$3,$4,'Synthetic disband rollback history')`, [
      isolated.orgId, lead.id, isolated.users.counselorB.id, isolated.users.manager.id,
    ]);

    const snapshot = async () => {
      const [leadResult, historyResult] = await Promise.all([
        pool.query('SELECT to_jsonb(l) AS row FROM leads l WHERE id=$1', [lead.id]),
        pool.query(`SELECT to_jsonb(h) AS row FROM lead_assignment_history h
          WHERE org_id=$1 AND lead_id=$2 ORDER BY id`, [isolated.orgId, lead.id]),
      ]);
      return { lead: leadResult.rows[0].row, history: historyResult.rows.map((row) => row.row) };
    };

    const before = await snapshot();
    await assert.rejects(tx(async (client) => {
      assert.equal(await clearLeadTeamForDisband(client, isolated.orgId, isolated.teams[1]), 1);
      throw new Error('force rollback after team clear');
    }), /force rollback after team clear/);
    assert.deepEqual(await snapshot(), before);

    const clearedCount = await tx((client) =>
      clearLeadTeamForDisband(client, isolated.orgId, isolated.teams[1]));
    assert.equal(clearedCount, 1);
    const afterCommit = await snapshot();
    assert.equal(afterCommit.lead.team_id, null);
    assert.deepEqual({ ...afterCommit.lead, team_id: before.lead.team_id }, before.lead);
    assert.deepEqual(afterCommit.history, before.history);
  } finally {
    await isolated.cleanup();
  }
});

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
