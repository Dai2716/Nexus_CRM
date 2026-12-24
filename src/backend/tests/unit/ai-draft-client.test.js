import test from 'node:test';
import assert from 'node:assert/strict';
import { withDraftDeadline } from '../../../frontend/src/api/draftDeadline.js';

test('F09 browser deadline bounds a non-cooperating transport/refresh and aborts its original signal', async () => {
  let signal;
  const started = performance.now();
  await assert.rejects(withDraftDeadline((value) => { signal = value; return new Promise(() => {}); }, { timeout: 30 }),
    (error) => error.code === 'CLIENT_TIMEOUT');
  assert.ok(signal.aborted);
  assert.ok(performance.now() - started < 500);
});

test('F09 browser disposal aborts pending work; an already-aborted interaction never dispatches', async () => {
  const controller = new AbortController();
  let dispatched = 0;
  controller.abort();
  await assert.rejects(withDraftDeadline(() => { dispatched += 1; }, { signal: controller.signal }),
    (error) => error.code === 'ERR_CANCELED');
  assert.equal(dispatched, 0);
  const active = new AbortController();
  const result = withDraftDeadline(() => new Promise(() => {}), { signal: active.signal });
  active.abort();
  await assert.rejects(result, (error) => error.code === 'ERR_CANCELED');
});

test('F09 browser late completion cannot replace timeout; a new request has an independent budget', async () => {
  let resolveOld;
  await assert.rejects(withDraftDeadline(() => new Promise((resolve) => { resolveOld = resolve; }), { timeout: 15 }),
    (error) => error.code === 'CLIENT_TIMEOUT');
  resolveOld('old draft');
  assert.equal(await withDraftDeadline(async () => 'new draft'), 'new draft');
});
