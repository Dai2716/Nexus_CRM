import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { env } from '../../src/config/env.js';
import { pool, tx } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';
import { captureTeamDisbandmentSnapshot, disbandTeam } from '../../src/modules/users/team-disbandment.service.js';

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
    counselor: await loginFixture(http, fixture, 'counselorA'),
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

test('Admin creates organization-scoped teams with a system-generated immutable ID', async () => {
  const imposedId = randomUUID();
  const imposedIdResponse = await http.request('/api/teams', {
    method: 'POST', token: tokens.admin,
    body: { id: imposedId, name: `Imposed ID ${randomUUID()}` },
  });
  assert.equal(imposedIdResponse.status, 400, 'the strict API must reject a client-supplied team ID');

  const name = `Admin Created ${randomUUID()}`;
  const created = await http.request('/api/teams', {
    method: 'POST', token: tokens.admin, body: { name, description: 'Synthetic description' },
  });
  assert.equal(created.status, 201);
  assert.match(created.data.id, /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.notEqual(created.data.id, imposedId);
  assert.equal(created.data.name, name);
  assert.equal(created.data.description, 'Synthetic description');

  const imposedIdUpdate = await http.request(`/api/teams/${created.data.id}`, {
    method: 'PATCH', token: tokens.admin, body: { id: imposedId },
  });
  assert.equal(imposedIdUpdate.status, 400, 'the strict API must reject attempts to replace a team ID');

  const listed = await http.request('/api/teams', { token: tokens.admin });
  assert.equal(listed.status, 200);
  assert.ok(listed.data.data.some((team) => team.id === created.data.id));
  assert.ok(!listed.data.data.some((team) => team.id === otherFixture.teams[0]));

  const forgedOrganization = await http.request('/api/teams', {
    method: 'POST', token: tokens.admin,
    body: { name: `Forged Organization ${randomUUID()}`, orgId: otherFixture.orgId },
  });
  assert.equal(forgedOrganization.status, 400, 'organization scope must not be client-selectable');

  const foreignDetail = await http.request(`/api/teams/${otherFixture.teams[0]}`, { token: tokens.admin });
  assert.equal(foreignDetail.status, 404);
  const foreignUpdate = await http.request(`/api/teams/${otherFixture.teams[0]}`, {
    method: 'PATCH', token: tokens.admin, body: { name: `Foreign Change ${randomUUID()}` },
  });
  assert.equal(foreignUpdate.status, 404);
  const foreignTeam = (await pool.query('SELECT name FROM teams WHERE org_id=$1 AND id=$2',
    [otherFixture.orgId, otherFixture.teams[0]])).rows[0];
  assert.match(foreignTeam.name, /Synthetic Team A/);
});

test('Admin rejects case-insensitive duplicate names on create and edit', async () => {
  const firstName = `Duplicate ${randomUUID()}`;
  const first = await http.request('/api/teams', {
    method: 'POST', token: tokens.admin, body: { name: firstName },
  });
  assert.equal(first.status, 201);

  const duplicateCreate = await http.request('/api/teams', {
    method: 'POST', token: tokens.admin, body: { name: firstName.toUpperCase() },
  });
  assert.equal(duplicateCreate.status, 409);

  const second = await http.request('/api/teams', {
    method: 'POST', token: tokens.admin, body: { name: `Second ${randomUUID()}` },
  });
  assert.equal(second.status, 201);
  const duplicateUpdate = await http.request(`/api/teams/${second.data.id}`, {
    method: 'PATCH', token: tokens.admin, body: { name: firstName.toLowerCase() },
  });
  assert.equal(duplicateUpdate.status, 409);

  const stored = (await pool.query('SELECT id,name FROM teams WHERE org_id=$1 AND id=$2',
    [fixture.orgId, second.data.id])).rows[0];
  assert.equal(stored.name, second.data.name, 'a rejected edit must preserve the original team name');
});

test('TC-F02-05 Manager edits only the current active team and cannot create or disband teams', async () => {
  const listed = await http.request('/api/teams', { token: tokens.manager });
  assert.equal(listed.status, 200);
  assert.deepEqual(listed.data.data.map((team) => team.id), [fixture.teams[0]]);

  const ownTeam = await http.request(`/api/teams/${fixture.teams[0]}`, { token: tokens.manager });
  assert.equal(ownTeam.status, 200);
  const otherTeam = await http.request(`/api/teams/${fixture.teams[1]}`, { token: tokens.manager });
  assert.equal(otherTeam.status, 404);

  const create = await http.request('/api/teams', {
    method: 'POST', token: tokens.manager, body: { name: `Manager Team ${randomUUID()}` },
  });
  assert.equal(create.status, 403);
  const teamId = fixture.teams[0];
  const name = 'Synthetic Team A Edited';
  const description = 'Updated by the team manager';
  const update = await http.request(`/api/teams/${teamId}`, {
    method: 'PATCH', token: tokens.manager, body: { name, description },
  });
  assert.equal(update.status, 200);
  assert.equal(update.data.id, teamId);
  assert.equal(update.data.name, name);
  assert.equal(update.data.description, description);
  const reloaded = await http.request(`/api/teams/${teamId}`, { token: tokens.manager });
  assert.deepEqual(reloaded.data, update.data);
  const counselor = (await pool.query('SELECT team_id FROM users WHERE id=$1',
    [fixture.users.counselorA.id])).rows[0];
  assert.equal(counselor.team_id, teamId);
  const updateOtherTeam = await http.request(`/api/teams/${fixture.teams[1]}`, {
    method: 'PATCH', token: tokens.manager, body: { description: 'Must stay private' },
  });
  assert.equal(updateOtherTeam.status, 404);
  const disband = await http.request(`/api/teams/${teamId}`, { method: 'DELETE', token: tokens.manager });
  assert.equal(disband.status, 403);
  assert.deepEqual((await http.request(`/api/teams/${teamId}`, { token: tokens.manager })).data, update.data);
});

test('Counselor cannot read or administer teams', async () => {
  const list = await http.request('/api/teams', { token: tokens.counselor });
  assert.equal(list.status, 403);
  const detail = await http.request(`/api/teams/${fixture.teams[0]}`, { token: tokens.counselor });
  assert.equal(detail.status, 403);
  const create = await http.request('/api/teams', {
    method: 'POST', token: tokens.counselor, body: { name: `Counselor Team ${randomUUID()}` },
  });
  assert.equal(create.status, 403);
  const update = await http.request(`/api/teams/${fixture.teams[0]}`, {
    method: 'PATCH', token: tokens.counselor, body: { name: `Counselor Change ${randomUUID()}` },
  });
  assert.equal(update.status, 403);
});

test('TC-F02-09 a disbanded team stays readable and rejects edit, reactivation, and another disband', async () => {
  const teamId = fixture.teams[0];
  const actor = { id: fixture.users.admin.id, orgId: fixture.orgId, role: 'admin' };
  const path = `/api/teams/${teamId}`;
  const asAdmin = (options = {}) => http.request(path, { ...options, token: tokens.admin });
  const history = () => http.request(`${path}/history`, { token: tokens.manager });
  const disbandEvents = () => pool.query(`SELECT id FROM audit_logs
    WHERE org_id=$1 AND entity_type='team' AND entity_id=$2 AND action='disband' ORDER BY id`,
  [fixture.orgId, teamId]).then(({ rows }) => rows);
  try {
    if (env.teamDisbandmentEnabled) {
      assert.equal((await asAdmin({ method: 'DELETE' })).status, 200);
    } else {
      await disbandTeam(actor, teamId);
    }

    const detail = await asAdmin();
    assert.equal(detail.status, 200);
    assert.equal(detail.data.is_active, false);
    const beforeHistory = await history();
    assert.equal(beforeHistory.status, 200);
    const beforeEvents = await disbandEvents();
    assert.equal(beforeEvents.length, 1);

    const edit = { name: 'Renamed Inactive Team', description: 'Attempted edit' };
    assert.equal((await asAdmin({ method: 'PATCH', body: edit })).status, 409);
    assert.equal((await http.request(path, {
      method: 'PATCH', token: tokens.manager, body: edit,
    })).status, 409);
    assert.equal((await asAdmin({
      method: 'PATCH', body: { is_active: true },
    })).status, 400);

    if (env.teamDisbandmentEnabled) {
      assert.equal((await asAdmin({ method: 'DELETE' })).status, 409);
    } else {
      await assert.rejects(disbandTeam(actor, teamId), { status: 409 });
    }

    const reloaded = await asAdmin();
    assert.equal(reloaded.status, 200);
    assert.deepEqual(reloaded.data, detail.data);
    const afterHistory = await history();
    assert.equal(afterHistory.status, 200);
    assert.deepEqual(afterHistory.data, beforeHistory.data);
    assert.deepEqual(await disbandEvents(), beforeEvents);
  } finally {
    await pool.query('DELETE FROM team_disbandment_snapshots WHERE org_id=$1 AND team_id=$2', [
      fixture.orgId, teamId,
    ]);
  }
});

test('T024 Managers can read only their disbanded team snapshot and NULL-team caveat', async () => {
  const historyFixture = await staffFixture(pool);
  const foreignFixture = await staffFixture(pool);
  try {
    const managerToken = await loginFixture(http, historyFixture, 'manager');
    const counselorToken = await loginFixture(http, historyFixture, 'counselorA');
    const adminToken = await loginFixture(http, historyFixture, 'admin');
    const teamId = historyFixture.teams[0];
    const outOfScopeTeamId = historyFixture.teams[1];
    const foreignTeamId = foreignFixture.teams[0];
    const payload = {
      counselors: [{ counselorId: historyFixture.users.counselorA.id, activeLeads: 2, openTasks: 1, overdueTasks: 0 }],
      teamTotals: { activeLeads: 2, openTasks: 1, overdueTasks: 0 },
      unscopedActiveLeads: 3,
      teamMetricsExcludeUnscopedLeads: true,
    };
    const addSnapshot = async (orgId, id) => pool.query(`INSERT INTO team_disbandment_snapshots
      (org_id,team_id,captured_at,payload) VALUES ($1,$2,now(),$3::jsonb)`,
    [orgId, id, JSON.stringify(payload)]);
    const historyPath = (id) => `/api/teams/${id}/history`;

    const activeNoSnapshot = await http.request(historyPath(teamId), { token: managerToken });
    assert.equal(activeNoSnapshot.status, 404, 'an active team without a final snapshot has no history');

    await pool.query('UPDATE teams SET is_active=false WHERE org_id=$1 AND id=$2',
      [historyFixture.orgId, outOfScopeTeamId]);
    await addSnapshot(historyFixture.orgId, outOfScopeTeamId);
    const sameOrganizationOtherTeam = await http.request(historyPath(outOfScopeTeamId), { token: managerToken });
    assert.equal(sameOrganizationOtherTeam.status, 404, 'a Manager cannot read another team snapshot');

    await pool.query('UPDATE teams SET is_active=false WHERE org_id=$1 AND id=$2',
      [foreignFixture.orgId, foreignTeamId]);
    await addSnapshot(foreignFixture.orgId, foreignTeamId);
    const otherOrganization = await http.request(historyPath(foreignTeamId), { token: managerToken });
    assert.equal(otherOrganization.status, 404, 'a Manager cannot read another organization snapshot');

    await pool.query('UPDATE teams SET is_active=false WHERE org_id=$1 AND id=$2',
      [historyFixture.orgId, teamId]);
    await addSnapshot(historyFixture.orgId, teamId);
    const ownHistory = await http.request(historyPath(teamId), { token: managerToken });
    assert.equal(ownHistory.status, 200, JSON.stringify(ownHistory.data));
    assert.deepEqual(ownHistory.data.team, {
      id: teamId,
      name: 'Synthetic Team A',
      description: null,
      is_active: false,
      created_at: ownHistory.data.team.created_at,
      updated_at: ownHistory.data.team.updated_at,
    });
    assert.ok(ownHistory.data.snapshot.captured_at);
    assert.equal(ownHistory.data.snapshot.unscopedActiveLeads, 3);
    assert.equal(ownHistory.data.snapshot.teamMetricsExcludeUnscopedLeads, true);
    assert.match(ownHistory.data.snapshot.warning, /exclude Leads with team_id = NULL/);
    assert.deepEqual(ownHistory.data.snapshot.counselors, payload.counselors);
    assert.deepEqual(ownHistory.data.snapshot.teamTotals, payload.teamTotals);

    const counselorDenied = await http.request(historyPath(teamId), { token: counselorToken });
    assert.equal(counselorDenied.status, 403);
    const adminDenied = await http.request(historyPath(teamId), { token: adminToken });
    assert.equal(adminDenied.status, 403);
  } finally {
    try {
      await pool.query('DELETE FROM team_disbandment_snapshots WHERE org_id=ANY($1::uuid[])',
        [[historyFixture.orgId, foreignFixture.orgId]]);
    } finally {
      try {
        await historyFixture.cleanup();
      } finally {
        await foreignFixture.cleanup();
      }
    }
  }
});

test('T022 captures one isolated pre-disband snapshot with team metrics and NULL-team caveat', async () => {
  const isolated = await staffFixture(pool);
  try {
    const teamId = isolated.teams[0];
    const counselorA = isolated.users.counselorA.id;
    const inactiveCounselor = isolated.users.inactiveCounselor.id;
    const counselorB = isolated.users.counselorB.id;

    const result = await tx(async (client) => {
      const addLead = async ({ name, team, owner }) => {
        const { rows: [lead] } = await client.query(`INSERT INTO leads
          (org_id,full_name,status,owner_id,created_by,team_id)
          VALUES ($1,$2,'new',$3,$4,$5) RETURNING id`,
        [isolated.orgId, `Synthetic T022 ${name} ${randomUUID()}`, owner, counselorA, team]);
        return lead.id;
      };

      await addLead({ name: 'team counselor-owned', team: teamId, owner: counselorA });
      await addLead({ name: 'team ownerless', team: teamId, owner: null });
      await addLead({ name: 'team different owner', team: teamId, owner: counselorB });
      await addLead({ name: 'unscoped owned', team: null, owner: counselorA });

      await client.query(`INSERT INTO tasks(org_id,title,status,due_at,assignee_id,created_by)
        VALUES
          ($1,$2,'todo',now()+interval '1 day',$3,$3),
          ($1,$4,'doing',now()-interval '1 hour',$3,$3),
          ($1,$5,'done',now()-interval '1 day',$3,$3),
          ($1,$6,'todo',now()-interval '1 hour',$7,$7),
          ($1,$8,'todo',now()-interval '1 hour',$9,$9)`, [
        isolated.orgId,
        `T022 counselor future ${randomUUID()}`, counselorA,
        `T022 counselor overdue ${randomUUID()}`,
        `T022 counselor done ${randomUUID()}`,
        `T022 inactive counselor overdue ${randomUUID()}`, inactiveCounselor,
        `T022 other team overdue ${randomUUID()}`, counselorB,
      ]);

      return captureTeamDisbandmentSnapshot(client, isolated.orgId, teamId);
    });

    assert.equal(result.org_id, isolated.orgId);
    assert.equal(result.team_id, teamId);
    assert.ok(result.captured_at, 'snapshot records its capture time');
    const { counselors, teamTotals, unscopedActiveLeads, teamMetricsExcludeUnscopedLeads } = result.payload;
    assert.deepEqual(counselors.map(({ counselorId }) => counselorId).sort(), [counselorA, inactiveCounselor].sort());
    assert.deepEqual(counselors.find(({ counselorId }) => counselorId === counselorA), {
      counselorId: counselorA, activeLeads: 1, openTasks: 2, overdueTasks: 1,
    });
    assert.deepEqual(counselors.find(({ counselorId }) => counselorId === inactiveCounselor), {
      counselorId: inactiveCounselor, activeLeads: 0, openTasks: 1, overdueTasks: 1,
    });
    assert.deepEqual(teamTotals, { activeLeads: 3, openTasks: 3, overdueTasks: 2 });
    assert.equal(unscopedActiveLeads, 1);
    assert.equal(teamMetricsExcludeUnscopedLeads, true);

    await assert.rejects(
      tx((client) => captureTeamDisbandmentSnapshot(client, isolated.orgId, teamId)),
      (error) => error.status === 409,
      'a second capture must not replace the retained final snapshot',
    );
    const { rows: snapshots } = await pool.query(
      'SELECT team_id FROM team_disbandment_snapshots WHERE org_id=$1 AND team_id=$2',
      [isolated.orgId, teamId],
    );
    assert.equal(snapshots.length, 1);
  } finally {
    try {
      await pool.query('DELETE FROM team_disbandment_snapshots WHERE org_id=$1', [isolated.orgId]);
    } finally {
      await isolated.cleanup();
    }
  }
});

test('T025 service disbands an isolated team atomically with snapshot and all lifecycle effects', async () => {
  const isolated = await staffFixture(pool);
  const teamId = isolated.teams[0];
  const admin = isolated.users.admin;
  const manager = isolated.users.manager;
  const counselor = isolated.users.counselorA;
  const requestCounselor = isolated.users.counselorB;
  const cleanup = async () => {
    try {
      await pool.query('DELETE FROM team_membership_requests WHERE org_id=$1', [isolated.orgId]);
    } finally {
      try {
        await pool.query('DELETE FROM team_disbandment_snapshots WHERE org_id=$1', [isolated.orgId]);
      } finally {
        await isolated.cleanup();
      }
    }
  };

  try {
    const addLead = async (name, leadTeamId, ownerId) => {
      const { rows: [lead] } = await pool.query(`INSERT INTO leads
        (org_id,full_name,status,owner_id,created_by,team_id)
        VALUES ($1,$2,'new',$3,$4,$5)
        RETURNING id,team_id,owner_id,status,version,updated_at`,
      [isolated.orgId, `Synthetic T025 ${name} ${randomUUID()}`, ownerId, counselor.id, leadTeamId]);
      return lead;
    };

    const ownedLead = await addLead('owned team Lead', teamId, counselor.id);
    const ownerlessLead = await addLead('ownerless team Lead', teamId, null);
    const nullTeamLead = await addLead('unscoped Lead', null, counselor.id);
    const { rows: [task] } = await pool.query(`INSERT INTO tasks
      (org_id,title,status,due_at,assignee_id,lead_id,created_by)
      VALUES ($1,$2,'todo',now()+interval '1 day',$3,$4,$3) RETURNING id,status`,
    [isolated.orgId, `Synthetic T025 open task ${randomUUID()}`, counselor.id, ownedLead.id]);
    const { rows: [appointment] } = await pool.query(`INSERT INTO appointments
      (org_id,lead_id,owner_id,title,scheduled_at,ends_at,status,created_by)
      VALUES ($1,$2,$3,$4,now()+interval '3 days',now()+interval '3 days 1 hour','scheduled',$3)
      RETURNING id,status`,
    [isolated.orgId, ownedLead.id, counselor.id, `Synthetic T025 future appointment ${randomUUID()}`]);

    await pool.query('UPDATE users SET is_active=false,team_id=NULL WHERE id=$1', [requestCounselor.id]);
    const { rows: [membershipRequest] } = await pool.query(`INSERT INTO team_membership_requests
      (org_id,user_id,requested_team_id,status)
      VALUES ($1,$2,$3,'pending') RETURNING id,status`,
    [isolated.orgId, requestCounselor.id, teamId]);

    const result = await disbandTeam({ id: admin.id, orgId: isolated.orgId, role: 'admin' }, teamId,
      { ip: '127.0.0.1' });

    assert.equal(result.team.id, teamId);
    assert.equal(result.team.is_active, false);
    assert.equal(result.snapshot.team_id, teamId);
    assert.ok(result.snapshot.captured_at);
    assert.deepEqual(result.snapshot.payload.teamTotals, {
      activeLeads: 2, openTasks: 1, overdueTasks: 0,
    });
    assert.deepEqual(result.snapshot.payload.counselors.map(({ counselorId }) => counselorId).sort(),
      [counselor.id, isolated.users.inactiveCounselor.id].sort());
    assert.deepEqual(result.snapshot.payload.counselors.find(({ counselorId }) => counselorId === counselor.id), {
      counselorId: counselor.id, activeLeads: 1, openTasks: 1, overdueTasks: 0,
    });
    assert.equal(result.snapshot.payload.unscopedActiveLeads, 1);
    assert.equal(result.snapshot.payload.teamMetricsExcludeUnscopedLeads, true);
    const { rows: snapshots } = await pool.query(`SELECT team_id FROM team_disbandment_snapshots
      WHERE org_id=$1 AND team_id=$2`, [isolated.orgId, teamId]);
    assert.equal(snapshots.length, 1);

    const { rows: [savedTeam] } = await pool.query('SELECT is_active FROM teams WHERE org_id=$1 AND id=$2',
      [isolated.orgId, teamId]);
    assert.equal(savedTeam.is_active, false);
    const { rows: [savedManager] } = await pool.query(`SELECT id,role,is_active,team_id
      FROM users WHERE org_id=$1 AND id=$2`, [isolated.orgId, manager.id]);
    assert.deepEqual(savedManager, { id: manager.id, role: 'manager', is_active: true, team_id: teamId });
    const { rows: [savedCounselor] } = await pool.query(`SELECT id,email,role,is_active,team_id
      FROM users WHERE org_id=$1 AND id=$2`, [isolated.orgId, counselor.id]);
    assert.deepEqual(savedCounselor, {
      id: counselor.id, email: counselor.email, role: 'counselor', is_active: false, team_id: null,
    });

    const { rows: savedLeads } = await pool.query(`SELECT id,team_id,owner_id,status,version,updated_at
      FROM leads WHERE org_id=$1 AND id=ANY($2::uuid[]) ORDER BY id`,
    [isolated.orgId, [ownedLead.id, ownerlessLead.id, nullTeamLead.id]]);
    const leadsById = new Map(savedLeads.map((lead) => [lead.id, lead]));
    assert.equal(leadsById.get(ownedLead.id).team_id, null);
    assert.equal(leadsById.get(ownedLead.id).owner_id, counselor.id);
    assert.equal(leadsById.get(ownedLead.id).version, ownedLead.version);
    assert.equal(leadsById.get(ownerlessLead.id).team_id, null);
    assert.equal(leadsById.get(ownerlessLead.id).owner_id, null);
    assert.equal(leadsById.get(ownerlessLead.id).version, ownerlessLead.version);
    assert.deepEqual(leadsById.get(nullTeamLead.id), nullTeamLead,
      'an already-unscoped Lead remains unchanged');

    const { rows: [savedTask] } = await pool.query('SELECT status FROM tasks WHERE org_id=$1 AND id=$2',
      [isolated.orgId, task.id]);
    assert.equal(savedTask.status, 'closed');
    const { rows: [savedAppointment] } = await pool.query('SELECT status FROM appointments WHERE org_id=$1 AND id=$2',
      [isolated.orgId, appointment.id]);
    assert.equal(savedAppointment.status, 'cancelled');
    const { rows: [savedRequest] } = await pool.query(`SELECT status,cancellation_reason,decided_by,decided_at
      FROM team_membership_requests WHERE org_id=$1 AND id=$2`, [isolated.orgId, membershipRequest.id]);
    assert.equal(savedRequest.status, 'cancelled');
    assert.equal(savedRequest.cancellation_reason, 'team_disbanded');
    assert.equal(savedRequest.decided_by, null);
    assert.ok(savedRequest.decided_at);

    const { rows: auditRows } = await pool.query(`SELECT action,entity_type,entity_id,changes
      FROM audit_logs WHERE org_id=$1 AND entity_type='team' AND entity_id=$2`,
    [isolated.orgId, teamId]);
    assert.equal(auditRows.length, 1);
    assert.equal(auditRows[0].action, 'disband');
    assert.equal(auditRows[0].changes.appointmentCancellationReason, 'Team disbanded');
    assert.equal(auditRows[0].changes.appointmentsCancelled, 1);
  } finally {
    await cleanup();
  }
});

test('T025 rolls back all disband effects when the team audit insert fails', async () => {
  const isolated = await staffFixture(pool);
  const teamId = isolated.teams[0];
  const admin = isolated.users.admin;
  const manager = isolated.users.manager;
  const counselor = isolated.users.counselorA;
  const requestCounselor = isolated.users.counselorB;
  const suffix = randomUUID().replaceAll('-', '');
  const functionName = `t025_fail_team_audit_${suffix}`;
  const triggerName = `t025_fail_team_audit_${suffix}`;
  let functionCreated = false;
  let triggerCreated = false;

  const readLifecycleState = async (leadIds, taskId, appointmentId, requestId) => {
    const [team, snapshots, users, leads, tasks, appointments, requests, audits] = await Promise.all([
      pool.query('SELECT id,is_active,updated_at FROM teams WHERE org_id=$1 AND id=$2',
        [isolated.orgId, teamId]),
      pool.query('SELECT team_id,captured_at,payload FROM team_disbandment_snapshots WHERE org_id=$1 AND team_id=$2',
        [isolated.orgId, teamId]),
      pool.query(`SELECT id,role,is_active,team_id,updated_at FROM users
        WHERE org_id=$1 AND id=ANY($2::uuid[]) ORDER BY id`,
      [isolated.orgId, [manager.id, counselor.id, requestCounselor.id]]),
      pool.query(`SELECT id,team_id,owner_id,status,version,updated_at FROM leads
        WHERE org_id=$1 AND id=ANY($2::uuid[]) ORDER BY id`, [isolated.orgId, leadIds]),
      pool.query('SELECT id,status,updated_at FROM tasks WHERE org_id=$1 AND id=$2',
        [isolated.orgId, taskId]),
      pool.query('SELECT id,status,updated_at FROM appointments WHERE org_id=$1 AND id=$2',
        [isolated.orgId, appointmentId]),
      pool.query(`SELECT id,status,cancellation_reason,decided_by,decided_at FROM team_membership_requests
        WHERE org_id=$1 AND id=$2`, [isolated.orgId, requestId]),
      pool.query(`SELECT id,action,entity_type,entity_id,changes,created_at FROM audit_logs
        WHERE org_id=$1 AND entity_type='team' AND entity_id=$2 ORDER BY id`, [isolated.orgId, teamId]),
    ]);
    return {
      team: team.rows,
      snapshots: snapshots.rows,
      users: users.rows,
      leads: leads.rows,
      tasks: tasks.rows,
      appointments: appointments.rows,
      requests: requests.rows,
      audits: audits.rows,
    };
  };

  try {
    const addLead = async (name, leadTeamId, ownerId) => {
      const { rows: [lead] } = await pool.query(`INSERT INTO leads
        (org_id,full_name,status,owner_id,created_by,team_id)
        VALUES ($1,$2,'new',$3,$4,$5) RETURNING id`,
      [isolated.orgId, `Synthetic T025 rollback ${name} ${randomUUID()}`, ownerId, counselor.id, leadTeamId]);
      return lead.id;
    };
    const ownedLeadId = await addLead('owned team Lead', teamId, counselor.id);
    const ownerlessLeadId = await addLead('ownerless team Lead', teamId, null);
    const nullTeamLeadId = await addLead('unscoped Lead', null, counselor.id);
    const leadIds = [ownedLeadId, ownerlessLeadId, nullTeamLeadId];
    const { rows: [task] } = await pool.query(`INSERT INTO tasks
      (org_id,title,status,due_at,assignee_id,lead_id,created_by)
      VALUES ($1,$2,'todo',now()+interval '1 day',$3,$4,$3) RETURNING id`,
    [isolated.orgId, `Synthetic T025 rollback task ${randomUUID()}`, counselor.id, ownedLeadId]);
    const { rows: [appointment] } = await pool.query(`INSERT INTO appointments
      (org_id,lead_id,owner_id,title,scheduled_at,ends_at,status,created_by)
      VALUES ($1,$2,$3,$4,now()+interval '3 days',now()+interval '3 days 1 hour','scheduled',$3)
      RETURNING id`,
    [isolated.orgId, ownedLeadId, counselor.id, `Synthetic T025 rollback appointment ${randomUUID()}`]);

    await pool.query('UPDATE users SET is_active=false,team_id=NULL WHERE id=$1', [requestCounselor.id]);
    const { rows: [membershipRequest] } = await pool.query(`INSERT INTO team_membership_requests
      (org_id,user_id,requested_team_id,status)
      VALUES ($1,$2,$3,'pending') RETURNING id`, [isolated.orgId, requestCounselor.id, teamId]);

    const before = await readLifecycleState(leadIds, task.id, appointment.id, membershipRequest.id);
    await pool.query(`CREATE FUNCTION public.${functionName}() RETURNS trigger LANGUAGE plpgsql AS $trigger_body$
      BEGIN
        IF NEW.org_id='${isolated.orgId}'::uuid AND NEW.entity_type='team'
          AND NEW.entity_id='${teamId}' AND NEW.action='disband' THEN
          RAISE EXCEPTION 'synthetic T025 audit failure' USING ERRCODE='P0001';
        END IF;
        RETURN NEW;
      END;
      $trigger_body$`);
    functionCreated = true;
    await pool.query(`CREATE TRIGGER ${triggerName} BEFORE INSERT ON audit_logs
      FOR EACH ROW EXECUTE FUNCTION public.${functionName}()`);
    triggerCreated = true;

    await assert.rejects(
      disbandTeam({ id: admin.id, orgId: isolated.orgId, role: 'admin' }, teamId),
      (error) => error.code === 'P0001' && /synthetic T025 audit failure/.test(error.message),
      'the injected audit error must escape the service after earlier mutations are attempted',
    );

    const after = await readLifecycleState(leadIds, task.id, appointment.id, membershipRequest.id);
    assert.deepEqual(after, before, 'the failed audit insert must roll the entire team operation back');
  } finally {
    try {
      if (triggerCreated) await pool.query(`DROP TRIGGER IF EXISTS ${triggerName} ON audit_logs`);
    } finally {
      try {
        if (functionCreated) await pool.query(`DROP FUNCTION IF EXISTS public.${functionName}()`);
      } finally {
        try {
          await pool.query('DELETE FROM team_membership_requests WHERE org_id=$1', [isolated.orgId]);
        } finally {
          try {
            await pool.query('DELETE FROM team_disbandment_snapshots WHERE org_id=$1', [isolated.orgId]);
          } finally {
            await isolated.cleanup();
          }
        }
      }
    }
  }
});

test('T025 approval and team disband serialize without conflicting request or membership effects', async () => {
  const isolated = await staffFixture(pool);
  const teamId = isolated.teams[0];
  const admin = isolated.users.admin;
  const manager = isolated.users.manager;
  const counselor = isolated.users.counselorB;
  let managerToken;
  let requestId;
  let blocker;
  let blockerOpen = false;
  let releaseStart;
  let disbandPromise;
  let approvalPromise;
  const startGate = new Promise((resolve) => { releaseStart = resolve; });

  try {
    managerToken = await loginFixture(http, isolated, 'manager');
    await pool.query('UPDATE users SET is_active=false,team_id=NULL WHERE org_id=$1 AND id=$2',
      [isolated.orgId, counselor.id]);
    const { rows: [request] } = await pool.query(`INSERT INTO team_membership_requests
      (org_id,user_id,requested_team_id,status)
      VALUES ($1,$2,$3,'pending') RETURNING id`, [isolated.orgId, counselor.id, teamId]);
    requestId = request.id;

    // Hold the target request row so both real operations queue behind a known barrier.
    blocker = await pool.connect();
    await blocker.query('BEGIN');
    blockerOpen = true;
    const { rows: [blockerBackend] } = await blocker.query('SELECT pg_backend_pid() AS pid');
    const blockerPid = blockerBackend.pid;
    await blocker.query('SELECT id FROM team_membership_requests WHERE id=$1 FOR UPDATE', [requestId]);

    disbandPromise = (async () => {
      await startGate;
      return disbandTeam({ id: admin.id, orgId: isolated.orgId, role: 'admin' }, teamId);
    })();
    approvalPromise = (async () => {
      await startGate;
      return http.request(`/api/auth/team-membership-requests/${requestId}/decision`, {
        method: 'POST', token: managerToken, headers: { Origin: 'http://localhost:5173', 'X-CSRF-Protection': '1' },
        body: { decision: 'approve' },
      });
    })();
    releaseStart();

    // Follow PostgreSQL's blocker graph instead of inferring lock order from any waiting query.
    // One operation must wait on this test-held request row while the other waits on that
    // operation's already-held team lock.
    let orderedContention = false;
    const deadline = Date.now() + 5000;
    while (Date.now() < deadline) {
      const { rows: waiting } = await pool.query(`SELECT pid,query,pg_blocking_pids(pid) AS blockers
        FROM pg_stat_activity
        WHERE datname=current_database() AND wait_event_type='Lock' AND state='active'`);
      const requestWaiter = waiting.find(({ query, blockers }) => {
        const normalized = query.toLowerCase();
        return blockers.includes(blockerPid) && normalized.includes('from team_membership_requests')
          && normalized.includes('for update');
      });
      if (requestWaiter) {
        const requestQuery = requestWaiter.query.toLowerCase();
        const requestWaiterIsDisband = requestQuery.includes("status='pending'")
          && requestQuery.includes('order by id');
        const requestWaiterIsApproval = requestQuery.includes('where id=$1')
          && requestQuery.includes('expires_at');
        const teamWaiter = waiting.find(({ pid, query, blockers }) => {
          const normalized = query.toLowerCase();
          return pid !== requestWaiter.pid && blockers.includes(requestWaiter.pid)
            && normalized.includes('from teams')
            && (normalized.includes('for share') || normalized.includes('for update'));
        });
        if (teamWaiter) {
          const teamQuery = teamWaiter.query.toLowerCase();
          const teamWaiterIsApproval = teamQuery.includes('for share');
          const teamWaiterIsDisband = teamQuery.includes('for update');
          orderedContention = (requestWaiterIsDisband && teamWaiterIsApproval)
            || (requestWaiterIsApproval && teamWaiterIsDisband);
        }
      }
      if (orderedContention) break;
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    assert.ok(orderedContention,
      'exact blocker graph must show one operation waiting on the request and the other on its team lock');

    await blocker.query('ROLLBACK');
    blockerOpen = false;
    blocker.release();
    blocker = null;

    const [disbandResult, approval] = await Promise.all([disbandPromise, approvalPromise]);
    assert.equal(disbandResult.team.id, teamId);
    assert.equal(disbandResult.team.is_active, false);
    assert.ok([200, 409].includes(approval.status), `unexpected approval response: ${approval.status}`);
    if (approval.status === 200) assert.deepEqual(approval.data, { status: 'approved' });

    const [savedTeam, savedManager, savedCounselor, savedRequest, snapshots, audits] = await Promise.all([
      pool.query('SELECT is_active FROM teams WHERE org_id=$1 AND id=$2', [isolated.orgId, teamId]),
      pool.query('SELECT is_active,team_id FROM users WHERE org_id=$1 AND id=$2', [isolated.orgId, manager.id]),
      pool.query('SELECT role,is_active,team_id FROM users WHERE org_id=$1 AND id=$2', [isolated.orgId, counselor.id]),
      pool.query(`SELECT status,cancellation_reason,decided_by,decided_at FROM team_membership_requests
        WHERE org_id=$1 AND id=$2`, [isolated.orgId, requestId]),
      pool.query('SELECT team_id,payload FROM team_disbandment_snapshots WHERE org_id=$1 AND team_id=$2',
        [isolated.orgId, teamId]),
      pool.query(`SELECT action,entity_type,entity_id FROM audit_logs
        WHERE org_id=$1 AND entity_type='team' AND entity_id=$2`, [isolated.orgId, teamId]),
    ]);

    assert.equal(savedTeam.rows[0].is_active, false);
    assert.deepEqual(savedManager.rows[0], { is_active: true, team_id: teamId });
    assert.deepEqual(savedCounselor.rows[0], { role: 'counselor', is_active: false, team_id: null });
    assert.ok(['approved', 'cancelled'].includes(savedRequest.rows[0].status));
    assert.ok(savedRequest.rows[0].decided_at instanceof Date);
    if (savedRequest.rows[0].status === 'cancelled') {
      assert.equal(approval.status, 409, 'a cancelled request must not also be approved');
      assert.equal(savedRequest.rows[0].cancellation_reason, 'team_disbanded');
      assert.equal(savedRequest.rows[0].decided_by, null);
    } else {
      assert.equal(approval.status, 200, 'an approved request must not also be cancelled');
      assert.equal(savedRequest.rows[0].cancellation_reason, null);
      assert.equal(savedRequest.rows[0].decided_by, manager.id);
    }
    assert.equal(savedRequest.rows[0].status === 'pending', false);
    assert.equal(savedRequest.rows[0].status === 'approved' && savedRequest.rows[0].cancellation_reason === 'team_disbanded', false);
    assert.equal(savedRequest.rows[0].status === 'cancelled' && savedRequest.rows[0].decided_by !== null, false);

    assert.ok(snapshots.rows.length <= 1, 'a team may have at most one final snapshot');
    assert.equal(snapshots.rows.length, 1, 'a successful disband must persist exactly one snapshot');
    assert.equal(snapshots.rows[0].team_id, teamId);
    assert.equal(snapshots.rows[0].payload.teamMetricsExcludeUnscopedLeads, true);
    assert.equal(audits.rows.length, 1, 'the disband audit must commit exactly once');
    assert.deepEqual(audits.rows[0], { action: 'disband', entity_type: 'team', entity_id: teamId });
    if (savedRequest.rows[0].status === 'approved') {
      assert.ok(snapshots.rows[0].payload.counselors.some(({ counselorId }) => counselorId === counselor.id),
        'an approval that wins the team lock is reflected in the pre-disband roster');
    } else {
      assert.ok(!snapshots.rows[0].payload.counselors.some(({ counselorId }) => counselorId === counselor.id),
        'a disband that wins the team lock excludes the still-teamless requester from its roster');
    }
  } finally {
    releaseStart();
    if (blocker) {
      try {
        if (blockerOpen) await blocker.query('ROLLBACK');
      } finally {
        blocker.release();
      }
    }
    if (disbandPromise || approvalPromise) {
      await Promise.allSettled([disbandPromise, approvalPromise].filter(Boolean));
    }
    try {
      await pool.query('DELETE FROM team_disbandment_snapshots WHERE org_id=$1', [isolated.orgId]);
    } finally {
      await isolated.cleanup();
    }
  }
});
