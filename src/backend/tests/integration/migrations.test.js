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
