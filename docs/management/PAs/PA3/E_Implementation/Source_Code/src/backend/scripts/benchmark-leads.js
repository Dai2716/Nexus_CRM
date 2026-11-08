import { randomUUID } from 'node:crypto';

process.env.NODE_ENV ??= 'test';
process.env.DATABASE_URL ??= process.env.TEST_DATABASE_URL;
process.env.JWT_SECRET ??= 'synthetic-benchmark-secret-at-least-32-characters';
const [{ pool }, { runMigrations }, { staffFixture }, { requestApp, loginFixture }, { assertTestDatabase }] = await Promise.all([
  import('../src/db/pool.js'), import('../src/db/migration-runner.js'), import('../tests/helpers/fixtures.js'),
  import('../tests/helpers/http.js'), import('../tests/helpers/guard.js'),
]);

const seededLeadCount = Number(process.env.BENCHMARK_LEAD_COUNT ?? 1000);
const sampleCount = Number(process.env.BENCHMARK_SAMPLE_COUNT ?? 25);
if (!Number.isSafeInteger(seededLeadCount) || seededLeadCount < 1000 ||
    !Number.isSafeInteger(sampleCount) || sampleCount < 5) {
  throw new Error('Benchmark requires at least 1,000 seeded leads and 5 measured samples');
}

let fixture;
let http;
try {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool);
  await pool.query(`INSERT INTO leads(org_id,full_name,phone,email,source,owner_id,created_by,status)
    SELECT $1, 'Synthetic Benchmark ' || n,
      '+849' || lpad(n::text,8,'0'), 'bench-' || n || '@example.test', 'Website', $2, $3, 'new'
    FROM generate_series(1,$4::int) AS n`,
  [fixture.orgId, fixture.users.counselorA.id, fixture.users.counselorA.id, seededLeadCount]);

  http = await requestApp();
  const token = await loginFixture(http, fixture, 'counselorA');
  const measure = async (label, operation) => {
    const samples = [];
    for (let i = 0; i < sampleCount; i += 1) {
      const started = performance.now();
      const result = await operation(i);
      if (result.status < 200 || result.status >= 300) {
        throw new Error(`${label} sample ${i + 1} returned ${result.status}`);
      }
      samples.push(performance.now() - started);
    }
    samples.sort((a, b) => a - b);
    return {
      samples: samples.length,
      median_ms: Number(samples[Math.floor(samples.length / 2)].toFixed(2)),
      p95_ms: Number(samples[Math.ceil(samples.length * 0.95) - 1].toFixed(2)),
      max_ms: Number(samples.at(-1).toFixed(2)),
    };
  };

  const list = await measure('list', () => http.request('/api/leads?limit=100', { token }));
  const create = await measure('create', (index) => http.request('/api/leads', {
    method: 'POST', token,
    body: {
      full_name: `Synthetic Create Benchmark ${randomUUID()}`,
      phone: `+848${String(10000000 + index).slice(-8)}`,
      email: `${randomUUID()}@example.test`, source: 'Website', course_ids: [],
    },
  }));
  const output = {
    environment: {
      node: process.version,
      platform: process.platform,
      database: 'PostgreSQL 16, isolated disposable Docker test database',
      seeded_active_leads_before_measurement: seededLeadCount,
      measured_creates: sampleCount,
      measured_lists: sampleCount,
      method: 'Sequential real HTTP requests; elapsed time includes client-side request/JSON response handling; no concurrent load.',
    },
    thresholds_ms: { create: 2000, list: 2000 },
    create,
    list,
    meets_thresholds: create.p95_ms <= 2000 && list.p95_ms <= 2000,
  };
  process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
} finally {
  if (http) await http.close();
  if (fixture) await fixture.cleanup();
  await pool.end();
}
