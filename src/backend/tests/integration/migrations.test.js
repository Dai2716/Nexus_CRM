import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { pool } from '../../src/db/pool.js';
import { runMigrations, migrationsDirectory } from '../../src/db/migration-runner.js';
import { seedDemo } from '../../src/db/seed-service.js';
import { assertTestDatabase } from '../helpers/guard.js';

const schemas = []; const directories = [];
const appliedMigrationIds = (await readdir(migrationsDirectory))
  .filter((file) => /^\d{4}_.+\.sql$/.test(file)).sort().map((file) => file.slice(0, 4));
const baseline = await readFile(new URL('0001_legacy_baseline.sql', migrationsDirectory), 'utf8');
async function schema() {
  await assertTestDatabase(pool);
  const name = `nexus_it_${randomUUID().replaceAll('-', '')}`;
  await pool.query(`CREATE SCHEMA ${name}`); schemas.push(name); return name;
}
async function directory() {
  const path = await mkdtemp(tmpdir() + '/nexus-migrations-'); directories.push(path);
  await writeFile(path + '/0001_legacy_baseline.sql', baseline); return path;
}
async function legacy(name) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN'); await client.query(`SET LOCAL search_path TO ${name},public`);
    await client.query(baseline); await client.query('COMMIT');
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
test.before(() => assertTestDatabase(pool));
test.after(async () => {
  try {
    await assertTestDatabase(pool);
    for (const name of schemas) await pool.query(`DROP SCHEMA ${name} CASCADE`);
    for (const path of directories) await rm(path, { recursive: true, force: true });
  } finally { await pool.end(); }
});
test('clean migration and replay preserve data and version count', async () => {
  const name = await schema(); const options = { schema: name };
  assert.deepEqual(await runMigrations(pool, options), appliedMigrationIds);
  await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic preserved row')`);
  assert.deepEqual(await runMigrations(pool, options), []);
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.organizations`)).rows[0].count, 1);
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.schema_migrations`)).rows[0].count, appliedMigrationIds.length);
});
test('concurrent migrators apply a version exactly once', async () => {
  const options = { schema: await schema() };
  const results = await Promise.all([runMigrations(pool, options), runMigrations(pool, options)]);
  assert.equal(results.flat().length, appliedMigrationIds.length);
});

