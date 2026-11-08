import { readdir, readFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';

export const migrationsDirectory = new URL('./migrations/', import.meta.url);
const identifier = (name) => {
  if (!/^[a-z][a-z0-9_]*$/.test(name)) throw new Error('Invalid migration schema identifier');
  return `"${name}"`;
};

async function migrationFiles(directory) {
  const names = (await readdir(directory)).filter((name) => name.endsWith('.sql')).sort();
  if (!names.length || names.some((name) => !/^\d{4}_[a-z0-9_]+\.sql$/.test(name))) throw new Error('Invalid migration filenames');
  const files = await Promise.all(names.map(async (name) => {
    const sql = await readFile(new URL(name, directory), 'utf8');
    // No automatic destructive migration path; use a separately reviewed data migration instead.
    if (/\b(?:DROP\s+(?:TABLE|SCHEMA|DATABASE)|TRUNCATE)\b/i.test(sql)) throw new Error('Destructive migration is not supported');
    return { version: name.slice(0, 4), name, sql, checksum: createHash('sha256').update(sql).digest('hex') };
  }));
  if (new Set(files.map((file) => file.version)).size !== files.length) throw new Error('Duplicate migration version');
  return files;
}

async function schemaShape(client, schema) {
  const columns = await client.query(`SELECT c.table_name, c.column_name, c.data_type,
    c.udt_name, c.is_nullable, c.column_default, c.numeric_precision, c.numeric_scale
    FROM information_schema.columns c WHERE c.table_schema=$1 AND c.table_name <> 'schema_migrations'
    ORDER BY c.table_name,c.ordinal_position`, [schema]);
  const constraints = await client.query(`SELECT t.relname AS table_name, c.conname,
    c.contype, pg_get_constraintdef(c.oid) AS definition FROM pg_constraint c
    JOIN pg_class t ON t.oid=c.conrelid JOIN pg_namespace n ON n.oid=t.relnamespace
    WHERE n.nspname=$1 AND t.relname <> 'schema_migrations' ORDER BY t.relname,c.conname`, [schema]);
  const indexes = await client.query(`SELECT tablename,indexname,indexdef FROM pg_indexes
    WHERE schemaname=$1 AND tablename <> 'schema_migrations' ORDER BY tablename,indexname`, [schema]);
  const normalize = (rows) => JSON.stringify(rows.map((row) => Object.fromEntries(Object.entries(row).map(([key, value]) =>
    [key, typeof value === 'string' ? value.replaceAll(`"${schema}".`, '').replaceAll(`${schema}.`, '') : value]))));
  return { columns: normalize(columns.rows), constraints: normalize(constraints.rows), indexes: normalize(indexes.rows) };
}

async function assertLegacyCompatible(client, schema, baseline) {
  const expectedSchema = `nexus_baseline_${randomUUID().replaceAll('-', '')}`;
  const expected = identifier(expectedSchema);
  await client.query(`CREATE SCHEMA ${expected}`);
  await client.query(`SET LOCAL search_path TO ${expected}, public`);
  await client.query(baseline.sql);
  const expectedShape = await schemaShape(client, expectedSchema);
  const actualShape = await schemaShape(client, schema);
  for (const key of Object.keys(expectedShape)) {
    if (expectedShape[key] !== actualShape[key]) throw new Error(`Legacy schema incompatible: ${key}; review migration before adopting`);
  }
  await client.query(`DROP SCHEMA ${expected} CASCADE`); // only this newly-created validation schema
  await client.query(`SET LOCAL search_path TO ${identifier(schema)}, public`);
}

export async function runMigrations(dbPool, { directory = migrationsDirectory, schema = 'public', baselineExisting = false } = {}) {
  const target = identifier(schema);
  const files = await migrationFiles(directory);
  const client = await dbPool.connect();
  let locked = false;
  try {
    await client.query('SELECT pg_advisory_lock(hashtext($1))', [`nexus_crm_migrations:${schema}`]);
    locked = true;
    await client.query(`CREATE TABLE IF NOT EXISTS ${target}.schema_migrations (
      version text PRIMARY KEY, name text NOT NULL, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())`);
    const { rows: applied } = await client.query(`SELECT version,name,checksum FROM ${target}.schema_migrations ORDER BY version`);
    for (const row of applied) {
      const file = files.find((candidate) => candidate.version === row.version);
      if (!file || row.name !== file.name || row.checksum !== file.checksum) throw new Error('Applied migration missing or changed; restore the immutable file');
    }
    if (applied.length && files.some((file) => !applied.some((row) => row.version === file.version) && file.version < applied.at(-1).version)) {
      throw new Error('Out-of-order migration; add a later version');
    }
    const existing = await client.query(`SELECT tablename FROM pg_tables WHERE schemaname=$1 AND tablename <> 'schema_migrations'`, [schema]);
    const legacy = applied.length === 0 && existing.rows.length > 0;
    if (legacy && !baselineExisting) throw new Error('Unversioned schema found; review and use --baseline-existing explicitly');
    const completed = [];
    for (const file of files) {
      if (applied.some((row) => row.version === file.version)) continue;
      await client.query('BEGIN');
      try {
        await client.query(`SET LOCAL search_path TO ${target}, public`);
        if (legacy && file === files[0]) await assertLegacyCompatible(client, schema, file);
        else await client.query(file.sql);
        await client.query(`INSERT INTO ${target}.schema_migrations(version,name,checksum) VALUES ($1,$2,$3)`, [file.version, file.name, file.checksum]);
        await client.query('COMMIT'); completed.push(file.version);
      } catch (error) { await client.query('ROLLBACK'); throw error; }
    }
    return completed;
  } finally {
    if (locked) { try { await client.query('SELECT pg_advisory_unlock(hashtext($1))', [`nexus_crm_migrations:${schema}`]); } catch { /* connection release below */ } }
    client.release();
  }
}
