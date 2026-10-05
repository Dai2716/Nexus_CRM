import test from 'node:test';
import assert from 'node:assert/strict';
import { cookieOptions } from '../../src/modules/auth/auth.security.js';

test('refresh cookies are secure on deployment and clear with identical scope/security attributes', () => {
  for (const [nodeEnv, clientOrigin, secure] of [
    ['development','http://localhost:5173',false], ['test','http://127.0.0.1:5173',false],
    ['production','http://localhost:5173',true], ['development','https://crm.example.test',true],
    ['development','http://crm.example.test',true],
  ]) {
    const options = cookieOptions({ nodeEnv, clientOrigin });
    assert.deepEqual(options, { httpOnly: true, sameSite: 'lax', path: '/api/auth', secure });
  }
});
