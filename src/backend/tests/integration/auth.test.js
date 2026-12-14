import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createHash, randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { env } from '../../src/config/env.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, cookieHeaders } from '../helpers/http.js';

const refreshCookie = (result) => result.headers.get('set-cookie')?.split(';')[0];
const tokenHash = (cookie) => createHash('sha256').update(cookie.slice(cookie.indexOf('=') + 1)).digest('hex');
const post = (http, path, options = {}) => http.request(`/api/auth/${path}`, { method: 'POST', headers: cookieHeaders, ...options });
const login = (http, fixture, role = 'counselorA') => post(http, 'login', { body: { email: fixture.users[role].email, password: fixture.password } });
async function usingStaff(run) {
  const fixture = await staffFixture(pool), http = await requestApp();
  try { await run(fixture, http); }
  finally { await http.close(); await fixture.cleanup(); }
}
async function createCounselorRequest(fixture, teamId, label, status = 'pending') {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const email = `${label.toLowerCase()}-${randomUUID()}@example.test`;
    const counselor = (await client.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role,is_active)
      VALUES ($1,NULL,$2,$3,$4,'counselor',false) RETURNING id,org_id,team_id,email,full_name,role,is_active`,
    [fixture.orgId, email, await bcrypt.hash(fixture.password, 10), `${label} Synthetic Counselor`])).rows[0];
    let request;
    if (status === 'expired') {
      request = (await client.query(`INSERT INTO team_membership_requests
        (org_id,user_id,requested_team_id,status,created_at,expires_at,decided_at)
        VALUES ($1,$2,$3,'expired',now()-interval '8 days',now()-interval '1 day',now()-interval '1 day')
        RETURNING id,status,requested_team_id,created_at,expires_at,decided_at,decided_by`,
      [fixture.orgId, counselor.id, teamId])).rows[0];
    } else if (status === 'elapsed-pending') {
      request = (await client.query(`INSERT INTO team_membership_requests
        (org_id,user_id,requested_team_id,status,created_at,expires_at)
        VALUES ($1,$2,$3,'pending',now()-interval '8 days',now()-interval '1 day')
        RETURNING id,status,requested_team_id,created_at,expires_at,decided_at,decided_by`,
      [fixture.orgId, counselor.id, teamId])).rows[0];
    } else if (status === 'pending') {
      request = (await client.query(`INSERT INTO team_membership_requests(org_id,user_id,requested_team_id,status,expires_at)
        VALUES ($1,$2,$3,'pending',now()+interval '7 days')
        RETURNING id,status,requested_team_id,created_at,expires_at,decided_at,decided_by`,
      [fixture.orgId, counselor.id, teamId])).rows[0];
    } else {
      request = (await client.query(`INSERT INTO team_membership_requests
        (org_id,user_id,requested_team_id,status,decided_at,decided_by)
        VALUES ($1,$2,$3,$4,clock_timestamp(),$5)
        RETURNING id,status,requested_team_id,created_at,expires_at,decided_at,decided_by`,
      [fixture.orgId, counselor.id, teamId, status, status === 'rejected' ? fixture.users.manager.id : null])).rows[0];
    }
    await client.query('COMMIT');
    return { counselor, request };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}
async function cleanupCounselorRequest(record) {
  if (!record?.counselor?.id) return;
  await pool.query('DELETE FROM team_membership_requests WHERE user_id=$1', [record.counselor.id]);
  await pool.query('DELETE FROM users WHERE id=$1', [record.counselor.id]);
}
test.before(async () => { await assertTestDatabase(pool); await runMigrations(pool); });
test.beforeEach(async () => { await assertTestDatabase(pool); await pool.query('DELETE FROM auth_login_limits'); });
test.after(async () => {
  await assertTestDatabase(pool); await pool.query('DELETE FROM auth_login_limits'); await pool.end();
});

test('BE-08 normalized login creates owner-linked session and safe identity/cookie', async () => {
  await usingStaff(async (f, http) => {
    const result = await post(http, 'login', { body: { email: ` ${f.users.counselorA.email.toUpperCase()} `, password: f.password } });
    assert.equal(result.status, 200);
    assert.deepEqual(Object.keys(result.data).sort(), ['accessToken','user']);
    assert.deepEqual(Object.keys(result.data.user).sort(), ['email','fullName','id','orgId','role','teamId']);
    const claims = jwt.verify(result.data.accessToken, env.jwtSecret);
    assert.equal(claims.sub, f.users.counselorA.id); assert.ok(claims.sid);
    const cookie = refreshCookie(result); assert.match(cookie, /^refreshToken=[a-f0-9]{96}$/);
    const setCookie = result.headers.get('set-cookie');
    for (const flag of ['HttpOnly','SameSite=Lax','Path=/api/auth']) assert.ok(setCookie.includes(flag));
    assert.ok(!setCookie.includes('Secure')); assert.equal(result.headers.get('cache-control'), 'no-store');
    const token = (await pool.query('SELECT * FROM refresh_tokens WHERE token_hash=$1', [tokenHash(cookie)])).rows[0];
    assert.equal(token.session_id, claims.sid); assert.equal(token.user_id, claims.sub);
    const me = await http.request('/api/auth/me', { token: result.data.accessToken });
    assert.equal(me.status, 200); assert.deepEqual(me.data, result.data.user);
    assert.ok(!JSON.stringify(result.data).includes(f.password));
  });
});

test('public Manager registration creates one active account and initial team without issuing a session', async () => {
  await usingStaff(async (f, http) => {
    const email = `new.manager-${randomUUID()}@example.test`;
    const teamCountBefore = (await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1', [f.orgId])).rows[0].count;
    const response = await post(http, 'register', { body: {
      fullName: 'New Synthetic Manager', email, password: f.password, role: 'manager',
    } });

    assert.equal(response.status, 201);
    assert.equal(response.headers.get('set-cookie'), null);
    assert.ok(!JSON.stringify(response.data).includes(f.password));

    const { rows: [manager] } = await pool.query('SELECT id,org_id,team_id,email,role,is_active FROM users WHERE lower(btrim(email))=$1', [email]);
    assert.ok(manager);
    assert.equal(manager.org_id, f.orgId);
    assert.equal(manager.email, email);
    assert.equal(manager.role, 'manager');
    assert.equal(manager.is_active, true);
    assert.ok(manager.team_id);
    assert.equal((await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1', [f.orgId])).rows[0].count, teamCountBefore + 1);
    assert.equal((await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1 AND id=$2', [manager.org_id, manager.team_id])).rows[0].count, 1);
    assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1', [manager.id])).rows[0].count, 0);
    assert.equal((await pool.query('SELECT count(*)::int count FROM refresh_tokens WHERE user_id=$1', [manager.id])).rows[0].count, 0);
  });
});

test('public Manager registration rejects an email duplicate after normalization without writes', async () => {
  await usingStaff(async (f, http) => {
    const email = ` ${f.users.counselorA.email.toUpperCase()} `;
    const teamsBefore = (await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1', [f.orgId])).rows[0].count;
    const usersBefore = (await pool.query('SELECT count(*)::int count FROM users WHERE org_id=$1', [f.orgId])).rows[0].count;

    const response = await post(http, 'register', { body: {
      fullName: 'Duplicate Synthetic Manager', email, password: f.password, role: 'manager',
    } });

    assert.equal(response.status, 409);
    assert.equal((await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1', [f.orgId])).rows[0].count, teamsBefore);
    assert.equal((await pool.query('SELECT count(*)::int count FROM users WHERE org_id=$1', [f.orgId])).rows[0].count, usersBefore);
  });
});

test('public registration rejects Administrator role and forged trusted fields without writes', async () => {
  await usingStaff(async (f, http) => {
    const teamsBefore = (await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1', [f.orgId])).rows[0].count;
    const usersBefore = (await pool.query('SELECT count(*)::int count FROM users WHERE org_id=$1', [f.orgId])).rows[0].count;
    const base = { fullName: 'Tampered Synthetic Manager', password: f.password };
    const requests = [
      { ...base, email: `admin.role-${randomUUID()}@example.test`, role: 'admin' },
      { ...base, email: `forged.fields-${randomUUID()}@example.test`, role: 'manager',
        orgId: randomUUID(), team_id: f.teams[1], is_active: true, created_by: f.users.admin.id,
        userId: randomUUID(), password_hash: 'forged-hash' },
    ];

    for (const body of requests) assert.equal((await post(http, 'register', { body })).status, 400);
    assert.equal((await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1', [f.orgId])).rows[0].count, teamsBefore);
    assert.equal((await pool.query('SELECT count(*)::int count FROM users WHERE org_id=$1', [f.orgId])).rows[0].count, usersBefore);
  });
});

test('public team lookup returns only active team IDs and names', async () => {
  await usingStaff(async (f, http) => {
    await pool.query('UPDATE teams SET is_active=false WHERE id=$1', [f.teams[1]]);
    const response = await http.request('/api/auth/registration/teams');
    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.data.data));
    assert.ok(response.data.data.every((team) => Object.keys(team).sort().join(',') === 'id,name'));
    assert.deepEqual(response.data.data.map(({ id, name }) => ({ id, name })).sort((a, b) => a.id.localeCompare(b.id)), [
      { id: f.teams[0], name: 'Synthetic Team A' },
    ].sort((a, b) => a.id.localeCompare(b.id)));
  });
});

test('public Counselor registration creates an inactive teamless account and pending Team ID request', async () => {
  await usingStaff(async (f, http) => {
    const email = `registration-counselor-${randomUUID()}@example.test`;
    const response = await post(http, 'register', { body: {
      fullName: 'Registered Synthetic Counselor', email, password: f.password,
      role: 'counselor', teamId: f.teams[1],
    } });
    try {
      assert.equal(response.status, 202);
      assert.equal(response.headers.get('set-cookie'), null);
      assert.deepEqual(Object.keys(response.data).sort(), ['requestId','status']);
      assert.equal(response.data.status, 'pending');
      assert.ok(!JSON.stringify(response.data).includes(f.password));

      const { rows: [counselor] } = await pool.query(`SELECT id,org_id,team_id,email,full_name,role,is_active
        FROM users WHERE lower(btrim(email))=$1`, [email]);
      assert.ok(counselor);
      assert.equal(counselor.org_id, f.orgId);
      assert.equal(counselor.team_id, null);
      assert.equal(counselor.email, email);
      assert.equal(counselor.full_name, 'Registered Synthetic Counselor');
      assert.equal(counselor.role, 'counselor');
      assert.equal(counselor.is_active, false);

      const { rows: [request] } = await pool.query(`SELECT id,user_id,requested_team_id,status,created_at,expires_at,decided_at,decided_by
        FROM team_membership_requests WHERE user_id=$1`, [counselor.id]);
      assert.ok(request);
      assert.equal(response.data.requestId, request.id);
      assert.equal(request.user_id, counselor.id);
      assert.equal(request.requested_team_id, f.teams[1]);
      assert.equal(request.status, 'pending');
      assert.equal(request.decided_at, null);
      assert.equal(request.decided_by, null);
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1', [counselor.id])).rows[0].count, 0);
      assert.equal((await pool.query('SELECT count(*)::int count FROM refresh_tokens WHERE user_id=$1', [counselor.id])).rows[0].count, 0);
    } finally {
      const { rows } = await pool.query('SELECT id FROM users WHERE lower(btrim(email))=$1', [email]);
      if (rows[0]) await cleanupCounselorRequest({ counselor: rows[0] });
    }
  });
});

test('pending Counselor cannot sign in or access CRM data', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'PendingAccess');
    try {
      const signin = await post(http, 'login', { body: { email: record.counselor.email, password: f.password } });
      assert.equal(signin.status, 401);
      assert.equal((await http.request('/api/leads')).status, 401);
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1', [record.counselor.id])).rows[0].count, 0);
    } finally { await cleanupCounselorRequest(record); }
  });
});

test('same-team Manager can approve or reject pending Counselor requests', async () => {
  await usingStaff(async (f, http) => {
    const approval = await createCounselorRequest(f, f.teams[0], 'Approval');
    const rejection = await createCounselorRequest(f, f.teams[0], 'Rejection');
    try {
      const managerLogin = await login(http, f, 'manager');
      assert.equal(managerLogin.status, 200);

      const approved = await post(http, `team-membership-requests/${approval.request.id}/decision`, {
        token: managerLogin.data.accessToken, body: { decision: 'approve' },
      });
      assert.equal(approved.status, 200);
      assert.deepEqual((await pool.query('SELECT status,decided_by FROM team_membership_requests WHERE id=$1', [approval.request.id])).rows[0], {
        status: 'approved', decided_by: f.users.manager.id,
      });
      assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [approval.counselor.id])).rows[0], {
        team_id: f.teams[0], is_active: true,
      });

      const rejected = await post(http, `team-membership-requests/${rejection.request.id}/decision`, {
        token: managerLogin.data.accessToken, body: { decision: 'reject' },
      });
      assert.equal(rejected.status, 200);
      assert.deepEqual((await pool.query('SELECT status,decided_by FROM team_membership_requests WHERE id=$1', [rejection.request.id])).rows[0], {
        status: 'rejected', decided_by: f.users.manager.id,
      });
      assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [rejection.counselor.id])).rows[0], {
        team_id: null, is_active: false,
      });
    } finally {
      await cleanupCounselorRequest(approval);
      await cleanupCounselorRequest(rejection);
    }
  });
});

test('active Manager sees only the pending request queue for their current team', async () => {
  await usingStaff(async (f, http) => {
    const createPendingRequest = async (teamId, label) => {
      const email = `${label.toLowerCase()}-${randomUUID()}@example.test`;
      const counselor = (await pool.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role,is_active)
        VALUES ($1,NULL,$2,$3,$4,'counselor',false) RETURNING id,email,full_name`,
      [f.orgId, email, await bcrypt.hash(f.password, 10), `${label} Synthetic Counselor`])).rows[0];
      const request = (await pool.query(`INSERT INTO team_membership_requests(org_id,user_id,requested_team_id,status,expires_at)
        VALUES ($1,$2,$3,'pending',now()+interval '7 days') RETURNING id,created_at,expires_at,status`,
      [f.orgId, counselor.id, teamId])).rows[0];
      return { counselor, request };
    };

    const own = await createPendingRequest(f.teams[0], 'OwnTeam');
    const other = await createPendingRequest(f.teams[1], 'OtherTeam');
    try {
      const managerLogin = await login(http, f, 'manager');
      assert.equal(managerLogin.status, 200);
      const response = await http.request('/api/auth/team-membership-requests', { token: managerLogin.data.accessToken });

      assert.equal(response.status, 200);
      assert.deepEqual(Object.keys(response.data), ['data']);
      assert.equal(response.data.data.length, 1);
      assert.deepEqual(Object.keys(response.data.data[0]).sort(), ['createdAt','email','expiresAt','fullName','requestId','status']);
      assert.deepEqual(response.data.data[0], {
        requestId: own.request.id,
        fullName: own.counselor.full_name,
        email: own.counselor.email,
        createdAt: own.request.created_at.toISOString(),
        expiresAt: own.request.expires_at.toISOString(),
        status: 'pending',
      });

      const serialized = JSON.stringify(response.data);
      for (const value of [other.request.id, other.counselor.id, other.counselor.email, other.counselor.full_name]) {
        assert.ok(!serialized.includes(value));
      }
    } finally {
      await pool.query('DELETE FROM team_membership_requests WHERE id = ANY($1::uuid[])', [[own.request.id, other.request.id]]);
      await pool.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [[own.counselor.id, other.counselor.id]]);
    }
  });
});

