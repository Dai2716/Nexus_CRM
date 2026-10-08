export const TEST_MARKER = 'nexus-crm:isolated-test:v1';

export function validateTestTarget(values) {
  if (values.NODE_ENV !== 'test' || !values.TEST_DATABASE_URL || values.DATABASE_URL !== values.TEST_DATABASE_URL) {
    throw new Error('Tests require NODE_ENV=test and DATABASE_URL identical to TEST_DATABASE_URL');
  }
  let url;
  try { url = new URL(values.TEST_DATABASE_URL); } catch { throw new Error('Invalid test database configuration'); }
  const database = decodeURIComponent(url.pathname.slice(1));
  if (!['postgres:', 'postgresql:'].includes(url.protocol) ||
    !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
    !/^[a-z][a-z0-9_]*_test$/.test(database) || url.search || url.hash) {
    throw new Error('Test target must be loopback PostgreSQL with explicit *_test database and no URL query');
  }
  return database;
}

export async function assertTestDatabase(pool, values = process.env) {
  const expected = validateTestTarget(values);
  const { rows: [identity] } = await pool.query(`SELECT current_database() AS name,
    shobj_description(oid,'pg_database') AS marker FROM pg_database WHERE datname=current_database()`);
  if (!identity || identity.name !== expected || identity.marker !== TEST_MARKER) {
    throw new Error('Database identity/isolated-test marker mismatch; refuse fixture operations');
  }
}
