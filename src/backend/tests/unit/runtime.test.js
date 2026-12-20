import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createApp } from '../../src/app.js';
import { startServer } from '../../src/server.js';
import { pool } from '../../src/db/pool.js';

async function usingApp(readiness, run) {
  const server = createApp({ readiness }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  try { await run(`http://127.0.0.1:${server.address().port}`); }
  finally { await new Promise((resolve) => { server.close(resolve); server.closeAllConnections(); }); }
}
test('liveness alias, readiness and generated request IDs', async () => {
  await usingApp(async () => {}, async (base) => {
    for (const path of ['/api/health', '/api/health/live', '/api/health/ready']) {
      const res = await fetch(base + path, { headers: { 'X-Request-ID': 'client-private' } });
      assert.equal(res.status, 200); assert.deepEqual(await res.json(), { ok: true });
      assert.match(res.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
      assert.notEqual(res.headers.get('x-request-id'), 'client-private');
    }
  });
});
test('DB failure/timeout return sanitized unavailable while process stays live', async () => {
  for (const readiness of [async () => { throw new Error('postgres://secret@host/private'); }, () => new Promise(() => {})]) {
    await usingApp(readiness, async (base) => {
      const started = Date.now(); const res = await fetch(base + '/api/health/ready');
      assert.equal(res.status, 503); assert.equal((await res.json()).code, 'UNAVAILABLE');
      assert.ok(Date.now() - started < 1000);
      assert.equal((await fetch(base + '/api/health/live')).status, 200);
    });
  }
});
test('HTTP validation, auth, missing route and body limit use safe error envelopes/logs', async () => {
  const lines = []; const previous = console.log; console.log = (line) => lines.push(line);
  try {
    await usingApp(async () => {}, async (base) => {
      const cases = [
        ['/api/auth/login', 400, 'VALIDATION_ERROR', '{private'],
        ['/api/auth/login', 400, 'VALIDATION_ERROR', JSON.stringify({ email: 'contact-private', password: 'private' })],
        ['/api/auth/login', 413, 'PAYLOAD_TOO_LARGE', JSON.stringify({ email: 'private', blob: 'x'.repeat(1024 * 1024) })],
      ];
      for (const [path, status, code, body] of cases) {
        const res = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173', 'X-CSRF-Protection': '1' }, body });
        assert.equal(res.status, status); const data = await res.json(); assert.equal(data.code, code);
        assert.equal(data.requestId, res.headers.get('x-request-id')); assert.ok(!JSON.stringify(data).includes('private'));
      }
      const noAuth = await fetch(base + '/api/leads'); assert.equal(noAuth.status, 401);
      assert.equal((await noAuth.json()).code, 'UNAUTHENTICATED');
      const missing = await fetch(base + '/missing?email=contact-private'); assert.equal(missing.status, 404);
      assert.equal((await missing.json()).code, 'NOT_FOUND');
    });
    assert.ok(lines.length > 0); assert.ok(!lines.join('').includes('private'));
  } finally { console.log = previous; }
});
test('server shutdown drains HTTP, ends pool once, and is idempotent', async () => {
  let ended = 0;
  const runtime = await startServer({ application: createApp({ readiness: async () => {} }),
    port: 0, dbPool: { end: async () => { ended++; } }, shutdownTimeoutMs: 100 });
  await Promise.all([runtime.shutdown(), runtime.shutdown()]);
  assert.equal(ended, 1); assert.equal(runtime.server.listening, false);
});
test('shutdown deadline bounds an unresponsive pool', async () => {
  const runtime = await startServer({ port: 0, dbPool: { end: () => new Promise(() => {}) }, shutdownTimeoutMs: 50 });
  await assert.rejects(runtime.shutdown(), /Shutdown deadline exceeded/);
  assert.equal(runtime.server.listening, false);
});
test('listen failure closes pool', async () => {
  const occupied = createApp({ readiness: async () => {} }).listen(0);
  await new Promise((resolve) => occupied.once('listening', resolve)); let ended = 0;
  try {
    await assert.rejects(startServer({ port: occupied.address().port, dbPool: { end: async () => { ended++; } } }), { code: 'EADDRINUSE' });
    assert.equal(ended, 1);
  } finally { await new Promise((resolve) => occupied.close(resolve)); }
});
test('missing secret fails process startup without revealing config values', async () => {
  const result = await new Promise((resolve) => {
    const child = spawn(process.execPath, ['src/server.js'], { env: { ...process.env, JWT_SECRET: '' } });
    let out = ''; child.stdout.on('data', (s) => out += s); child.stderr.on('data', (s) => out += s);
    child.on('close', (code) => resolve({ code, out }));
  });
  assert.notEqual(result.code, 0); assert.match(result.out, /JWT_SECRET/);
  assert.ok(!result.out.includes(process.env.DATABASE_URL));
});
test('shutdown signal handler drains the actual server process and exits cleanly', async () => {
  const reserved = createApp({ readiness: async () => {} }).listen(0);
  await new Promise((resolve) => reserved.once('listening', resolve));
  const port = reserved.address().port;
  await new Promise((resolve) => reserved.close(resolve));
  const useWindowsBridge = process.platform === 'win32';
  const preload = new URL('../helpers/windows-shutdown-signal.js', import.meta.url).href;
  const args = [...(useWindowsBridge ? ['--import', preload] : []), 'src/server.js'];
  const child = spawn(process.execPath, args, { env: { ...process.env, PORT: String(port) },
    windowsHide: true, stdio: ['ignore', 'pipe', 'pipe', ...(useWindowsBridge ? ['ipc'] : [])] });
  let output = ''; let signaled = false;
  const deadline = setTimeout(() => child.kill('SIGKILL'), 5000);
  try {
    const result = await new Promise((resolve, reject) => {
      child.on('error', reject);
      child.stdout.on('data', (part) => {
        output += part;
        if (!signaled && output.includes('server_started')) {
          signaled = true;
          if (useWindowsBridge) child.send('runtime-test:SIGTERM', (error) => { if (error) reject(error); });
          else if (!child.kill('SIGTERM')) reject(new Error('Failed to deliver SIGTERM to the test process'));
        }
      });
      child.on('close', (code, signal) => resolve({ code, signal }));
    });
    assert.equal(result.code, 0); assert.equal(result.signal, null); assert.match(output, /server_stopped/);
  } finally {
    clearTimeout(deadline);
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
  }
});
test.after(() => pool.end());