test('Manager decision endpoint does not disclose or change a request from another team', async () => {
  await usingStaff(async (f, http) => {
    const counselor = (await pool.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role,is_active)
      VALUES ($1,NULL,$2,$3,'Pending Synthetic Counselor','counselor',false) RETURNING id,email,team_id,is_active`,
    [f.orgId, `pending-${randomUUID()}@example.test`, await bcrypt.hash(f.password, 10)])).rows[0];
    const request = (await pool.query(`INSERT INTO team_membership_requests(org_id,user_id,requested_team_id,status,expires_at)
      VALUES ($1,$2,$3,'pending',now()+interval '7 days') RETURNING id,status`,
    [f.orgId, counselor.id, f.teams[0]])).rows[0];
    try {
      const outsideManager = (await pool.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role)
        VALUES ($1,$2,$3,$4,'Outside Synthetic Manager','manager') RETURNING id,email`,
      [f.orgId, f.teams[1], `outside-manager-${randomUUID()}@example.test`, await bcrypt.hash(f.password, 10)])).rows[0];
      const managerLogin = await login(http, { ...f, users: { ...f.users, outsideManager } }, 'outsideManager');
      assert.equal(managerLogin.status, 200);
      for (const decision of ['approve', 'reject']) {
        const response = await post(http, `team-membership-requests/${request.id}/decision`, {
          token: managerLogin.data.accessToken, body: { decision },
        });
        assert.equal(response.status, 404);
        for (const undisclosed of [request.id, counselor.id, counselor.email, 'Pending Synthetic Counselor']) {
          assert.ok(!JSON.stringify(response.data).includes(undisclosed));
        }
        assert.deepEqual((await pool.query('SELECT status FROM team_membership_requests WHERE id=$1', [request.id])).rows[0], { status: 'pending' });
        assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [counselor.id])).rows[0], { team_id: null, is_active: false });
      }
    } finally {
      await pool.query('DELETE FROM team_membership_requests WHERE id=$1', [request.id]);
    }
  });
});

