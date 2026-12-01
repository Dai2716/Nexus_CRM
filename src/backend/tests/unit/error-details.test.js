import test from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler } from '../../src/middleware/error.js';
import { HttpError } from '../../src/utils/errors.js';

function respond(error) {
  const result = {};
  const res = { headersSent: false, status(value) { result.status = value; return this; }, json(body) { result.body = body; } };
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

test('unexpected values and unlisted codes expose no details', () => {
  for (const details of [{ code: 'INSUFFICIENT_LEARNING_PROFILE', missing: ['private'] },
    { code: 'HIDE_CONFIRMATION_REQUIRED', affected_intakes: 'private' }, { code: 'OTHER_CODE', occupancy: 1 }]) {
    assert.equal(respond(new HttpError(409, 'x', details)).body.details, undefined);
  }
});
