import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTestTarget } from '../helpers/guard.js';
const url = 'postgres://synthetic:synthetic@127.0.0.1/nexus_crm_test';
const valid = { NODE_ENV: 'test', TEST_DATABASE_URL: url, DATABASE_URL: url };
test('test guard accepts only explicit identical loopback *_test target', () => {
  assert.equal(validateTestTarget(valid), 'nexus_crm_test');
  for (const data of [{}, { ...valid, NODE_ENV: 'production' }, { ...valid, DATABASE_URL: url + 'other' },
    ...['postgres://private@remote/nexus_crm_test', 'postgres://private@localhost/edu_crm',
      'postgres://private@localhost/nexus_crm_test?options=-csearch_path=public', 'https://localhost/nexus_crm_test']
      .map((bad) => ({ ...valid, TEST_DATABASE_URL: bad, DATABASE_URL: bad }))]) {
    assert.throws(() => validateTestTarget(data));
  }
});