test('Counselor can withdraw a pending request only with matching credentials', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'Withdraw');
    try {
      const body = { email: record.counselor.email, password: f.password, requestId: record.request.id };
      const deniedWithdrawal = await post(http, 'registration/counselor-requests/withdraw', {
        body: { ...body, password: 'incorrect-synthetic-password' },
      });
      assert.equal(deniedWithdrawal.status, 401);
      assert.deepEqual((await pool.query('SELECT status,decided_at,decided_by FROM team_membership_requests WHERE id=$1', [record.request.id])).rows[0], {
        status: 'pending', decided_at: null, decided_by: null,
      });

      const withdrawn = await post(http, 'registration/counselor-requests/withdraw', { body });
      assert.equal(withdrawn.status, 204);
      assert.equal(withdrawn.headers.get('set-cookie'), null);
      const { rows: [withdrawnRequest] } = await pool.query(
        'SELECT status,decided_at,decided_by FROM team_membership_requests WHERE id=$1', [record.request.id]);
      assert.equal(withdrawnRequest.status, 'withdrawn');
      assert.ok(withdrawnRequest.decided_at instanceof Date);
      assert.equal(withdrawnRequest.decided_by, null);
      assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [record.counselor.id])).rows[0], {
        team_id: null, is_active: false,
      });
    } finally { await cleanupCounselorRequest(record); }
  });
});

test('expired pending request is marked expired and cannot be approved', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'ExpiredRequest', 'elapsed-pending');
    try {
      const managerLogin = await login(http, f, 'manager');
      assert.equal(managerLogin.status, 200);
      const response = await post(http, `team-membership-requests/${record.request.id}/decision`, {
        token: managerLogin.data.accessToken, body: { decision: 'approve' },
      });
      assert.equal(response.status, 404);
      assert.deepEqual((await pool.query('SELECT status,decided_by FROM team_membership_requests WHERE id=$1', [record.request.id])).rows[0], {
        status: 'expired', decided_by: null,
      });
      assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [record.counselor.id])).rows[0], {
        team_id: null, is_active: false,
      });
    } finally { await cleanupCounselorRequest(record); }
  });
});

test('Counselor reapplication reuses the same inactive account after each unsuccessful outcome', async () => {
  await usingStaff(async (f, http) => {
    const records = [];
    try {
      for (const terminalStatus of ['rejected', 'withdrawn', 'expired']) {
        const record = await createCounselorRequest(f, f.teams[0], `Reapply-${terminalStatus}`, terminalStatus);
        records.push(record);
        const response = await post(http, 'registration/counselor-requests/reapply', { body: {
          email: record.counselor.email, password: f.password, teamId: f.teams[1],
        } });
        assert.equal(response.status, 202, `should reapply after ${terminalStatus}`);
        assert.equal(response.headers.get('set-cookie'), null);
        assert.deepEqual(Object.keys(response.data).sort(), ['requestId','status']);
        assert.equal(response.data.status, 'pending');

        const { rows: [current] } = await pool.query('SELECT id,team_id,is_active FROM users WHERE id=$1', [record.counselor.id]);
        assert.equal(current.id, record.counselor.id);
        assert.equal(current.team_id, null);
        assert.equal(current.is_active, false);
        assert.equal((await pool.query('SELECT count(*)::int count FROM users WHERE lower(btrim(email))=$1', [record.counselor.email])).rows[0].count, 1);
        const { rows: [pendingRequest] } = await pool.query(`SELECT id,status FROM team_membership_requests
          WHERE user_id=$1 AND status='pending'`, [record.counselor.id]);
        assert.ok(pendingRequest);
        assert.equal(response.data.requestId, pendingRequest.id);
        assert.equal((await pool.query('SELECT count(*)::int count FROM team_membership_requests WHERE user_id=$1', [record.counselor.id])).rows[0].count, 2);
        assert.equal((await pool.query('SELECT status FROM team_membership_requests WHERE id=$1', [record.request.id])).rows[0].status, terminalStatus);
      }
    } finally {
      for (const record of records) await cleanupCounselorRequest(record);
    }
  });
});

