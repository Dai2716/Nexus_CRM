import test from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler } from '../../src/middleware/error.js';
import { HttpError } from '../../src/utils/errors.js';

function respond(error) {
  const result = {};
  const res = { headersSent: false, set(key, value) { (result.headers ||= {})[key] = value; return this; },
    status(value) { result.status = value; return this; }, json(body) { result.body = body; } };
  errorHandler(error, { requestId: 'r', path: '/' }, res, () => {});
  return result;
}

test('422 keeps its status and lists only known missing inputs', () => {
  const result = respond(new HttpError(422, 'private', { code: 'INSUFFICIENT_LEARNING_PROFILE', missing: ['assessed_level'], phone: 'private' }));
  assert.equal(result.status, 422);
  assert.equal(result.body.code, 'INSUFFICIENT_LEARNING_PROFILE');
  assert.deepEqual(result.body.details, { missing: ['assessed_level'] });
  assert.ok(!JSON.stringify(result.body).includes('private'));
});

test('F09 errors expose bounded quota metadata and Retry-After without submitted content', () => {
  const result = respond(new HttpError(429, 'private-sentinel', { code: 'AI_QUOTA_EXCEEDED', limit: 10,
    remaining: 0, resetsAt: '2030-01-01T00:00:00Z', retryAfterSeconds: 60, body: 'private-sentinel' }));
  assert.equal(result.headers['Retry-After'], '60');
  assert.deepEqual(result.body.details, { limit: 10, remaining: 0, resetsAt: '2030-01-01T00:00:00Z', retryAfterSeconds: 60 });
  assert.doesNotMatch(JSON.stringify(result), /private-sentinel/);
  const invalid = respond(new HttpError(503, 'x', { code: 'AI_UNAVAILABLE', limit: 11, remaining: -1,
    resetsAt: 'invalid-sentinel', retryAfterSeconds: 3601 }));
  assert.equal(invalid.body.details, undefined);
});

test('unexpected values and unlisted codes expose no details', () => {
  for (const details of [{ code: 'INSUFFICIENT_LEARNING_PROFILE', missing: ['private'] },
    { code: 'HIDE_CONFIRMATION_REQUIRED', affected_intakes: 'private' }, { code: 'OTHER_CODE', occupancy: 1 }]) {
    assert.equal(respond(new HttpError(409, 'x', details)).body.details, undefined);
  }
});
