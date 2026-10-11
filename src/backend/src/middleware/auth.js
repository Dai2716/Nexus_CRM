import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../db/pool.js';
import { HttpError, asyncHandler } from '../utils/errors.js';

const uuid = (value) => typeof value === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value);
const denied = () => new HttpError(401, 'Unauthenticated');

export const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ') || header.length > 2048) throw denied();
  let claims;
  try {
    claims = jwt.verify(header.slice(7), env.jwtSecret, { algorithms: ['HS256'],
      issuer: 'nexus-crm-api', audience: 'nexus-crm', maxAge: env.accessTtl });
    if (!uuid(claims.sub) || !uuid(claims.sid) || !Number.isFinite(claims.exp)) throw denied();
  } catch { throw denied(); }
  const { rows: [user] } = await query(`SELECT u.id,u.org_id,u.team_id,u.email,u.full_name,u.role
    FROM users u JOIN auth_sessions s ON s.user_id=u.id
    WHERE u.id=$1 AND s.id=$2 AND u.is_active AND s.revoked_at IS NULL
      AND s.expires_at>clock_timestamp()`, [claims.sub, claims.sid]);
  if (!user) throw denied();
  req.identity = user;
  req.user = { id: user.id, orgId: user.org_id, teamId: user.team_id, role: user.role, sessionId: claims.sid };
  next();
});

export const authorize = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role) ? next() : next(new HttpError(403, 'Forbidden'));