test('F02 cancellation collaborator transaction preserves history and permits reapplication until same-team approval (not end-to-end disbandment)', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'DisbandCancellation', 'rejected');
    let managerB;
    try {
      const pending = (await pool.query(`INSERT INTO team_membership_requests
        (org_id,user_id,requested_team_id,status,expires_at)
        VALUES ($1,$2,$3,'pending',clock_timestamp()+interval '7 days') RETURNING id`,
      [f.orgId, record.counselor.id, f.teams[0]])).rows[0];
      const historyBefore = (await pool.query(`SELECT id,org_id,user_id,requested_team_id,status,created_at,expires_at,
        decided_at,decided_by,cancellation_reason FROM team_membership_requests WHERE user_id=$1 ORDER BY created_at,id`,
      [record.counselor.id])).rows;

      // This isolates the T017 collaborator inside the transaction boundary; it does not exercise
      // Feature 004's not-yet-implemented end-to-end disbandment orchestration.
      const { cancelPendingRequestsForDisband } = await import('../../src/modules/auth/auth.service.js');
      assert.equal(typeof cancelPendingRequestsForDisband, 'function');
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query('SELECT id FROM teams WHERE org_id=$1 AND id=$2 FOR UPDATE', [f.orgId, f.teams[0]]);
        await cancelPendingRequestsForDisband(client, f.orgId, f.teams[0]);
        await client.query(`UPDATE users SET is_active=false,team_id=NULL,updated_at=clock_timestamp()
          WHERE org_id=$1 AND team_id=$2 AND role='counselor'`, [f.orgId, f.teams[0]]);
        await client.query('UPDATE teams SET is_active=false WHERE org_id=$1 AND id=$2', [f.orgId, f.teams[0]]);
        await client.query('ROLLBACK');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally { client.release(); }

      assert.equal((await pool.query('SELECT is_active FROM teams WHERE org_id=$1 AND id=$2',
        [f.orgId, f.teams[0]])).rows[0].is_active, true,
      'the simulated F02 team change must roll back with cancellation');
      assert.deepEqual((await pool.query(`SELECT status,cancellation_reason,decided_at,decided_by
        FROM team_membership_requests WHERE id=$1`, [pending.id])).rows[0], {
        status: 'pending', cancellation_reason: null, decided_at: null, decided_by: null,
      }, 'rollback must not leave a partially canceled request');

      const commitClient = await pool.connect();
      try {
        await commitClient.query('BEGIN');
        await commitClient.query('SELECT id FROM teams WHERE org_id=$1 AND id=$2 FOR UPDATE', [f.orgId, f.teams[0]]);
        await cancelPendingRequestsForDisband(commitClient, f.orgId, f.teams[0]);
        await commitClient.query(`UPDATE users SET is_active=false,team_id=NULL,updated_at=clock_timestamp()
          WHERE org_id=$1 AND team_id=$2 AND role='counselor'`, [f.orgId, f.teams[0]]);
        await commitClient.query('UPDATE teams SET is_active=false WHERE org_id=$1 AND id=$2', [f.orgId, f.teams[0]]);
        await commitClient.query('COMMIT');
      } catch (error) {
        await commitClient.query('ROLLBACK');
        throw error;
      } finally { commitClient.release(); }

      const cancelled = (await pool.query(`SELECT status,cancellation_reason,decided_at,decided_by
        FROM team_membership_requests WHERE id=$1`, [pending.id])).rows[0];
      assert.deepEqual(cancelled, {
        status: 'cancelled', cancellation_reason: 'team_disbanded', decided_by: null,
        decided_at: cancelled.decided_at,
      });
      assert.ok(cancelled.decided_at instanceof Date);
      const historyAfterCancellation = (await pool.query(`SELECT id,org_id,user_id,requested_team_id,status,created_at,expires_at,
        decided_at,decided_by,cancellation_reason FROM team_membership_requests WHERE user_id=$1 ORDER BY created_at,id`,
      [record.counselor.id])).rows;
      assert.equal(historyAfterCancellation.length, historyBefore.length);
      assert.deepEqual(historyAfterCancellation.find(({ id }) => id === record.request.id),
        historyBefore.find(({ id }) => id === record.request.id),
        'the pre-existing terminal request must remain unchanged');
      assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [record.counselor.id])).rows[0], {
        team_id: null, is_active: false,
      });

      const reapply = await post(http, 'registration/counselor-requests/reapply', { body: {
        email: record.counselor.email, password: f.password, teamId: f.teams[1],
      } });
      assert.equal(reapply.status, 202);
      assert.equal(reapply.headers.get('set-cookie'), null);
      assert.deepEqual(reapply.data.status, 'pending');
      const newRequest = (await pool.query(`SELECT id,requested_team_id,status FROM team_membership_requests
        WHERE user_id=$1 AND status='pending'`, [record.counselor.id])).rows[0];
      assert.ok(newRequest);
      assert.equal(newRequest.id, reapply.data.requestId);
      assert.equal(newRequest.requested_team_id, f.teams[1]);
      assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [record.counselor.id])).rows[0], {
        team_id: null, is_active: false,
      }, 'the Counselor must remain inactive and teamless while the new request is pending');
      assert.equal((await pool.query('SELECT count(*)::int count FROM users WHERE lower(btrim(email))=$1',
        [record.counselor.email])).rows[0].count, 1, 'reapplication must retain the existing account');
      assert.equal((await post(http, 'login', { body: {
        email: record.counselor.email, password: f.password,
      } })).status, 401, 'the Counselor must not be able to sign in before approval');
      assert.equal((await http.request('/api/leads')).status, 401,
        'the Counselor must not gain CRM access before approval');

      const managerHash = await bcrypt.hash(f.password, 10);
      managerB = (await pool.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role,is_active)
        VALUES ($1,$2,$3,$4,'Synthetic Manager B','manager',true) RETURNING id,email,role`,
      [f.orgId, f.teams[1], `manager-b-${randomUUID()}@example.test`, managerHash])).rows[0];
      const teamBFixture = { ...f, users: { ...f.users, managerB } };
      const managerALogin = await login(http, f, 'manager');
      assert.equal(managerALogin.status, 200);
      const wrongTeamApproval = await post(http, `team-membership-requests/${newRequest.id}/decision`, {
        token: managerALogin.data.accessToken, body: { decision: 'approve' },
      });
      assert.equal(wrongTeamApproval.status, 404, 'only a Manager of the requested team may approve');
      const managerLogin = await login(http, teamBFixture, 'managerB');
      assert.equal(managerLogin.status, 200);
      const approval = await post(http, `team-membership-requests/${newRequest.id}/decision`, {
        token: managerLogin.data.accessToken, body: { decision: 'approve' },
      });
      assert.equal(approval.status, 200);
      assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [record.counselor.id])).rows[0], {
        team_id: f.teams[1], is_active: true,
      });
      assert.deepEqual((await pool.query('SELECT status,decided_by FROM team_membership_requests WHERE id=$1',
        [newRequest.id])).rows[0], { status: 'approved', decided_by: managerB.id });
      assert.equal((await pool.query('SELECT count(*)::int count FROM team_membership_requests WHERE user_id=$1',
        [record.counselor.id])).rows[0].count, historyBefore.length + 1,
      'cancellation and prior request history must remain after approval');
    } finally {
      await cleanupCounselorRequest(record);
      if (managerB) await pool.query('DELETE FROM users WHERE id=$1', [managerB.id]);
    }
  });
});

test('snapshot membership alone authorizes a former Counselor to reapply; unproven history and a disbanded destination do not', async () => {
  await usingStaff(async (f, http) => {
    const teamId = randomUUID();
    const teamName = `Disbanded Synthetic Team ${randomUUID()}`;
    let formerCounselor;
    let unmappedCounselor;
    let managerB;
    try {
      const team = (await pool.query(`INSERT INTO teams(id,org_id,name)
        VALUES ($1,$2,$3) RETURNING id`, [teamId, f.orgId, teamName])).rows[0];
      formerCounselor = (await pool.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role,is_active)
        VALUES ($1,$2,$3,$4,'Former Synthetic Counselor','counselor',true) RETURNING id,email,team_id,is_active`,
      [f.orgId, team.id, `former-${randomUUID()}@example.test`, await bcrypt.hash(f.password, 10)])).rows[0];
      unmappedCounselor = (await pool.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role,is_active)
        VALUES ($1,NULL,$2,$3,'Unmapped Synthetic Counselor','counselor',false) RETURNING id,email,team_id,is_active`,
      [f.orgId, `unmapped-${randomUUID()}@example.test`, await bcrypt.hash(f.password, 10)])).rows[0];

      // A Lead's current owner/creator fields are intentionally present without a retained F02 roster row.
      await pool.query(`INSERT INTO leads(org_id,full_name,owner_id,created_by)
        VALUES ($1,'Synthetic Lead Without Team Evidence',$2,$2)`, [f.orgId, unmappedCounselor.id]);
      await pool.query(`INSERT INTO team_disbandment_snapshots(org_id,team_id,captured_at,payload)
        VALUES ($1,$2,clock_timestamp(),$3::jsonb)`, [f.orgId, team.id, JSON.stringify({
        counselors: [{ counselorId: formerCounselor.id, activeLeads: 0, openTasks: 0, overdueTasks: 0 }],
        teamTotals: { activeLeads: 0, openTasks: 0, overdueTasks: 0 },
      })]);
      await pool.query('UPDATE users SET is_active=false,team_id=NULL,updated_at=clock_timestamp() WHERE id=$1', [formerCounselor.id]);
      await pool.query('UPDATE teams SET is_active=false WHERE org_id=$1 AND id=$2', [f.orgId, team.id]);

      const unproven = await post(http, 'registration/counselor-requests/reapply', { body: {
        email: unmappedCounselor.email, password: f.password, teamId: f.teams[1],
      } });
      assert.equal(unproven.status, 409,
        'teamless state and current Lead owner/creator values must not establish former team membership');
      assert.equal((await pool.query('SELECT count(*)::int count FROM team_membership_requests WHERE user_id=$1',
        [unmappedCounselor.id])).rows[0].count, 0);

      const disbandedDestination = await post(http, 'registration/counselor-requests/reapply', { body: {
        email: formerCounselor.email, password: f.password, teamId: team.id,
      } });
      assert.equal(disbandedDestination.status, 400, 'a disbanded team cannot receive a new request');
      assert.equal((await pool.query('SELECT count(*)::int count FROM team_membership_requests WHERE user_id=$1',
        [formerCounselor.id])).rows[0].count, 0);

      const reapply = await post(http, 'registration/counselor-requests/reapply', { body: {
        email: formerCounselor.email, password: f.password, teamId: f.teams[1],
      } });
      assert.equal(reapply.status, 202);
      assert.equal(reapply.headers.get('set-cookie'), null);
      const pending = (await pool.query(`SELECT id,status,requested_team_id FROM team_membership_requests
        WHERE user_id=$1 AND status='pending'`, [formerCounselor.id])).rows[0];
      assert.ok(pending);
      assert.equal(pending.id, reapply.data.requestId);
      assert.equal(pending.requested_team_id, f.teams[1]);
      assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [formerCounselor.id])).rows[0], {
        team_id: null, is_active: false,
      });
      assert.equal((await post(http, 'login', { body: {
        email: formerCounselor.email, password: f.password,
      } })).status, 401, 'snapshot-proven reapplication does not activate or sign in the Counselor');

      managerB = (await pool.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role,is_active)
        VALUES ($1,$2,$3,$4,'Synthetic Manager B','manager',true) RETURNING id,email,role`,
      [f.orgId, f.teams[1], `manager-b-${randomUUID()}@example.test`, await bcrypt.hash(f.password, 10)])).rows[0];
      const managerAAuth = await login(http, f, 'manager');
      const outsideManagerDecision = await post(http, `team-membership-requests/${pending.id}/decision`, {
        token: managerAAuth.data.accessToken, body: { decision: 'approve' },
      });
      assert.equal(outsideManagerDecision.status, 404);
      assert.equal((await pool.query('SELECT status FROM team_membership_requests WHERE id=$1', [pending.id])).rows[0].status, 'pending');

      const managerBAuth = await login(http, { ...f, users: { ...f.users, managerB } }, 'managerB');
      const approved = await post(http, `team-membership-requests/${pending.id}/decision`, {
        token: managerBAuth.data.accessToken, body: { decision: 'approve' },
      });
      assert.equal(approved.status, 200);
      assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [formerCounselor.id])).rows[0], {
        team_id: f.teams[1], is_active: true,
      });
      assert.deepEqual((await pool.query('SELECT status,decided_by FROM team_membership_requests WHERE id=$1',
        [pending.id])).rows[0], { status: 'approved', decided_by: managerB.id });
    } finally {
      if (formerCounselor) {
        await pool.query('DELETE FROM team_membership_requests WHERE user_id=$1', [formerCounselor.id]);
        await pool.query('DELETE FROM users WHERE id=$1', [formerCounselor.id]);
      }
      if (unmappedCounselor) {
        await pool.query('DELETE FROM leads WHERE created_by=$1 OR owner_id=$1', [unmappedCounselor.id]);
        await pool.query('DELETE FROM team_membership_requests WHERE user_id=$1', [unmappedCounselor.id]);
        await pool.query('DELETE FROM users WHERE id=$1', [unmappedCounselor.id]);
      }
      await pool.query('DELETE FROM team_disbandment_snapshots WHERE team_id=$1', [teamId]);
      await pool.query('DELETE FROM teams WHERE id=$1', [teamId]);
      if (managerB) await pool.query('DELETE FROM users WHERE id=$1', [managerB.id]);
    }
  });
});

