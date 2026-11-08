import { spawn } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import { validateTestTarget } from './helpers/guard.js';

const mode = process.argv[2];
if (!['unit', 'integration'].includes(mode)) throw new Error('Choose unit or integration tests');
const values = { ...process.env, NODE_ENV: 'test',
  JWT_SECRET: 'synthetic-test-secret-at-least-32-characters', ANTHROPIC_API_KEY: '', DB_TIMEOUT_MS: '100' };
if (mode === 'unit') values.DATABASE_URL = 'postgres://unit:synthetic@127.0.0.1:9/nexus_unit_test';
else {
  if (!values.TEST_DATABASE_URL || (values.DATABASE_URL && values.DATABASE_URL !== values.TEST_DATABASE_URL)) {
    throw new Error('Set TEST_DATABASE_URL; DATABASE_URL must be absent or identical');
  }
  values.DATABASE_URL = values.TEST_DATABASE_URL; values.DB_TIMEOUT_MS = '2000';
  validateTestTarget(values); // fail before importing app/migration/fixture code
}
const files = (await readdir(new URL(`./${mode}/`, import.meta.url)))
  .filter((name) => name.endsWith('.test.js')).sort().map((name) => `tests/${mode}/${name}`);
const child = spawn(process.execPath, ['--test', '--test-concurrency=1', ...files], { env: values, stdio: 'inherit' });
child.on('error', () => { process.exitCode = 1; });
child.on('exit', (code) => { process.exitCode = code ?? 1; });
