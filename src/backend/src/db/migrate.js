import { pool } from './pool.js';
import { runMigrations } from './migration-runner.js';
import { log } from '../utils/logger.js';

try {
  if (process.argv.slice(2).some((arg) => arg !== '--baseline-existing')) throw new Error('Unknown migration argument');
  const versions = await runMigrations(pool, { baselineExisting: process.argv.includes('--baseline-existing') });
  console.log(`Migrations complete: ${versions.length ? versions.join(', ') : 'already current'}`);
} catch (error) {
  // Only runner-owned safe instructions; raw pg errors may contain credentials/row values.
  if (/^(Unversioned schema|Legacy schema incompatible|Applied migration|Out-of-order|Unknown migration|Destructive migration|Invalid migration|Duplicate migration)/.test(error.message)) console.error(error.message);
  else log('migration_failed');
  process.exitCode = 1;
} finally { await pool.end(); }
