import { pool } from './pool.js';
import { seedDemo } from './seed-service.js';
import { log } from '../utils/logger.js';

try { console.log(await seedDemo(pool) ? 'Synthetic demo seeded' : 'Demo accounts already exist; unchanged'); }
catch (error) {
  if (error.message.startsWith('Demo seed requires')) console.error(error.message);
  else log('seed_failed');
  process.exitCode = 1;
}
finally { await pool.end(); }