test('F02 collaborator transaction racing approval leaves one terminal request outcome (not end-to-end disbandment)', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'ApprovalDisbandRace');
    const managerLogin = await login(http, f, 'manager');
    assert.equal(managerLogin.status, 200);
    const { cancelPendingRequestsForDisband } = await import('../../src/modules/auth/auth.service.js');
    let signalTeamLocked;
    let releaseDisband;
    const teamLocked = new Promise((resolve) => { signalTeamLocked = resolve; });
    const holdDisband = new Promise((resolve) => { releaseDisband = resolve; });
    const client = await pool.connect();
    const disbandTransaction = (async () => {
      try {
        await client.query('BEGIN');
        await client.query('SELECT id FROM teams WHERE org_id=$1 AND id=$2 FOR UPDATE', [f.orgId, f.teams[0]]);
        signalTeamLocked();
        await holdDisband;
        await cancelPendingRequestsForDisband(client, f.orgId, f.teams[0]);
        await client.query(`UPDATE users SET is_active=false,team_id=NULL,updated_at=clock_timestamp()
          WHERE org_id=$1 AND team_id=$2 AND role='counselor'`, [f.orgId, f.teams[0]]);
        await client.query('UPDATE teams SET is_active=false WHERE org_id=$1 AND id=$2', [f.orgId, f.teams[0]]);
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally { client.release(); }
    })();

    try {
      await teamLocked;
      const approvalPromise = post(http, `team-membership-requests/${record.request.id}/decision`, {
        token: managerLogin.data.accessToken, body: { decision: 'approve' },
      });
      let approvalWaitedOnTeam = false;
      const deadline = Date.now() + 3000;
      while (Date.now() < deadline) {
        const { rows: [waiting] } = await pool.query(`SELECT count(*)::int AS count FROM pg_stat_activity
          WHERE datname=current_database() AND wait_event_type='Lock' AND state='active'
            AND query ILIKE '%FROM teams%' AND query ILIKE '%FOR SHARE%'`);
        if (waiting.count > 0) { approvalWaitedOnTeam = true; break; }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      releaseDisband();
      await disbandTransaction;
      const approval = await approvalPromise;
      assert.ok(approvalWaitedOnTeam, 'approval must contend on the team lock held by disbandment');
      assert.ok([200, 409].includes(approval.status));

      const finalRequest = (await pool.query(`SELECT status,decided_at,decided_by,cancellation_reason
        FROM team_membership_requests WHERE id=$1`, [record.request.id])).rows[0];
      assert.ok(['approved', 'cancelled'].includes(finalRequest.status));
      assert.ok(finalRequest.decided_at instanceof Date);
      assert.equal((await pool.query(`SELECT count(*)::int count FROM team_membership_requests
        WHERE user_id=$1 AND status='pending'`, [record.counselor.id])).rows[0].count, 0,
      'approval/disbandment must not leave a pending request after the race');
      if (finalRequest.status === 'cancelled') {
        assert.equal(finalRequest.cancellation_reason, 'team_disbanded');
        assert.equal(finalRequest.decided_by, null);
      } else {
        assert.equal(finalRequest.decided_by, f.users.manager.id);
        assert.equal(finalRequest.cancellation_reason, null);
      }
      assert.deepEqual((await pool.query('SELECT team_id,is_active FROM users WHERE id=$1', [record.counselor.id])).rows[0], {
        team_id: null, is_active: false,
      });
    } finally {
      releaseDisband();
      await disbandTransaction;
      await cleanupCounselorRequest(record);
    }
  });
});

test('T022 status lookup returns only the latest request for the credential owner', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'StatusLatest', 'rejected');
    try {
      await pool.query(`UPDATE team_membership_requests SET created_at=clock_timestamp()-interval '2 days'
        WHERE id=$1`, [record.request.id]);
      await pool.query(`INSERT INTO team_membership_requests(org_id,user_id,requested_team_id,status,expires_at)
        VALUES ($1,$2,$3,'pending',clock_timestamp()+interval '7 days')`, [f.orgId, record.counselor.id, f.teams[1]]);
      const historyBefore = (await pool.query(`SELECT id,requested_team_id,status,created_at,expires_at,decided_at,decided_by,cancellation_reason
        FROM team_membership_requests WHERE user_id=$1 ORDER BY created_at DESC,id DESC`, [record.counselor.id])).rows;
      assert.equal(historyBefore.length, 2);
      assert.equal(historyBefore[0].status, 'pending');

      // The route is added in T023; this regression coverage is intentionally not run yet.
      const response = await post(http, 'registration/counselor-requests/status', { body: {
        email: record.counselor.email, password: f.password,
      } });
      assert.equal(response.status, 200);
      assert.deepEqual(response.data, { status: 'pending' });
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.equal(response.headers.get('set-cookie'), null);
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1',
        [record.counselor.id])).rows[0].count, 0);
      assert.equal((await pool.query('SELECT count(*)::int count FROM refresh_tokens WHERE user_id=$1',
        [record.counselor.id])).rows[0].count, 0);
      assert.deepEqual((await pool.query(`SELECT id,requested_team_id,status,created_at,expires_at,decided_at,decided_by,cancellation_reason
        FROM team_membership_requests WHERE user_id=$1 ORDER BY created_at DESC,id DESC`, [record.counselor.id])).rows,
      historyBefore, 'status lookup must not change request history');
    } finally { await cleanupCounselorRequest(record); }
  });
});