test('F09 quota migration stores metadata only and enforces same-organization user identity', async () => {
  const name = await schema();
  await runMigrations(pool, { schema: name });
  const { rows: columns } = await pool.query(`SELECT column_name FROM information_schema.columns
    WHERE table_schema=$1 AND table_name='ai_generation_attempts' ORDER BY ordinal_position`, [name]);
  assert.deepEqual(columns.map((item) => item.column_name), ['id', 'org_id', 'user_id', 'accepted_at']);
  const org = (await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic Quota') RETURNING id`)).rows[0];
  const other = (await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic Other') RETURNING id`)).rows[0];
  const user = (await pool.query(`INSERT INTO ${name}.users(org_id,email,password_hash,full_name,role)
    VALUES ($1,'quota@example.test',$2,'Synthetic Admin','admin') RETURNING id`,
  [org.id, await bcrypt.hash('synthetic-quota-password', 10)])).rows[0];
  await assert.rejects(pool.query(`INSERT INTO ${name}.ai_generation_attempts(org_id,user_id) VALUES ($1,$2)`,
    [other.id, user.id]), { code: '23503' });
  const attempt = (await pool.query(`INSERT INTO ${name}.ai_generation_attempts(org_id,user_id)
    VALUES ($1,$2) RETURNING *`, [org.id, user.id])).rows[0];
  assert.ok(attempt.id);
  assert.ok(attempt.accepted_at instanceof Date);
  assert.deepEqual(await runMigrations(pool, { schema: name }), []);
  assert.equal((await pool.query(`SELECT count(*)::int AS count FROM ${name}.ai_generation_attempts`)).rows[0].count, 1);
  const indexes = (await pool.query('SELECT indexname FROM pg_indexes WHERE schemaname=$1 AND tablename=$2',
    [name, 'ai_generation_attempts'])).rows.map((item) => item.indexname);
  assert.ok(indexes.includes('idx_ai_generation_attempts_user_time'));
  assert.ok(indexes.includes('idx_ai_generation_attempts_expiry'));
  await pool.query(`DELETE FROM ${name}.users WHERE id=$1 AND org_id=$2`, [user.id, org.id]);
  assert.equal((await pool.query(`SELECT count(*)::int AS count FROM ${name}.ai_generation_attempts`)).rows[0].count, 0);
});
test('failed migration rolls back DDL/ledger then recovers', async () => {
  const name = await schema(); const dir = await directory(); const options = { schema: name, directory: pathToFileURL(dir + '/') };
  await runMigrations(pool, options);
  await writeFile(dir + '/0002_probe.sql', 'CREATE TABLE migration_probe(id integer); SELECT 1/0;');
  await assert.rejects(runMigrations(pool, options), { code: '22012' });
  assert.equal((await pool.query('SELECT to_regclass($1) value', [name + '.migration_probe'])).rows[0].value, null);
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.schema_migrations`)).rows[0].count, 1);
  await writeFile(dir + '/0002_probe.sql', 'CREATE TABLE migration_probe(id integer);');
  assert.deepEqual(await runMigrations(pool, options), ['0002']);
});
test('changed/missing applied migration is rejected', async () => {
  const dir = await directory(); const options = { schema: await schema(), directory: pathToFileURL(dir + '/') };
  await runMigrations(pool, options);
  await writeFile(dir + '/0001_legacy_baseline.sql', baseline + '\n-- modified');
  await assert.rejects(runMigrations(pool, options), /missing or changed/);
  await rm(dir + '/0001_legacy_baseline.sql');
  await writeFile(dir + '/0002_probe.sql', 'SELECT 1;');
  await assert.rejects(runMigrations(pool, options), /missing or changed/);
});
test('legacy adoption is explicit, compatible and preserves rows', async () => {
  const name = await schema(); await legacy(name);
  await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic legacy')`);
  await assert.rejects(runMigrations(pool, { schema: name }), /Unversioned schema/);
  assert.deepEqual(await runMigrations(pool, { schema: name, baselineExisting: true }), appliedMigrationIds);
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.organizations`)).rows[0].count, 1);
});
test('incompatible/partial legacy schema rejects baseline without data loss', async () => {
  const name = await schema(); await legacy(name);
  await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic incompatible')`);
  await pool.query(`ALTER TABLE ${name}.courses ALTER COLUMN tuition TYPE text`);
  await assert.rejects(runMigrations(pool, { schema: name, baselineExisting: true }), /Legacy schema incompatible/);
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.schema_migrations`)).rows[0].count, 0);
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.organizations`)).rows[0].count, 1);
  const partial = await schema(); await pool.query(`CREATE TABLE ${partial}.organizations(id integer)`);
  await assert.rejects(runMigrations(pool, { schema: partial, baselineExisting: true }), /Legacy schema incompatible/);
});
test('destructive migration file is rejected before applying it', async () => {
  const dir = await directory(); const name = await schema();
  await writeFile(dir + '/0002_drop.sql', 'DROP TABLE organizations;');
  await assert.rejects(runMigrations(pool, { schema: name, directory: pathToFileURL(dir + '/') }), /Destructive migration/);
  assert.equal((await pool.query('SELECT to_regclass($1) value', [name + '.schema_migrations'])).rows[0].value, null);
});
test('seed repeats without password resets; partial accounts fail; production refuses', async () => {
  const name = await schema(); await runMigrations(pool, { schema: name });
  const seededPool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL, options: `-c search_path=${name},public` });
  const previous = process.env.ALLOW_DEMO_SEED; process.env.ALLOW_DEMO_SEED = 'true';
  try {
    assert.equal(await seedDemo(seededPool), true);
    const before = (await seededPool.query('SELECT email,password_hash FROM users ORDER BY email')).rows;
    assert.equal(await seedDemo(seededPool), false);
    assert.deepEqual((await seededPool.query('SELECT email,password_hash FROM users ORDER BY email')).rows, before);
    // Seeded users are referenced by leads/appointments/history (composite FKs), so simulate a partial/conflicting
    // account state by deactivating the core account instead of deleting it.
    await seededPool.query("UPDATE users SET is_active=false WHERE email='tvv@demo.vn'");
    await assert.rejects(seedDemo(seededPool), /Partial\/conflicting/);
    assert.equal((await seededPool.query('SELECT count(*)::int count FROM organizations')).rows[0].count, 1);
    const child = spawnSync(process.execPath, ['src/db/seed.js'], { env: { ...process.env, NODE_ENV: 'production' }, encoding: 'utf8' });
    assert.equal(child.status, 1); assert.match(child.stderr, /Demo seed requires/);
  } finally {
    if (previous === undefined) delete process.env.ALLOW_DEMO_SEED; else process.env.ALLOW_DEMO_SEED = previous;
    await seededPool.end();
  }
});


