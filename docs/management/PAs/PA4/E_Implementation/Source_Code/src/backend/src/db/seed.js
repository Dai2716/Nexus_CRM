import { pool } from './pool.js';
import { seedDemo } from './seed-service.js';
import { log } from '../utils/logger.js';

const resetDemo = process.argv.includes('--reset-demo');
try {
  const seeded = await seedDemo(pool, { resetDemo });
  console.log(resetDemo
    ? 'Synthetic demo leads reset and seeded'
    : seeded ? 'Synthetic demo seeded' : 'Demo accounts and lead fixtures already exist; unchanged');
}
catch (error) {
  const safeMessages = [
    'Demo seed requires', 'Partial/conflicting demo accounts', 'Existing organization;',
    'Multiple organizations;', 'Demo lead fixture contact collision;', 'DEMO-COURSE already belongs',
  ];
  if (safeMessages.some((prefix) => error.message.startsWith(prefix))) console.error(error.message);
  else log('seed_failed');
  process.exitCode = 1;
}
finally { await pool.end(); }