test('T022 status lookup returns only cancellation reason for a cancelled latest request', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'StatusCancelled', 'rejected');
    try {
      await pool.query(`UPDATE team_membership_requests SET created_at=clock_timestamp()-interval '2 days'
        WHERE id=$1`, [record.request.id]);
      const cancelled = (await pool.query(`INSERT INTO team_membership_requests
        (org_id,user_id,requested_team_id,status,expires_at)
        VALUES ($1,$2,$3,'pending',clock_timestamp()+interval '7 days') RETURNING id`,
      [f.orgId, record.counselor.id, f.teams[0]])).rows[0];
      await pool.query(`UPDATE team_membership_requests
        SET status='cancelled',cancellation_reason='team_disbanded',decided_at=clock_timestamp(),decided_by=NULL
        WHERE id=$1`, [cancelled.id]);
      const historyBefore = (await pool.query(`SELECT id,org_id,user_id,requested_team_id,status,created_at,expires_at,
        decided_at,decided_by,cancellation_reason FROM team_membership_requests WHERE user_id=$1 ORDER BY created_at DESC,id DESC`,
      [record.counselor.id])).rows;
      assert.equal(historyBefore[0].id, cancelled.id);

      const response = await post(http, 'registration/counselor-requests/status', { body: {
        email: record.counselor.email, password: f.password,
      } });
      assert.equal(response.status, 200);
      assert.deepEqual(response.data, { status: 'cancelled', cancellationReason: 'team_disbanded' });
      assert.deepEqual(Object.keys(response.data).sort(), ['cancellationReason','status']);
      assert.equal(JSON.stringify(response.data).includes(record.counselor.email), false);
      assert.equal(JSON.stringify(response.data).includes(record.counselor.full_name), false);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.equal(response.headers.get('set-cookie'), null);
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1',
        [record.counselor.id])).rows[0].count, 0);
      assert.deepEqual((await pool.query(`SELECT id,org_id,user_id,requested_team_id,status,created_at,expires_at,
        decided_at,decided_by,cancellation_reason FROM team_membership_requests WHERE user_id=$1 ORDER BY created_at DESC,id DESC`,
      [record.counselor.id])).rows, historyBefore, 'status lookup must preserve all request history');
    } finally { await cleanupCounselorRequest(record); }
  });
});

test('T022 status lookup reports an elapsed pending request as expired without database changes', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'StatusElapsed', 'elapsed-pending');
    try {
      const requestBefore = (await pool.query(`SELECT id,status,cancellation_reason,created_at,expires_at,decided_at,decided_by
        FROM team_membership_requests WHERE id=$1`, [record.request.id])).rows[0];
      const accountBefore = (await pool.query('SELECT id,team_id,is_active,updated_at FROM users WHERE id=$1',
        [record.counselor.id])).rows[0];
      const response = await post(http, 'registration/counselor-requests/status', { body: {
        email: record.counselor.email, password: f.password,
      } });

      assert.equal(response.status, 200);
      assert.deepEqual(response.data, { status: 'expired' });
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.equal(response.headers.get('set-cookie'), null);
      assert.deepEqual((await pool.query(`SELECT id,status,cancellation_reason,created_at,expires_at,decided_at,decided_by
        FROM team_membership_requests WHERE id=$1`, [record.request.id])).rows[0], requestBefore);
      assert.deepEqual((await pool.query('SELECT id,team_id,is_active,updated_at FROM users WHERE id=$1',
        [record.counselor.id])).rows[0], accountBefore);
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1',
        [record.counselor.id])).rows[0].count, 0);
      assert.equal((await pool.query('SELECT count(*)::int count FROM refresh_tokens WHERE user_id=$1',
        [record.counselor.id])).rows[0].count, 0);
    } finally { await cleanupCounselorRequest(record); }
  });
});

test('T022 status lookup does not distinguish invalid credentials, missing accounts, or non-Counselors', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'StatusAuth', 'rejected');
    try {
      const responses = await Promise.all([
        post(http, 'registration/counselor-requests/status', { body: {
          email: record.counselor.email, password: 'wrong-synthetic-password',
        } }),
        post(http, 'registration/counselor-requests/status', { body: {
          email: `missing-${randomUUID()}@example.test`, password: f.password,
        } }),
        post(http, 'registration/counselor-requests/status', { body: {
          email: f.users.manager.email, password: f.password,
        } }),
      ]);
      assert.deepEqual(responses.map(({ status }) => status), [401,401,401]);
      assert.deepEqual(responses[1].data, responses[0].data);
      assert.deepEqual(responses[2].data, responses[0].data);
      for (const response of responses) {
        assert.equal(response.headers.get('set-cookie'), null);
        assert.equal(response.headers.get('cache-control'), 'no-store');
      }
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1',
        [record.counselor.id])).rows[0].count, 0);
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1',
        [f.users.manager.id])).rows[0].count, 0);
    } finally { await cleanupCounselorRequest(record); }
  });
});

test('T022 status lookup enforces Origin/CSRF and the public-auth rate limit', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'StatusGuards');
    try {
      const body = { email: record.counselor.email, password: f.password };
      for (const headers of [{}, { Origin: cookieHeaders.Origin },
        { ...cookieHeaders, Origin: 'https://untrusted.example.test' },
        { ...cookieHeaders, 'X-CSRF-Protection': '0' }]) {
        const blocked = await post(http, 'registration/counselor-requests/status', { headers, body });
        assert.equal(blocked.status, 403);
        assert.equal(blocked.headers.get('set-cookie'), null);
      }

      for (let attempt = 0; attempt < 10; attempt++) {
        const allowed = await post(http, 'registration/counselor-requests/status', { body });
        assert.equal(allowed.status, 200);
        assert.equal(allowed.headers.get('set-cookie'), null);
      }
      const limited = await post(http, 'registration/counselor-requests/status', { body });
      assert.equal(limited.status, 429);
      assert.equal(limited.data.code, 'RATE_LIMITED');
      assert.ok(Number(limited.headers.get('retry-after')) > 0);
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1',
        [record.counselor.id])).rows[0].count, 0);
    } finally { await cleanupCounselorRequest(record); }
  });
});

test('concurrent reapplications leave at most one pending request for the existing account', async () => {
  await usingStaff(async (f, http) => {
    const record = await createCounselorRequest(f, f.teams[0], 'ConcurrentReapply', 'rejected');
    try {
      const body = { email: record.counselor.email, password: f.password, teamId: f.teams[1] };
      const responses = await Promise.all([
        post(http, 'registration/counselor-requests/reapply', { body }),
        post(http, 'registration/counselor-requests/reapply', { body }),
      ]);
      assert.deepEqual(responses.map(({ status }) => status).sort(), [202, 409]);
      assert.equal((await pool.query('SELECT count(*)::int count FROM users WHERE lower(btrim(email))=$1', [record.counselor.email])).rows[0].count, 1);
      assert.equal((await pool.query("SELECT count(*)::int count FROM team_membership_requests WHERE user_id=$1 AND status='pending'", [record.counselor.id])).rows[0].count, 1);
      assert.equal((await pool.query('SELECT count(*)::int count FROM team_membership_requests WHERE user_id=$1', [record.counselor.id])).rows[0].count, 2);
    } finally { await cleanupCounselorRequest(record); }
  });
});