test('0003 links refresh rows from the 0002 bridge before enforcing session_id NOT NULL', async () => {
  const name=await schema(),dir=await directory();
  await writeFile(dir+'/0002_staff_identity.sql',await readFile(new URL('0002_staff_identity.sql',migrationsDirectory),'utf8'));
  await runMigrations(pool,{schema:name,directory:pathToFileURL(dir+'/')});
  const db=new pg.Pool({connectionString:process.env.TEST_DATABASE_URL,options:`-c search_path=${name},public`});
  try {
    const org=(await db.query("INSERT INTO organizations(name) VALUES ('Synthetic Bridge') RETURNING id")).rows[0];
    const user=(await db.query("INSERT INTO users(org_id,email,password_hash,full_name,role) VALUES ($1,'bridge@example.test',$2,'Synthetic Bridge','admin') RETURNING id",[org.id,await bcrypt.hash('synthetic-bridge-password',10)])).rows[0];
    const before=(await db.query("INSERT INTO refresh_tokens(user_id,token_hash,expires_at) VALUES ($1,$2,now()+interval '1 day') RETURNING *",[user.id,'e'.repeat(64)])).rows[0];
    assert.equal(before.session_id,null);
    assert.deepEqual(await runMigrations(pool,{schema:name}),appliedMigrationIds.slice(2));
    const after=(await db.query('SELECT * FROM refresh_tokens WHERE id=$1',[before.id])).rows[0];
    assert.equal(after.session_id,before.id);
    const {session_id,...original}=after,{session_id:oldSession,...oldOriginal}=before;
    assert.deepEqual(original,oldOriginal);
    await assert.rejects(db.query("INSERT INTO refresh_tokens(user_id,token_hash,expires_at) VALUES ($1,$2,now()+interval '1 day')",[user.id,'f'.repeat(64)]),{code:'23502'});
  } finally { await db.end(); }
});

