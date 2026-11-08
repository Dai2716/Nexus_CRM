import { createHmac } from 'node:crypto';
import { env } from '../../config/env.js';
import { query } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';

export function cookieOptions(config = env) {
  const origin = new URL(config.clientOrigin);
  const localHttp = origin.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
  return { httpOnly: true, sameSite: 'lax', path: '/api/auth', secure: config.nodeEnv === 'production' || !localHttp };
}

export function cookieOrigin(req, _res, next) {
  if (req.get('Origin') !== env.clientOrigin || req.get('X-CSRF-Protection') !== '1') {
    const error = new HttpError(403, 'Forbidden');
    error.code = 'AUTH_ORIGIN_MISMATCH';
    return next(error);
  }
  next();
}

export async function limitLogin(req, res) {
  // Express trust proxy remains disabled; client forwarded headers never choose the key.
  const key = createHmac('sha256', env.jwtSecret).update(req.socket.remoteAddress || 'unknown').digest('hex');
  await query("DELETE FROM auth_login_limits WHERE window_started_at <= clock_timestamp()-interval '15 minutes'");
  const { rows: [limit] } = await query(`INSERT INTO auth_login_limits(key,attempts) VALUES ($1,1)
    ON CONFLICT(key) DO UPDATE SET
      attempts=CASE WHEN auth_login_limits.window_started_at <= clock_timestamp()-interval '15 minutes' THEN 1 ELSE LEAST(auth_login_limits.attempts+1,11) END,
      window_started_at=CASE WHEN auth_login_limits.window_started_at <= clock_timestamp()-interval '15 minutes' THEN clock_timestamp() ELSE auth_login_limits.window_started_at END
    RETURNING attempts, GREATEST(1,ceil(extract(epoch FROM (window_started_at+interval '15 minutes'-clock_timestamp()))))::int AS retry_after`, [key]);
  if (limit.attempts > 10) {
    res.set('Retry-After', String(limit.retry_after));
    throw new HttpError(429, 'Rate limited');
  }
}
