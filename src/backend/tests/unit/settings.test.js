import test from 'node:test';
import assert from 'node:assert/strict';
import { readEnv } from '../../src/config/settings.js';
import { log } from '../../src/utils/logger.js';

const valid = { DATABASE_URL: 'postgres://test:synthetic@localhost/edu_test', JWT_SECRET: 's'.repeat(40) };
test('configuration parses valid defaults and numeric bounds', () => {
  const settings = readEnv(valid);
  assert.equal(settings.port, 4000); assert.equal(settings.nodeEnv, 'development');
  assert.equal(settings.anthropicKey, undefined); assert.equal(settings.dbTimeoutMs, 2000);
  assert.ok(Object.isFrozen(settings));
});
test('missing/unsafe config reports names without supplied values', () => {
  for (const [name, value] of [['DATABASE_URL', 'secret://private'], ['JWT_SECRET', 'change-me'],
    ['PORT', '-1'], ['PORT', '1.5'], ['NODE_ENV', 'private-mode'], ['CLIENT_ORIGIN', 'https://secret.example/path'],
    ['DB_POOL_MAX', '0'], ['DB_TIMEOUT_MS', '1'], ['SHUTDOWN_TIMEOUT_MS', '0']]) {
    assert.throws(() => readEnv({ ...valid, [name]: value }), (error) =>
      error.message.includes(name) && !error.message.includes(value));
  }
  assert.throws(() => readEnv({}), /DATABASE_URL, JWT_SECRET/);
});
test('operational logger omits request bodies, URLs, cookies, credentials and errors', () => {
  let line;
  log('request_failed', { status: 500, password: 'private', url: '/?contact=private',
    headers: { cookie: 'private' }, error: new Error('private'), body: { email: 'private' } }, (s) => { line = s; });
  assert.deepEqual(JSON.parse(line), { event: 'request_failed', status: 500 });
  assert.ok(!line.includes('private'));
});