test('registration migration permits a pending Counselor with no team and records the requested team', async () => {
  const name = await schema();
  await runMigrations(pool, { schema: name });
  const org = (await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic Registration') RETURNING id`)).rows[0];
  const team = (await pool.query(`INSERT INTO ${name}.teams(org_id,name) VALUES ($1,'Synthetic Team') RETURNING id`, [org.id])).rows[0];
  const counselor = (await pool.query(`INSERT INTO ${name}.users(org_id,team_id,email,password_hash,full_name,role,is_active)
    VALUES ($1,NULL,'pending.counselor@example.test',$2,'Pending Counselor','counselor',false) RETURNING id,team_id,is_active`,
  [org.id, await bcrypt.hash('synthetic-pending-counselor-password', 10)])).rows[0];

  const request = (await pool.query(`INSERT INTO ${name}.team_membership_requests
    (org_id,user_id,requested_team_id,status,expires_at)
    VALUES ($1,$2,$3,'pending',clock_timestamp()+interval '7 days')
    RETURNING org_id,user_id,requested_team_id,status,expires_at,decided_at,decided_by`,
  [org.id, counselor.id, team.id])).rows[0];

  assert.equal(counselor.team_id, null);
  assert.equal(counselor.is_active, false);
  assert.equal(request.org_id, org.id);
  assert.equal(request.user_id, counselor.id);
  assert.equal(request.requested_team_id, team.id);
  assert.equal(request.status, 'pending');
  assert.ok(request.expires_at instanceof Date);
  assert.equal(request.decided_at, null);
  assert.equal(request.decided_by, null);
});

test('registration migration allows at most one pending request per Counselor account', async () => {
  const name = await schema();
  await runMigrations(pool, { schema: name });
  const org = (await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic Request Limit') RETURNING id`)).rows[0];
  const team = (await pool.query(`INSERT INTO ${name}.teams(org_id,name) VALUES ($1,'Synthetic Team') RETURNING id`, [org.id])).rows[0];
  const counselor = (await pool.query(`INSERT INTO ${name}.users(org_id,team_id,email,password_hash,full_name,role,is_active)
    VALUES ($1,NULL,'single.pending@example.test',$2,'Single Pending','counselor',false) RETURNING id`,
  [org.id, await bcrypt.hash('synthetic-single-pending-password', 10)])).rows[0];
  const insertRequest = () => pool.query(`INSERT INTO ${name}.team_membership_requests
    (org_id,user_id,requested_team_id,status,expires_at)
    VALUES ($1,$2,$3,'pending',clock_timestamp()+interval '7 days')`, [org.id, counselor.id, team.id]);

  await insertRequest();
  await assert.rejects(insertRequest(), { code: '23505' });
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.team_membership_requests WHERE user_id=$1 AND status='pending'`,
    [counselor.id])).rows[0].count, 1);
});

test('registration requests reject account or requested-team organization mismatches', async () => {
  const name = await schema();
  await runMigrations(pool, { schema: name });
  const orgA = (await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic Org A') RETURNING id`)).rows[0];
  const orgB = (await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic Org B') RETURNING id`)).rows[0];
  const teamA = (await pool.query(`INSERT INTO ${name}.teams(org_id,name) VALUES ($1,'Synthetic Team A') RETURNING id`, [orgA.id])).rows[0];
  const teamB = (await pool.query(`INSERT INTO ${name}.teams(org_id,name) VALUES ($1,'Synthetic Team B') RETURNING id`, [orgB.id])).rows[0];
  const passwordHash = await bcrypt.hash('synthetic-cross-org-password', 10);
  const counselorA = (await pool.query(`INSERT INTO ${name}.users(org_id,team_id,email,password_hash,full_name,role,is_active)
    VALUES ($1,NULL,'counselor.a@example.test',$2,'Counselor A','counselor',false) RETURNING id`, [orgA.id, passwordHash])).rows[0];
  const counselorB = (await pool.query(`INSERT INTO ${name}.users(org_id,team_id,email,password_hash,full_name,role,is_active)
    VALUES ($1,NULL,'counselor.b@example.test',$2,'Counselor B','counselor',false) RETURNING id`, [orgB.id, passwordHash])).rows[0];
  const insertRequest = (orgId, userId, requestedTeamId) => pool.query(`INSERT INTO ${name}.team_membership_requests
    (org_id,user_id,requested_team_id,status,expires_at)
    VALUES ($1,$2,$3,'pending',clock_timestamp()+interval '7 days')`, [orgId, userId, requestedTeamId]);

  await assert.rejects(insertRequest(orgA.id, counselorA.id, teamB.id), { code: '23503' });
  await assert.rejects(insertRequest(orgA.id, counselorB.id, teamA.id), { code: '23503' });
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.team_membership_requests`)).rows[0].count, 0);
});

test('registration migration preserves existing rows and applied migration ledger', async () => {
  const name = await schema();
  const migrationNames = (await readdir(migrationsDirectory)).filter((file) => /^\d{4}_.+\.sql$/.test(file)).sort();
  const registrationFiles = await Promise.all(migrationNames.map(async (file) => ({
    file, sql: await readFile(new URL(file, migrationsDirectory), 'utf8'),
  })));
  const registrationMigration = registrationFiles.find(({ sql }) => /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?team_membership_requests/i.test(sql));
  assert.ok(registrationMigration, 'an additive migration must create team_membership_requests');
  const previousNames = migrationNames.filter((file) => file < registrationMigration.file);
  const previousIds = previousNames.map((file) => file.slice(0, 4));
  const dir = await directory();
  for (const file of previousNames.filter((file) => file !== '0001_legacy_baseline.sql')) {
    await writeFile(dir + '/' + file, await readFile(new URL(file, migrationsDirectory), 'utf8'));
  }
  const options = { schema: name, directory: pathToFileURL(dir + '/') };

  assert.deepEqual(await runMigrations(pool, options), previousIds);
  const org = (await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic Existing Org') RETURNING id`)).rows[0];
  const team = (await pool.query(`INSERT INTO ${name}.teams(org_id,name) VALUES ($1,'Synthetic Existing Team') RETURNING id`, [org.id])).rows[0];
  const manager = (await pool.query(`INSERT INTO ${name}.users(org_id,team_id,email,password_hash,full_name,role)
    VALUES ($1,$2,'existing.manager@example.test',$3,'Existing Manager','manager') RETURNING id`,
  [org.id, team.id, await bcrypt.hash('synthetic-existing-manager-password', 10)])).rows[0];
  const ledgerBefore = (await pool.query(`SELECT version,name,checksum,applied_at FROM ${name}.schema_migrations ORDER BY version`)).rows;
  const userBefore = (await pool.query(`SELECT id,org_id,team_id,email,password_hash,full_name,role,is_active,created_at,updated_at
    FROM ${name}.users WHERE id=$1`, [manager.id])).rows[0];

  await writeFile(dir + '/' + registrationMigration.file, registrationMigration.sql);
  assert.deepEqual(await runMigrations(pool, options), [registrationMigration.file.slice(0, 4)]);
  assert.deepEqual((await pool.query(`SELECT version,name,checksum,applied_at FROM ${name}.schema_migrations
    WHERE version < $1 ORDER BY version`, [registrationMigration.file.slice(0, 4)])).rows, ledgerBefore);
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.schema_migrations`)).rows[0].count, ledgerBefore.length + 1);
  assert.deepEqual((await pool.query(`SELECT id,org_id,team_id,email,password_hash,full_name,role,is_active,created_at,updated_at
    FROM ${name}.users WHERE id=$1`, [manager.id])).rows[0], userBefore);
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.teams WHERE id=$1 AND org_id=$2`, [team.id, org.id])).rows[0].count, 1);
});

