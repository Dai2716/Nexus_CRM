import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';

process.env.NODE_ENV ??= 'test';
process.env.DATABASE_URL ??= process.env.TEST_DATABASE_URL;
process.env.JWT_SECRET ??= 'synthetic-benchmark-secret-at-least-32-characters';
const [{ pool }, { runMigrations }, { staffFixture }, { requestApp, loginFixture }, { assertTestDatabase }] = await Promise.all([
  import('../src/db/pool.js'), import('../src/db/migration-runner.js'), import('../tests/helpers/fixtures.js'),
  import('../tests/helpers/http.js'), import('../tests/helpers/guard.js'),
]);

const backgroundLeadCount = 1000;
const batchSize = 50;
const sampleCount = 10;
let fixture;
let http;
try {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool);
  const { rows: [newOwner] } = await pool.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role)
    VALUES ($1,$2,$3,$4,'Synthetic Benchmark Assignee','counselor') RETURNING id`,
  [fixture.orgId, fixture.teams[0], `bulk-benchmark-${randomUUID()}@example.test`, await bcrypt.hash(fixture.password, 10)]);
  await pool.query(`INSERT INTO leads(org_id,full_name,phone,email,source,owner_id,created_by,status)
    SELECT $1, 'Synthetic Bulk Background ' || n,
      '+848' || lpad(n::text,8,'0'), 'bulk-background-' || n || '@example.test', 'Website', $2, $2, 'new'
    FROM generate_series(1,$3::int) AS n`, [fixture.orgId, fixture.users.counselorA.id, backgroundLeadCount]);

  http = await requestApp();
  const token = await loginFixture(http, fixture, 'manager');
  const samples = [];
  let persistenceVerified = 0;
  for (let sample = 0; sample < sampleCount; sample += 1) {
    const { rows: leads } = await pool.query(`INSERT INTO leads(org_id,full_name,phone,email,source,owner_id,created_by,status)
      SELECT $1, 'Synthetic Bulk Sample ' || $4 || '-' || n,
        '+847' || lpad(($4::int * $3::int + n)::text,8,'0'),
        'bulk-sample-' || $4 || '-' || n || '@example.test', 'Website', $2, $2, 'new'
      FROM generate_series(1,$3::int) AS n RETURNING id,version`,
    [fixture.orgId, fixture.users.counselorA.id, batchSize, sample + 1]);
    const started = performance.now();
    const result = await http.request('/api/leads/assignments', {
      method: 'POST', token,
      body: {
        owner_id: newOwner.id,
        leads: leads.map(({ id, version }) => ({ id, expected_version: version })),
        note: 'Synthetic bulk performance handover',
      },
    });
    const elapsed = performance.now() - started;
    if (result.status !== 200 || result.data.data?.length !== batchSize ||
        (result.data.notification_delivery?.delivered ?? 0) !== batchSize) {
      throw new Error(`Bulk sample ${sample + 1} failed (${result.status}): ${JSON.stringify(result.data)}`);
    }
    const { rows: [persisted] } = await pool.query(`SELECT
      (SELECT count(*)::int FROM leads WHERE id=ANY($2::uuid[]) AND owner_id=$3 AND version=2) AS updated_leads,
      (SELECT count(*)::int FROM lead_assignment_history WHERE org_id=$1 AND bulk_operation_id=$4) AS history_events,
      (SELECT count(*)::int FROM audit_logs WHERE org_id=$1 AND action='assign'
        AND changes->>'bulkOperationId'=$4::text) AS audit_events,
      (SELECT count(*)::int FROM notification_outbox WHERE org_id=$1
        AND payload->>'bulkOperationId'=$4::text AND status='delivered') AS delivered_outbox,
      (SELECT count(*)::int FROM notifications n JOIN notification_outbox o
        ON o.org_id=n.org_id AND o.id=n.source_outbox_id
        WHERE o.org_id=$1 AND o.payload->>'bulkOperationId'=$4::text) AS delivered_notifications`,
    [fixture.orgId, leads.map(({ id }) => id), newOwner.id, result.data.bulkOperationId]);
    if (Object.values(persisted).some((count) => count !== batchSize)) {
      throw new Error(`Persistence verification failed for sample ${sample + 1}: ${JSON.stringify(persisted)}`);
    }
    persistenceVerified += 1;
    samples.push(elapsed);
  }

  samples.sort((a, b) => a - b);
  const output = {
    environment: {
      node: process.version,
      platform: process.platform,
      database: 'PostgreSQL 16, isolated disposable Docker test database',
      background_active_leads: backgroundLeadCount,
      leads_per_bulk_request: batchSize,
      measured_samples: sampleCount,
      persisted_batches_verified: persistenceVerified,
      per_batch_persistence_checks: ['50 updated lead owners and versions', '50 assignment-history events', '50 audit events', '50 delivered outbox rows', '50 in-app notifications'],
      method: 'Sequential real HTTP bulk assignment requests; timer includes authorization, transaction, history/audit, post-commit notification delivery and JSON response; no concurrent load.',
    },
    threshold_ms: 1000,
    median_ms: Number(samples[Math.floor(samples.length / 2)].toFixed(2)),
    p95_ms: Number(samples[Math.ceil(samples.length * 0.95) - 1].toFixed(2)),
    max_ms: Number(samples.at(-1).toFixed(2)),
  };
  output.meets_threshold = output.p95_ms <= output.threshold_ms;
  output.measured_at_utc = new Date().toISOString();
  const reportPath = resolve(process.env.BENCHMARK_OUTPUT_PATH ?? resolve(
    dirname(fileURLToPath(import.meta.url)),
    '../../../docs/management/PAs/PA3/E_Implementation/Evidence/bulk-assignment-benchmark.json'));
  await mkdir(dirname(reportPath), { recursive: true });
  await writeFile(reportPath, `${JSON.stringify(output, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
} finally {
  if (http) await http.close();
  if (fixture) await fixture.cleanup();
  await pool.end();
}
