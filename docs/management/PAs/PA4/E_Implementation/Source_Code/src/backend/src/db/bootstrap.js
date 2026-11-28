import { pool } from './pool.js';
import { bootstrapAdmin } from './bootstrap-service.js';
import { log } from '../utils/logger.js';

try {
  if (process.argv.length > 2) throw new Error('Bootstrap does not accept arguments');
  console.log(await bootstrapAdmin(pool) ? 'Initial administrator created' : 'Initial administrator already exists; unchanged');
} catch {
  log('bootstrap_failed', {}, console.error);
  process.exitCode = 1;
} finally { await pool.end(); }
