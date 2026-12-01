import pg from 'pg';
import { env } from '../config/env.js';
import { log } from '../utils/logger.js';

// Keep calendar dates as YYYY-MM-DD. The default local-midnight Date moves back one day in JSON east of UTC.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

export const pool = new pg.Pool({ connectionString: env.databaseUrl, max: env.poolMax,
  connectionTimeoutMillis: env.dbTimeoutMs, idleTimeoutMillis: 10000 });
pool.on('error', (error) => log('db_idle_error', {
  errorCode: typeof error.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(error.code) ? error.code : undefined,
}));
export const query = (text, params) => pool.query(text, params);
export const checkReady = () => pool.query({ text: 'SELECT 1', query_timeout: env.dbTimeoutMs });

export async function tx(fn, { isolation = 'READ COMMITTED', readOnly = false } = {}) {
  if (!['READ COMMITTED','REPEATABLE READ','SERIALIZABLE'].includes(isolation)) throw new Error('Unsupported transaction isolation level');
  const client = await pool.connect();
  try {
    await client.query(`BEGIN ISOLATION LEVEL ${isolation}${readOnly ? ' READ ONLY' : ''}`);
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch { log('db_rollback_failed'); }
    throw error;
  } finally { client.release(); }
}
