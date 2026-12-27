import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { randomUUID, createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { pool } from '../../src/db/pool.js';
import { runMigrations, migrationsDirectory } from '../../src/db/migration-runner.js';
import { seedDemo } from '../../src/db/seed-service.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

const schemas = [];
const appliedMigrationIds = (await readdir(migrationsDirectory))
  .filter((file) => /^\d{4}_.+\.sql$/.test(file)).sort().map((file) => file.slice(0, 4));
const password = 'synthetic-initial-admin-password';
const hash = await bcrypt.hash(password, 10);
const values = { ALLOW_ADMIN_BOOTSTRAP: 'true', BOOTSTRAP_ORG_NAME: 'Synthetic Bootstrap',
  BOOTSTRAP_FULL_NAME: 'Synthetic Admin', BOOTSTRAP_EMAIL: ' Initial@Example.test ', BOOTSTRAP_PASSWORD: password };
const bootstrap = async (db, input = values) => (await import('../../src/db/bootstrap-service.js')).bootstrapAdmin(db, input);
async function database({ legacy = false } = {}) {
  await assertTestDatabase(pool);
  const name = `nexus_it_${randomUUID().replaceAll('-', '')}`;
  await pool.query(`CREATE SCHEMA ${name}`); schemas.push(name);
  const db = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL, options: `-c search_path=${name},public` });
  if (legacy) await db.query(await readFile(new URL('0001_legacy_baseline.sql', migrationsDirectory), 'utf8'));
  else await runMigrations(pool, { schema: name });
  return { db, name };
}
async function org(db) { return (await db.query("INSERT INTO organizations(name) VALUES ('Synthetic Staff') RETURNING id")).rows[0].id; }
async function user(db, orgId, { email = `${randomUUID()}@example.test`, role = 'admin', team = null, passwordHash = hash } = {}) {
  return (await db.query('INSERT INTO users(org_id,email,password_hash,full_name,role,team_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    [orgId, email, passwordHash, 'Synthetic Staff', role, team])).rows[0];
}
test.before(async () => { await assertTestDatabase(pool); await runMigrations(pool); });
test.after(async () => {
  try { await assertTestDatabase(pool); for (const name of schemas) await pool.query(`DROP SCHEMA ${name} CASCADE`); }
  finally { await pool.end(); }
});

test('staff email/hash/role/team constraints reject invalid accounts without losing valid rows', async () => {
  const { db } = await database();
  try {
    const a = await org(db), b = await org(db);
    const team = (await db.query("INSERT INTO teams(org_id,name) VALUES ($1,'Synthetic Team') RETURNING id", [a])).rows[0].id;
    await user(db, a, { email: ' Staff@Example.test ' });
    await assert.rejects(user(db, b, { email: 'staff@example.test' }), { code: '23505' });
    for (const email of ['', '   ', 'no-at-sign', 'two@@example.test', 'space @example.test']) {
      await assert.rejects(user(db, a, { email }), { code: '23514' });
    }
    await assert.rejects(user(db, a, { passwordHash: password }), { code: '23514' });
    await assert.rejects(user(db, a, { role: 'student' }), { code: '23514' });
    await assert.rejects(db.query("UPDATE users SET full_name=E'\\t'"), { code: '23514' });
    await assert.rejects(db.query("INSERT INTO teams(org_id,name) VALUES ($1,E'\\t')", [a]), { code: '23514' });
    await assert.rejects(user(db, a, { role: 'manager' }), { code: '23514' });
    await assert.rejects(user(db, b, { role: 'counselor', team }), { code: '23503' });
    const manager = await user(db, a, { role: 'manager', team });
    assert.equal(manager.is_active, true);
    await db.query('UPDATE users SET is_active=false WHERE id=$1', [manager.id]);
    await assert.rejects(db.query('DELETE FROM teams WHERE id=$1', [team]));
    assert.equal((await db.query('SELECT count(*)::int count FROM users')).rows[0].count, 2);
  } finally { await db.end(); }
});

test('legacy staff and refresh rows survive upgrade with owner-linked sessions and immutable replay', async () => {
  const { db, name } = await database({ legacy: true });
  try {
    const a = await org(db); const staff = await user(db, a, { email: ' Legacy@Example.test ' });
    const tokenHash = createHash('sha256').update('synthetic-refresh-secret').digest('hex');
    await db.query(`INSERT INTO refresh_tokens(user_id,token_hash,expires_at,revoked_at)
      VALUES ($1,$2,now()+interval '1 day',now()), ($1,$3,now()+interval '2 days',NULL)`,
    [staff.id, tokenHash, 'a'.repeat(64)]);
    await db.query("INSERT INTO refresh_tokens(user_id,token_hash,created_at,expires_at) VALUES ($1,$2,now()-interval '2 days',now()-interval '1 day')", [staff.id, 'c'.repeat(64)]);
    const before = (await db.query('SELECT * FROM refresh_tokens ORDER BY id')).rows;
    assert.deepEqual(await runMigrations(pool, { schema: name, baselineExisting: true }), appliedMigrationIds);
    assert.deepEqual((await db.query('SELECT * FROM users WHERE id=$1', [staff.id])).rows[0], staff);
    const after = (await db.query('SELECT * FROM refresh_tokens ORDER BY id')).rows;
    for (const [i, row] of after.entries()) {
      assert.equal(row.session_id, row.id); const { session_id, ...original } = row;
      assert.deepEqual(original, before[i]);
      const session = (await db.query('SELECT * FROM auth_sessions WHERE id=$1', [session_id])).rows[0];
      for (const key of ['user_id','expires_at','revoked_at','created_at']) assert.deepEqual(session[key], row[key]);
    }
    assert.deepEqual(await runMigrations(pool, { schema: name }), []);
    const other = await user(db, a);
    await assert.rejects(db.query('INSERT INTO refresh_tokens(user_id,token_hash,expires_at,session_id) VALUES ($1,$2,now()+interval \'1 day\',$3)',
      [other.id, 'b'.repeat(64), after[0].session_id]), { code: '23503' });
    await assert.rejects(db.query("INSERT INTO refresh_tokens(user_id,token_hash,expires_at,session_id) VALUES ($1,'plaintext-token',now()+interval '1 day',$2)", [staff.id, after[0].session_id]), { code: '23514' });
    await assert.rejects(db.query('INSERT INTO auth_sessions(user_id,expires_at) VALUES ($1,now()-interval \'1 day\')', [staff.id]), { code: '23514' });
  } finally { await db.end(); }
});

test('invalid legacy identities stop 0002 and roll back added schema without changing account data', async () => {
  for (const invalid of ['duplicate', 'plaintext', 'missing-team', 'cross-org-team', 'raw-token', 'expired-before-created']) {
    const { db, name } = await database({ legacy: true });
    try {
      const a = await org(db); await user(db, a, { email: 'Legacy@Example.test' });
      if (invalid === 'duplicate') await user(db, a, { email: ' legacy@example.test ' });
      if (invalid === 'plaintext') await user(db, a, { passwordHash: password });
      if (invalid === 'missing-team') await user(db, a, { role: 'manager' });
      if (invalid === 'cross-org-team') {
        const b = await org(db);
        const team = (await db.query("INSERT INTO teams(org_id,name) VALUES ($1,'Synthetic Team') RETURNING id", [b])).rows[0].id;
        await user(db, a, { role: 'counselor', team });
      }
      if (invalid === 'raw-token' || invalid === 'expired-before-created') {
        const staff = (await db.query('SELECT id FROM users LIMIT 1')).rows[0];
        await db.query('INSERT INTO refresh_tokens(user_id,token_hash,expires_at) VALUES ($1,$2,now()+($3::int * interval \'1 day\'))',
          [staff.id, invalid === 'raw-token' ? 'synthetic-raw-token' : 'd'.repeat(64), invalid === 'raw-token' ? 1 : -1]);
      }
      const before = (await db.query('SELECT * FROM users ORDER BY id')).rows;
      const tokensBefore = (await db.query('SELECT * FROM refresh_tokens ORDER BY id')).rows;
      await assert.rejects(runMigrations(pool, { schema: name, baselineExisting: true }));
      assert.deepEqual((await db.query('SELECT version FROM schema_migrations')).rows, [{ version: '0001' }]);
      assert.deepEqual((await db.query('SELECT * FROM users ORDER BY id')).rows, before);
      assert.deepEqual((await db.query('SELECT * FROM refresh_tokens ORDER BY id')).rows, tokensBefore);
      assert.equal((await db.query('SELECT to_regclass($1) value', [name + '.auth_sessions'])).rows[0].value, null);
    } finally { await db.end(); }
  }
});

test('bootstrap requires explicit valid input before connecting, and never accepts truncated bcrypt passwords', async () => {
  const neverConnect = { connect() { throw new Error('Unexpected DB access'); } };
  for (const input of [{ ...values, ALLOW_ADMIN_BOOTSTRAP: '' }, { ...values, BOOTSTRAP_PASSWORD: '' },
    { ...values, BOOTSTRAP_EMAIL: 'bad' }, { ...values, BOOTSTRAP_FULL_NAME: ' ' },
    { ...values, BOOTSTRAP_PASSWORD: 'é'.repeat(37) }]) {
    await assert.rejects(bootstrap(neverConnect, input), /Bootstrap input invalid/);
  }
});

test('concurrent/repeated production-capable bootstrap creates one Admin and preserves its original hash', async () => {
  const { db, name } = await database();
  try {
    const results = await Promise.all([bootstrap(db, values), bootstrap(db, { ...values, NODE_ENV: 'production' })]);
    assert.deepEqual(results.sort(), [false, true]);
    const admin = (await db.query('SELECT * FROM users')).rows[0];
    assert.equal(admin.email, 'initial@example.test'); assert.equal(admin.role, 'admin');
    assert.equal(admin.team_id, null); assert.equal(admin.is_active, true);
    assert.equal(await bcrypt.compare(password, admin.password_hash), true);
    assert.equal(await bootstrap(db, { ...values, BOOTSTRAP_PASSWORD: 'synthetic-new-password-ignored' }), false);
    assert.equal((await db.query('SELECT password_hash FROM users')).rows[0].password_hash, admin.password_hash);
    assert.equal((await db.query('SELECT count(*)::int count FROM organizations')).rows[0].count, 1);
    const child = spawnSync(process.execPath, ['src/db/bootstrap.js'], { env: { ...process.env, ...values, NODE_ENV: 'production', PGOPTIONS: `-c search_path=${name},public` }, encoding: 'utf8' });
    assert.equal(child.status, 0); assert.match(child.stdout, /already exists; unchanged/);
    assert.ok(!(child.stdout + child.stderr).includes(password));
    assert.ok(!(child.stdout + child.stderr).includes(admin.password_hash));
  } finally { await db.end(); }
});

test('bootstrap refuses conflicting/partial/multi-org states and preserves an existing empty organization', async () => {
  const { db } = await database();
  try {
    const existing = await org(db); await bootstrap(db);
    assert.equal((await db.query('SELECT org_id FROM users')).rows[0].org_id, existing);
    await assert.rejects(bootstrap(db, { ...values, BOOTSTRAP_EMAIL: 'other@example.test' }), /Bootstrap state conflict/);
    await db.query('UPDATE users SET is_active=false');
    await assert.rejects(bootstrap(db), /Bootstrap state conflict/);
    await org(db); await assert.rejects(bootstrap(db), /Bootstrap state conflict/);
    assert.equal((await db.query('SELECT count(*)::int count FROM users')).rows[0].count, 1);
  } finally { await db.end(); }
});

test('demo refuses a populated organization and normalized partial accounts; bootstrap CLI redacts secrets', async () => {
  const { db } = await database(); const previous = process.env.ALLOW_DEMO_SEED;
  process.env.ALLOW_DEMO_SEED = 'true';
  try {
    const a = await org(db); await user(db, a, { email: ' ADMIN@DEMO.VN ' });
    await assert.rejects(seedDemo(db), /Partial\/conflicting/);
    await db.query('DELETE FROM users'); await user(db, a);
    await assert.rejects(seedDemo(db), /Existing organization/);
    assert.equal((await db.query('SELECT count(*)::int count FROM organizations')).rows[0].count, 1);
    const secret = 'synthetic-secret-must-never-be-printed';
    const child = spawnSync(process.execPath, ['src/db/bootstrap.js'], {
      env: { ...process.env, ...values, ALLOW_ADMIN_BOOTSTRAP: '', BOOTSTRAP_PASSWORD: secret }, encoding: 'utf8' });
    assert.equal(child.status, 1); assert.match(child.stderr, /bootstrap_failed/);
    assert.ok(!(child.stdout + child.stderr).includes(secret));
    assert.ok(!(child.stdout + child.stderr).includes(values.BOOTSTRAP_EMAIL));
  } finally {
    if (previous === undefined) delete process.env.ALLOW_DEMO_SEED; else process.env.ALLOW_DEMO_SEED = previous;
    await db.end();
  }
});


test('failed administrator insert rolls back organization and staff rows', async () => {
  const { db } = await database();
  try {
    await db.query(`CREATE FUNCTION reject_bootstrap() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN RAISE EXCEPTION 'Synthetic forced insert failure'; END $$;
      CREATE TRIGGER reject_bootstrap BEFORE INSERT ON users FOR EACH ROW EXECUTE FUNCTION reject_bootstrap()`);
    await assert.rejects(bootstrap(db), { code: 'P0001' });
    assert.equal((await db.query('SELECT count(*)::int count FROM organizations')).rows[0].count, 0);
    assert.equal((await db.query('SELECT count(*)::int count FROM users')).rows[0].count, 0);
  } finally { await db.end(); }
});

test('Admin retains staff and team management while out-of-scope writes leave records unchanged', async () => {
  const fixture = await staffFixture(pool);
  let http;
  try {
    http = await requestApp();
    const adminToken = await loginFixture(http, fixture, 'admin');
    const managerToken = await loginFixture(http, fixture, 'manager');
    const counselorToken = await loginFixture(http, fixture, 'counselorA');
    const snapshot = async () => ({
      users: (await pool.query('SELECT * FROM users WHERE org_id=$1 ORDER BY id', [fixture.orgId])).rows,
      teams: (await pool.query('SELECT * FROM teams WHERE org_id=$1 ORDER BY id', [fixture.orgId])).rows,
    });
    const assertDeniedWithoutChanges = async (token, path, options = {}, expectedStatus = 403) => {
      const before = await snapshot();
      const response = await http.request(path, { ...options, token });
      assert.equal(response.status, expectedStatus, `${options.method || 'GET'} ${path} should be denied`);
      assert.deepEqual(await snapshot(), before, `${options.method || 'GET'} ${path} must not change organization data`);
    };

    const managedEmail = `admin-managed-${randomUUID()}@example.test`;
    const createdUser = await http.request('/api/users', {
      method: 'POST', token: adminToken,
      body: { email: managedEmail, fullName: 'Admin Managed Counselor', password: fixture.password, role: 'counselor', teamId: fixture.teams[0] },
    });
    assert.equal(createdUser.status, 201);
    assert.equal(createdUser.data.email, managedEmail);
    assert.equal(createdUser.data.role, 'counselor');

    const userPatch = await http.request(`/api/users/${fixture.users.counselorB.id}`, {
      method: 'PATCH', token: adminToken, body: { fullName: 'Admin Updated Counselor', teamId: fixture.teams[0] },
    });
    assert.equal(userPatch.status, 200);
    assert.equal(userPatch.data.full_name, 'Admin Updated Counselor');
    assert.equal(userPatch.data.team_id, fixture.teams[0]);
    for (const token of [managerToken, counselorToken]) {
      await assertDeniedWithoutChanges(token, '/api/users', {
        method: 'POST', body: { email: `denied-${randomUUID()}@example.test`, fullName: 'Denied User', password: fixture.password, role: 'counselor', teamId: fixture.teams[0] },
      });
      await assertDeniedWithoutChanges(token, `/api/users/${fixture.users.counselorB.id}`, {
        method: 'PATCH', body: { fullName: 'Unauthorized Change', role: 'manager', teamId: fixture.teams[1] },
      });
    }

    const createdTeam = await http.request('/api/teams', {
      method: 'POST', token: adminToken, body: { name: 'Admin Managed Team' },
    });
    assert.equal(createdTeam.status, 201);
    assert.equal(createdTeam.data.name, 'Admin Managed Team');
    const teamId = createdTeam.data.id;

    const teamPatch = await http.request(`/api/teams/${teamId}`, {
      method: 'PATCH', token: adminToken, body: { name: 'Admin Updated Team' },
    });
    assert.equal(teamPatch.status, 200);
    assert.equal(teamPatch.data.name, 'Admin Updated Team');
    for (const token of [managerToken, counselorToken]) {
      await assertDeniedWithoutChanges(token, '/api/teams', {
        method: 'POST', body: { name: `Denied Team ${randomUUID()}` },
      });
      await assertDeniedWithoutChanges(token, `/api/teams/${teamId}`, {
        method: 'PATCH', body: { name: 'Unauthorized Team Change' },
      }, token === managerToken ? 404 : 403);
      await assertDeniedWithoutChanges(token, `/api/teams/${teamId}`, { method: 'DELETE' });
    }

    const teamsBeforeDelete = (await pool.query('SELECT * FROM teams WHERE org_id=$1 ORDER BY id', [fixture.orgId])).rows;
    const deleteTeam = await http.request(`/api/teams/${teamId}`, { method: 'DELETE', token: adminToken });
    assert.equal(deleteTeam.status, 405);
    assert.equal(deleteTeam.data.code, 'METHOD_NOT_ALLOWED');
    assert.equal(deleteTeam.data.message, 'Method not allowed');
    assert.deepEqual((await pool.query('SELECT * FROM teams WHERE org_id=$1 ORDER BY id', [fixture.orgId])).rows,
      teamsBeforeDelete, 'Admin DELETE must leave teams unchanged while disbandment is disabled');
  } finally {
    if (http) await http.close();
    await fixture.cleanup();
  }
});

test('Admin cannot create or make a teamless inactive Counselor without membership history', async () => {
  const fixture = await staffFixture(pool);
  let http;
  try {
    http = await requestApp();
    const adminToken = await loginFixture(http, fixture, 'admin');

    const email = `teamless-counselor-${randomUUID()}@example.test`;
    const created = await http.request('/api/users', {
      method: 'POST', token: adminToken,
      body: { email, fullName: 'Teamless Counselor', password: fixture.password, role: 'counselor' },
    });
    assert.equal(created.status, 409);
    assert.equal((await pool.query('SELECT count(*)::int count FROM users WHERE org_id=$1 AND lower(btrim(email))=$2',
      [fixture.orgId, email.toLowerCase()])).rows[0].count, 0);

    const target = fixture.users.counselorB;
    const before = (await pool.query('SELECT * FROM users WHERE id=$1', [target.id])).rows[0];
    const madeTeamless = await http.request(`/api/users/${target.id}`, {
      method: 'PATCH', token: adminToken, body: { isActive: false, teamId: null },
    });
    assert.equal(madeTeamless.status, 409);
    assert.deepEqual((await pool.query('SELECT * FROM users WHERE id=$1', [target.id])).rows[0], before);

    for (const status of ['pending', 'rejected', 'withdrawn', 'expired', 'approved']) {
      const counselor = (await pool.query(`INSERT INTO users
        (org_id,team_id,email,password_hash,full_name,role,is_active)
        VALUES ($1,NULL,$2,$3,'Historical Counselor','counselor',false) RETURNING id`,
      [fixture.orgId, `historical-${status}-${randomUUID()}@example.test`, hash])).rows[0];
      const terminal = status !== 'pending';
      await pool.query(`INSERT INTO team_membership_requests
        (org_id,user_id,requested_team_id,status,decided_at,decided_by)
        VALUES ($1,$2,$3,$4,CASE WHEN $5 THEN clock_timestamp() ELSE NULL END,
          CASE WHEN $4 IN ('approved','rejected') THEN $6::uuid ELSE NULL END)`,
      [fixture.orgId, counselor.id, fixture.teams[0], status, terminal, fixture.users.manager.id]);

      const updated = await http.request(`/api/users/${counselor.id}`, {
        method: 'PATCH', token: adminToken, body: { fullName: `Updated ${status} Counselor` },
      });
      assert.equal(updated.status, 200, `existing ${status} history should permit other Admin edits`);
      assert.equal(updated.data.full_name, `Updated ${status} Counselor`);
      assert.equal(updated.data.team_id, null);
      assert.equal(updated.data.is_active, false);
    }
  } finally {
    if (http) await http.close();
    await pool.query('DELETE FROM team_membership_requests WHERE org_id=$1', [fixture.orgId]);
    await fixture.cleanup();
  }
});
