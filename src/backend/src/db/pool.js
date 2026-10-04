import pg from 'pg';
import { env } from '../config/env.js';
import { log } from '../utils/logger.js';

export const pool = new pg.Pool({ connectionString: env.databaseUrl, max: env.poolMax,
  connectionTimeoutMillis: env.dbTimeoutMs, idleTimeoutMillis: 10000 });
pool.on('error', () => log('db_idle_error'));
export const query = (text, params) => pool.query(text, params);
export const checkReady = () => pool.query({ text: 'SELECT 1', query_timeout: env.dbTimeoutMs });

export async function tx(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch { log('db_rollback_failed'); }
    throw error;
  } finally { client.release(); }
}