test('Counselor registration persistence failure rolls back the account and request', async () => {
  await usingStaff(async (f, http) => {
    const email = `rollback-counselor-${randomUUID()}@example.test`;
    const teamsBefore = (await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1', [f.orgId])).rows[0].count;
    const suffix = randomUUID().replaceAll('-', '');
    const functionName = `nexus_counselor_request_reject_${suffix}`;
    const triggerName = `nexus_counselor_request_reject_${suffix}`;
    await pool.query(`CREATE FUNCTION ${functionName}() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN RAISE EXCEPTION 'synthetic counselor request persistence failure'; RETURN NEW; END $$;
      CREATE TRIGGER ${triggerName} BEFORE INSERT ON team_membership_requests
      FOR EACH ROW EXECUTE FUNCTION ${functionName}()`);
    try {
      const response = await post(http, 'register', { body: {
        fullName: 'Rollback Synthetic Counselor', email, password: f.password,
        role: 'counselor', teamId: f.teams[0],
      } });
      assert.equal(response.status, 503);
      assert.equal((await pool.query('SELECT count(*)::int count FROM users WHERE lower(btrim(email))=$1', [email])).rows[0].count, 0);
      assert.equal((await pool.query(`SELECT count(*)::int count FROM team_membership_requests request
        JOIN users counselor ON counselor.id=request.user_id WHERE lower(btrim(counselor.email))=$1`, [email])).rows[0].count, 0);
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions session JOIN users counselor ON counselor.id=session.user_id WHERE lower(btrim(counselor.email))=$1', [email])).rows[0].count, 0);
      assert.equal((await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1', [f.orgId])).rows[0].count, teamsBefore);
    } finally {
      await pool.query(`DROP TRIGGER IF EXISTS ${triggerName} ON team_membership_requests; DROP FUNCTION IF EXISTS ${functionName}()`);
      await pool.query('DELETE FROM users WHERE lower(btrim(email))=$1', [email]);
    }
  });
});

test('Manager registration persistence failure rolls back the account and its initial team', async () => {
  await usingStaff(async (f, http) => {
    const email = `rollback-manager-${randomUUID()}@example.test`;
    const teamsBefore = (await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1', [f.orgId])).rows[0].count;
    const usersBefore = (await pool.query('SELECT count(*)::int count FROM users WHERE org_id=$1', [f.orgId])).rows[0].count;
    await pool.query(`CREATE FUNCTION nexus_registration_reject() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF lower(btrim(NEW.email))='${email}' THEN RAISE EXCEPTION 'synthetic registration persistence failure'; END IF;
        RETURN NEW;
      END $$;
      CREATE CONSTRAINT TRIGGER nexus_registration_reject
      AFTER INSERT ON users DEFERRABLE INITIALLY DEFERRED
      FOR EACH ROW EXECUTE FUNCTION nexus_registration_reject()`);
    try {
      const response = await post(http, 'register', { body: {
        fullName: 'Rollback Synthetic Manager', email, password: f.password, role: 'manager',
      } });
      assert.equal(response.status, 503);
      assert.equal((await pool.query('SELECT count(*)::int count FROM users WHERE org_id=$1', [f.orgId])).rows[0].count, usersBefore);
      assert.equal((await pool.query('SELECT count(*)::int count FROM teams WHERE org_id=$1', [f.orgId])).rows[0].count, teamsBefore);
      assert.equal((await pool.query('SELECT count(*)::int count FROM users WHERE lower(btrim(email))=$1', [email])).rows[0].count, 0);
    } finally {
      await pool.query('DROP TRIGGER nexus_registration_reject ON users; DROP FUNCTION nexus_registration_reject()');
    }
  });
});

test('BE-08 wrong/missing/inactive credentials uniform; input rejected; DB rate guard ignores spoofed IP', async () => {
  await usingStaff(async (f, http) => {
    const outputs = [];
    for (const body of [
      { email: f.users.counselorA.email, password: 'wrong-synthetic' },
      { email: 'missing@example.test', password: f.password },
      { email: f.users.inactiveCounselor.email, password: f.password },
    ]) { const result = await post(http, 'login', { body }); assert.equal(result.status, 401); outputs.push([result.data.code,result.data.message]); }
    assert.deepEqual(outputs[0], outputs[1]); assert.deepEqual(outputs[1], outputs[2]);
    for (const body of [{ email: 'bad', password: 'x' }, { email: f.users.admin.email },
      { email: f.users.admin.email, password: f.password, role: 'admin' },
      { email: f.users.admin.email, password: 'é'.repeat(37) }]) {
      assert.equal((await post(http, 'login', { body })).status, 400);
    }
    for (let i=3; i<10; i++) assert.equal((await post(http, 'login', { body: { email: 'missing@example.test', password: f.password }, headers: { ...cookieHeaders, 'X-Forwarded-For': `192.0.2.${i}` } })).status, 401);
    const http2 = await requestApp();
    try {
      const limited = await login(http2, f); assert.equal(limited.status, 429);
      assert.equal(limited.data.code, 'RATE_LIMITED'); assert.ok(Number(limited.headers.get('retry-after')) > 0);
    } finally { await http2.close(); }
    const rate = (await pool.query('SELECT * FROM auth_login_limits')).rows[0];
    assert.match(rate.key, /^[a-f0-9]{64}$/); assert.ok(!JSON.stringify(rate).includes('127.0.0.1'));
    await pool.query("UPDATE auth_login_limits SET window_started_at=now()-interval '16 minutes'");
    assert.equal((await login(http, f)).status, 200);
  });
});

test('BE-09 atomic refresh has one winner, preserves session expiry, rolls back replacement failure', async () => {
  await usingStaff(async (f, http) => {
    const initial = await login(http, f), cookie = refreshCookie(initial);
    const sid = jwt.decode(initial.data.accessToken).sid;
    const before = (await pool.query('SELECT expires_at FROM auth_sessions WHERE id=$1', [sid])).rows[0];
    const results = await Promise.all([post(http, 'refresh', { cookie }), post(http, 'refresh', { cookie })]);
    assert.deepEqual(results.map(r => r.status).sort(), [200,401]);
    const winner = results.find(r => r.status===200); const rotated = refreshCookie(winner);
    assert.notEqual(rotated, cookie); assert.equal(jwt.decode(winner.data.accessToken).sid, sid);
    assert.deepEqual((await pool.query('SELECT expires_at FROM auth_sessions WHERE id=$1', [sid])).rows[0], before);
    assert.equal((await http.request('/api/auth/me', { token: initial.data.accessToken })).status, 200);
    await pool.query(`CREATE FUNCTION nexus_auth_reject() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN IF NEW.user_id='${f.users.counselorA.id}'::uuid THEN RAISE EXCEPTION 'synthetic token write failure'; END IF; RETURN NEW; END $$;
      CREATE TRIGGER nexus_auth_reject BEFORE INSERT ON refresh_tokens FOR EACH ROW EXECUTE FUNCTION nexus_auth_reject()`);
    try {
      assert.equal((await post(http, 'refresh', { cookie: rotated })).status, 500);
      assert.equal((await pool.query('SELECT revoked_at FROM refresh_tokens WHERE token_hash=$1', [tokenHash(rotated)])).rows[0].revoked_at, null);
    } finally { await pool.query('DROP TRIGGER nexus_auth_reject ON refresh_tokens; DROP FUNCTION nexus_auth_reject()'); }
    assert.equal((await post(http, 'refresh', { cookie: rotated })).status, 200);
  });
});

test('BE-09 logout with rotated cookie revokes its access/refresh and leaves another session valid', async () => {
  await usingStaff(async (f, http) => {
    const first = await login(http, f), second = await login(http, f);
    const refreshed = await post(http, 'refresh', { cookie: refreshCookie(first) });
    const out = await post(http, 'logout', { cookie: refreshCookie(first) });
    assert.equal(out.status, 204); const clear = out.headers.get('set-cookie');
    for (const flag of ['HttpOnly','SameSite=Lax','Path=/api/auth']) assert.ok(clear.includes(flag));
    assert.equal((await http.request('/api/leads', { token: first.data.accessToken })).status, 401);
    assert.equal((await post(http, 'refresh', { cookie: refreshCookie(refreshed) })).status, 401);
    assert.equal((await http.request('/api/auth/me', { token: second.data.accessToken })).status, 200);
    assert.equal((await post(http, 'logout', { cookie: refreshCookie(first) })).status, 204);
    assert.equal((await post(http, 'logout')).status, 204);
    assert.equal((await post(http, 'logout', { cookie: 'refreshToken=invalid' })).status, 204);
  });
});

test('BE-09 password change verifies old password and revokes every session; concurrent refresh cannot survive', async () => {
  await usingStaff(async (f, http) => {
    const a=await login(http,f), b=await login(http,f); const newPassword='synthetic-new-password-2026';
    assert.equal((await post(http,'change-password',{ token:a.data.accessToken,body:{oldPassword:'wrong',newPassword} })).status,401);
    assert.equal((await post(http,'change-password',{ cookie:refreshCookie(a),body:{oldPassword:f.password,newPassword} })).status,401);
    assert.equal((await post(http,'change-password',{ token:a.data.accessToken,body:{oldPassword:f.password,newPassword:'é'.repeat(37)} })).status,400);
    const results=await Promise.all([
      post(http,'change-password',{ token:a.data.accessToken,body:{oldPassword:f.password,newPassword} }),
      post(http,'refresh',{cookie:refreshCookie(b)}),
    ]);
    assert.equal(results[0].status,204); assert.ok([200,401].includes(results[1].status));
    for (const token of [a.data.accessToken,b.data.accessToken,results[1].data?.accessToken].filter(Boolean)) {
      assert.equal((await http.request('/api/auth/me',{token})).status,401);
    }
    assert.equal((await login(http,f)).status,401);
    const correct=await post(http,'login',{body:{email:f.users.counselorA.email,password:newPassword}});
    assert.equal(correct.status,200);
    assert.equal((await post(http,'refresh',{cookie:refreshCookie(a)})).status,401);
    const row=(await pool.query('SELECT password_hash FROM users WHERE id=$1',[f.users.counselorA.id])).rows[0];
    assert.ok(await bcrypt.compare(newPassword,row.password_hash));
  });
});

test('BE-09 failed password revocation rolls back hash, session and refresh state', async () => {
  await usingStaff(async (f,http) => {
    const current=await login(http,f), before=(await pool.query('SELECT password_hash FROM users WHERE id=$1',[f.users.counselorA.id])).rows[0];
    await pool.query(`CREATE FUNCTION nexus_auth_reject() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN IF NEW.user_id='${f.users.counselorA.id}'::uuid THEN RAISE EXCEPTION 'synthetic revoke failure'; END IF; RETURN NEW; END $$;
      CREATE TRIGGER nexus_auth_reject BEFORE UPDATE ON refresh_tokens FOR EACH ROW EXECUTE FUNCTION nexus_auth_reject()`);
    try {
      const response=await post(http,'change-password',{token:current.data.accessToken,body:{oldPassword:f.password,newPassword:'synthetic-rollback-password'}});
      assert.equal(response.status,500);
      assert.deepEqual((await pool.query('SELECT password_hash FROM users WHERE id=$1',[f.users.counselorA.id])).rows[0],before);
      assert.equal((await http.request('/api/auth/me',{token:current.data.accessToken})).status,200);
    } finally { await pool.query('DROP TRIGGER nexus_auth_reject ON refresh_tokens; DROP FUNCTION nexus_auth_reject()'); }
  });
});

test('BE-10 rejects missing/forged/expired/bad-algorithm/legacy/wrong-owner tokens and reads current role/team', async () => {
  await usingStaff(async (f,http) => {
    const current=await login(http,f), claims=jwt.decode(current.data.accessToken);
    const sign=(payload,options={}) => jwt.sign(payload,env.jwtSecret,{algorithm:'HS256',issuer:'nexus-crm-api',audience:'nexus-crm',expiresIn:'15m',...options});
    const bad=[undefined,'forged',jwt.sign({sub:claims.sub,sid:claims.sid},'wrong-secret'),
      sign({sub:claims.sub,sid:claims.sid},{expiresIn:-1}),sign({sub:claims.sub,sid:claims.sid},{algorithm:'HS512'}),
      sign({sub:claims.sub}),sign({sub:claims.sub,sid:randomUUID()}),sign({sub:'bad',sid:claims.sid}),
      sign({sub:f.users.admin.id,sid:claims.sid}),sign({sub:claims.sub,sid:claims.sid},{audience:'other'})];
    for (const token of bad) assert.equal((await http.request('/api/leads',{token})).status,401);
    const elevated=sign({sub:claims.sub,sid:claims.sid,role:'admin',orgId:randomUUID()});
    assert.equal((await http.request('/api/audit-logs',{token:elevated})).status,403);
    await pool.query("UPDATE users SET role='manager',team_id=$2 WHERE id=$1",[claims.sub,f.teams[1]]);
    const me=await http.request('/api/auth/me',{token:current.data.accessToken});
    assert.equal(me.data.role,'manager');assert.equal(me.data.teamId,f.teams[1]);
    await pool.query('UPDATE users SET is_active=false WHERE id=$1',[claims.sub]);
    assert.equal((await http.request('/api/leads',{token:current.data.accessToken})).status,401);
    assert.equal((await post(http,'refresh',{cookie:refreshCookie(current)})).status,401);
    await pool.query('DELETE FROM users WHERE id=$1',[claims.sub]);
    assert.equal((await http.request('/api/auth/me',{token:current.data.accessToken})).status,401);
  });
});

test('BE-10 session/refresh expiry block access and rotation; CSRF denies cookie mutations; health public', async () => {
  await usingStaff(async (f,http) => {
    const current=await login(http,f),sid=jwt.decode(current.data.accessToken).sid;
    for (const path of ['login','refresh','logout']) {
      for (const headers of [{},{Origin:cookieHeaders.Origin},{...cookieHeaders,Origin:'https://evil.example.test'},{...cookieHeaders,'X-CSRF-Protection':'0'}]) {
        const result=await post(http,path,{headers,cookie:refreshCookie(current),body:{email:f.users.counselorA.email,password:f.password}});
        assert.equal(result.status,403);
      }
    }
    await pool.query("UPDATE refresh_tokens SET created_at=now()-interval '2 days',expires_at=now()-interval '1 day' WHERE session_id=$1",[sid]);
    assert.equal((await post(http,'refresh',{cookie:refreshCookie(current)})).status,401);
    await pool.query("UPDATE auth_sessions SET created_at=now()-interval '2 days',expires_at=now()-interval '1 day' WHERE id=$1",[sid]);
    assert.equal((await http.request('/api/leads',{token:current.data.accessToken})).status,401);
    assert.equal((await post(http,'refresh',{cookie:refreshCookie(current)})).status,401);
    assert.equal((await http.request('/api/health/live')).status,200);
    const cors=await http.request('/api/auth/login',{method:'OPTIONS',headers:{Origin:cookieHeaders.Origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'x-csrf-protection,content-type'}});
    assert.equal(cors.status,204);assert.match(cors.headers.get('access-control-allow-headers'),/x-csrf-protection/i);
  });
});

test('BE-08 failed credential insertion rolls back session issuance and emits no secret in logs/errors', async () => {
  await usingStaff(async (f,http) => {
    await pool.query(`CREATE FUNCTION nexus_auth_reject() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN IF NEW.user_id='${f.users.counselorA.id}'::uuid THEN RAISE EXCEPTION 'synthetic-private-detail'; END IF; RETURN NEW; END $$;
      CREATE TRIGGER nexus_auth_reject BEFORE INSERT ON refresh_tokens FOR EACH ROW EXECUTE FUNCTION nexus_auth_reject()`);
    const lines=[], previous=console.log; console.log=(line) => lines.push(line);
    try {
      const result=await login(http,f); assert.equal(result.status,500);
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1',[f.users.counselorA.id])).rows[0].count,0);
      assert.equal((await pool.query('SELECT count(*)::int count FROM refresh_tokens WHERE user_id=$1',[f.users.counselorA.id])).rows[0].count,0);
      const output=lines.join('')+JSON.stringify(result.data);
      for (const secret of [f.password,f.users.counselorA.email,'synthetic-private-detail']) assert.ok(!output.includes(secret));
    } finally {
      console.log=previous;
      await pool.query('DROP TRIGGER nexus_auth_reject ON refresh_tokens; DROP FUNCTION nexus_auth_reject()');
    }
    assert.equal((await login(http,f)).status,200);
  });
});

test('BE-09 concurrent stale-password login cannot leave a usable session after password change', async () => {
  await usingStaff(async (f,http) => {
    const current=await login(http,f),newPassword='synthetic-race-login-new-password';
    const [change,stale]=await Promise.all([
      post(http,'change-password',{token:current.data.accessToken,body:{oldPassword:f.password,newPassword}}),login(http,f),
    ]);
    assert.equal(change.status,204);assert.ok([200,401].includes(stale.status));
    if (stale.status===200) assert.equal((await http.request('/api/auth/me',{token:stale.data.accessToken})).status,401);
    assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1 AND revoked_at IS NULL',[f.users.counselorA.id])).rows[0].count,0);
    assert.equal((await post(http,'login',{body:{email:f.users.counselorA.email,password:newPassword}})).status,200);
  });
});

test('BE-09 concurrent logout/refresh cannot revive a session; BE-10 guards all private groups and role downgrade', async () => {
  await usingStaff(async (f,http) => {
    for (const path of ['users','teams','courses','guardians','students','leads','pipeline-stages','enrollments','activities','tasks','ai','dashboard','audit-logs','auth/me']) {
      assert.equal((await http.request('/api/'+path)).status,401);
    }
    const current=await login(http,f),cookie=refreshCookie(current);
    const [out,refreshed]=await Promise.all([post(http,'logout',{cookie}),post(http,'refresh',{cookie})]);
    assert.equal(out.status,204);assert.ok([200,401].includes(refreshed.status));
    for (const token of [current.data.accessToken,refreshed.data?.accessToken].filter(Boolean)) assert.equal((await http.request('/api/auth/me',{token})).status,401);
    const admin=await login(http,f,'admin');assert.equal((await http.request('/api/audit-logs',{token:admin.data.accessToken})).status,200);
    await pool.query("UPDATE users SET role='counselor',team_id=$2 WHERE id=$1",[f.users.admin.id,f.teams[0]]);
    assert.equal((await http.request('/api/audit-logs',{token:admin.data.accessToken})).status,403);
  });
});
