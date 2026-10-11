import test from 'node:test';
import assert from 'node:assert/strict';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase, validateTestTarget } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture, cookieHeaders } from '../helpers/http.js';

test.before(async () => { await assertTestDatabase(pool); await runMigrations(pool); });
test.after(() => pool.end());
test('real DB health, synthetic login/private request and fixture cleanup', async () => {
  const before = (await pool.query('SELECT count(*)::int count FROM organizations')).rows[0].count;
  const fixture = await staffFixture(pool); const http = await requestApp();
  try {
    assert.equal((await http.request('/api/health/ready')).status, 200);
    const denied = await http.request('/api/leads'); assert.equal(denied.status, 401);
    assert.equal(denied.data.code, 'UNAUTHENTICATED');
    const wrong = await http.request('/api/auth/login', { method: 'POST', headers: cookieHeaders, body: { email: fixture.users.counselorA.email, password: 'wrong-synthetic' } });
    assert.equal(wrong.status, 401);
    const inactive = await http.request('/api/auth/login', { method: 'POST', headers: cookieHeaders, body: { email: fixture.users.inactiveCounselor.email, password: fixture.password } });
    assert.equal(inactive.status, 401);
    const token = await loginFixture(http, fixture);
    const identity = await http.request('/api/auth/me', { token });
    assert.equal(identity.status, 200); assert.equal(identity.data.id, fixture.users.counselorA.id);
    assert.ok(!JSON.stringify(identity.data).includes('password'));
    const leads = await http.request('/api/leads', { token }); assert.equal(leads.status, 200); assert.deepEqual(leads.data.data, []);
    const audit = await http.request('/api/audit-logs', { token }); assert.equal(audit.status, 403);
    assert.equal(audit.data.code, 'FORBIDDEN');
    assert.equal((await http.request('/missing')).status, 404);
  } finally { await http.close(); await fixture.cleanup(); }
  assert.equal((await pool.query('SELECT count(*)::int count FROM organizations')).rows[0].count, before);
  assert.equal((await pool.query('SELECT count(*)::int count FROM refresh_tokens WHERE user_id=$1', [fixture.users.counselorA.id])).rows[0].count, 0);
});
test('database marker mismatch rejects destructive fixture access', async () => {
  const database = validateTestTarget(process.env);
  await pool.query(`COMMENT ON DATABASE "${database}" IS 'wrong-marker'`);
  try { await assert.rejects(assertTestDatabase(pool), /marker mismatch/); }
  finally { await pool.query(`COMMENT ON DATABASE "${database}" IS 'nexus-crm:isolated-test:v1'`); }
});