test('0015 cancellation migration follows 0014 and preserves schema/data history and pending uniqueness', async () => {
  const migrationNames = (await readdir(migrationsDirectory))
    .filter((file) => /^\d{4}_.+\.sql$/.test(file)).sort();
  const leadScopeIndex = migrationNames.indexOf('0014_lead_team_scope.sql');
  assert.notEqual(leadScopeIndex, -1, 'Feature 006 migration 0014 must exist');
  assert.equal(migrationNames[leadScopeIndex + 1], '0015_team_membership_request_cancellation.sql',
    'membership cancellation must be the next additive migration after Lead team scope');
  assert.equal(new Set(migrationNames.map((file) => file.slice(0, 4))).size, migrationNames.length,
    'migration versions must remain unique');

  const name = await schema();
  const dir = await directory();
  const priorMigrations = migrationNames.filter((file) => file <= '0014_lead_team_scope.sql');
  for (const file of priorMigrations.filter((file) => file !== '0001_legacy_baseline.sql')) {
    await writeFile(dir + '/' + file, await readFile(new URL(file, migrationsDirectory), 'utf8'));
  }
  const options = { schema: name, directory: pathToFileURL(dir + '/') };
  const priorIds = priorMigrations.map((file) => file.slice(0, 4));
  assert.deepEqual(await runMigrations(pool, options), priorIds);

  const org = (await pool.query(`INSERT INTO ${name}.organizations(name) VALUES ('Synthetic Cancellation Migration') RETURNING id`)).rows[0];
  const team = (await pool.query(`INSERT INTO ${name}.teams(org_id,name) VALUES ($1,'Synthetic Cancellation Team') RETURNING id`, [org.id])).rows[0];
  const counselor = (await pool.query(`INSERT INTO ${name}.users(org_id,team_id,email,password_hash,full_name,role,is_active)
    VALUES ($1,NULL,'cancel.migration@example.test',$2,'Cancellation Migration Counselor','counselor',false) RETURNING id`,
  [org.id, await bcrypt.hash('synthetic-cancellation-migration-password', 10)])).rows[0];
  const rejected = (await pool.query(`INSERT INTO ${name}.team_membership_requests
    (org_id,user_id,requested_team_id,status,decided_at,decided_by)
    VALUES ($1,$2,$3,'rejected',clock_timestamp(),$4) RETURNING *`, [org.id, counselor.id, team.id,
    (await pool.query(`INSERT INTO ${name}.users(org_id,team_id,email,password_hash,full_name,role)
      VALUES ($1,$2,'cancel.migration.manager@example.test',$3,'Cancellation Migration Manager','manager') RETURNING id`,
    [org.id, team.id, await bcrypt.hash('synthetic-cancellation-manager-password', 10)])).rows[0].id])).rows[0];
  const pending = (await pool.query(`INSERT INTO ${name}.team_membership_requests
    (org_id,user_id,requested_team_id,status,expires_at)
    VALUES ($1,$2,$3,'pending',clock_timestamp()+interval '7 days') RETURNING *`, [org.id, counselor.id, team.id])).rows[0];
  const ledgerBefore = (await pool.query(`SELECT version,name,checksum,applied_at FROM ${name}.schema_migrations ORDER BY version`)).rows;
  const historyBefore = (await pool.query(`SELECT id,org_id,user_id,requested_team_id,status,created_at,expires_at,decided_at,decided_by
    FROM ${name}.team_membership_requests WHERE user_id=$1 ORDER BY created_at,id`,
    [counselor.id])).rows;
  const userBefore = (await pool.query(`SELECT id,org_id,team_id,email,password_hash,full_name,role,is_active,created_at,updated_at
    FROM ${name}.users WHERE id=$1`, [counselor.id])).rows[0];

  const cancellationFile = '0015_team_membership_request_cancellation.sql';
  const cancellationSql = await readFile(new URL(cancellationFile, migrationsDirectory), 'utf8');
  await writeFile(dir + '/' + cancellationFile, cancellationSql);
  assert.deepEqual(await runMigrations(pool, options), ['0015']);
  assert.deepEqual((await pool.query(`SELECT version,name,checksum,applied_at FROM ${name}.schema_migrations
    WHERE version < '0015' ORDER BY version`)).rows, ledgerBefore,
  'existing migration ledger entries must remain unchanged');
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.schema_migrations`)).rows[0].count,
    ledgerBefore.length + 1);
  assert.deepEqual((await pool.query(`SELECT id,org_id,user_id,requested_team_id,status,created_at,expires_at,decided_at,decided_by
    FROM ${name}.team_membership_requests WHERE user_id=$1 ORDER BY created_at,id`,
    [counselor.id])).rows, historyBefore, 'existing request history must be preserved unchanged');
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.team_membership_requests
    WHERE user_id=$1 AND cancellation_reason IS NOT NULL`, [counselor.id])).rows[0].count, 0,
  'the additive cancellation column must not rewrite historical rows');
  assert.deepEqual((await pool.query(`SELECT id,org_id,team_id,email,password_hash,full_name,role,is_active,created_at,updated_at
    FROM ${name}.users WHERE id=$1`, [counselor.id])).rows[0], userBefore,
  'the existing Counselor account must be preserved unchanged');

  await pool.query(`UPDATE ${name}.team_membership_requests SET status='cancelled',cancellation_reason='team_disbanded',
    decided_at=clock_timestamp(),decided_by=NULL WHERE id=$1`, [pending.id]);
  const cancelled = (await pool.query(`SELECT status,cancellation_reason,decided_at,decided_by
    FROM ${name}.team_membership_requests WHERE id=$1`, [pending.id])).rows[0];
  assert.deepEqual(cancelled, {
    status: 'cancelled', cancellation_reason: 'team_disbanded', decided_by: null,
    decided_at: cancelled.decided_at,
  });
  assert.ok(cancelled.decided_at instanceof Date);
  assert.deepEqual((await pool.query(`SELECT status,decided_at,decided_by FROM ${name}.team_membership_requests WHERE id=$1`,
    [rejected.id])).rows[0], { status: 'rejected', decided_at: rejected.decided_at, decided_by: rejected.decided_by });

  await pool.query(`INSERT INTO ${name}.team_membership_requests
    (org_id,user_id,requested_team_id,status,expires_at)
    VALUES ($1,$2,$3,'pending',clock_timestamp()+interval '7 days')`, [org.id, counselor.id, team.id]);
  await assert.rejects(pool.query(`INSERT INTO ${name}.team_membership_requests
    (org_id,user_id,requested_team_id,status,expires_at)
    VALUES ($1,$2,$3,'pending',clock_timestamp()+interval '7 days')`, [org.id, counselor.id, team.id]), { code: '23505' });
  assert.equal((await pool.query(`SELECT count(*)::int count FROM ${name}.team_membership_requests
    WHERE user_id=$1 AND status='pending'`, [counselor.id])).rows[0].count, 1,
  'the partial unique pending-request constraint must remain effective');
});
