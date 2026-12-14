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
