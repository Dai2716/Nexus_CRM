import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { tx } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';

export const DEFAULT_STAGES = [
  { name: 'Tiếp nhận' }, { name: 'Đang tư vấn' }, { name: 'Học thử' }, { name: 'Chờ đóng phí' },
  { name: 'Đã đăng ký', won: true }, { name: 'Từ chối', lost: true },
];

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const denied = () => new HttpError(401, 'Unauthenticated');
const validRefresh = (token) => typeof token === 'string' && /^[a-f0-9]{96}$/.test(token);
// Fixed synthetic hash gives nonexistent accounts the same bcrypt work, without storing credentials.
const dummyHash = bcrypt.hashSync('synthetic-nonexistent-account', 10);

export const publicUser = ({ id, org_id, team_id, email, full_name, role }) =>
  ({ id, orgId: org_id, teamId: team_id, email, fullName: full_name, role });

const signAccess = (user, sessionId) => jwt.sign({ sub: user.id, sid: sessionId }, env.jwtSecret,
  { algorithm: 'HS256', expiresIn: env.accessTtl, issuer: 'nexus-crm-api', audience: 'nexus-crm' });

async function issueRefresh(client, user, session) {
  const refreshToken = crypto.randomBytes(48).toString('hex');
  await client.query('INSERT INTO refresh_tokens(user_id,session_id,token_hash,expires_at) VALUES ($1,$2,$3,$4)',
    [user.id, session.id, sha(refreshToken), session.expires_at]);
  return { user: publicUser(user), accessToken: signAccess(user, session.id), refreshToken,
    refreshExpiresAt: session.expires_at };
}

async function lockSession(client, userId, sessionId) {
  const { rows: [session] } = await client.query(`SELECT id,expires_at FROM auth_sessions
    WHERE id=$1 AND user_id=$2 AND revoked_at IS NULL AND expires_at>clock_timestamp() FOR UPDATE`, [sessionId, userId]);
  if (!session) throw denied();
  return session;
}

async function revokeSession(client, sessionId) {
  await client.query('UPDATE auth_sessions SET revoked_at=COALESCE(revoked_at,clock_timestamp()) WHERE id=$1', [sessionId]);
  await client.query('UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,clock_timestamp()) WHERE session_id=$1', [sessionId]);
}

export async function login(email, password) {
  return tx(async (client) => {
    // Lock staff before session/token throughout this module; password change cannot race stale login.
    const { rows: [user] } = await client.query('SELECT * FROM users WHERE lower(btrim(email))=$1 FOR UPDATE', [email.trim().toLowerCase()]);
    const matches = await bcrypt.compare(password, user?.password_hash || dummyHash);
    if (!user || !user.is_active || !matches) throw denied();
    const { rows: [session] } = await client.query(`INSERT INTO auth_sessions(user_id,expires_at)
      VALUES ($1,clock_timestamp()+($2::int * interval '1 day')) RETURNING id,expires_at`, [user.id, env.refreshTtlDays]);
    return issueRefresh(client, user, session);
  });
}

export async function refresh(token) {
  if (!validRefresh(token)) throw denied();
  return tx(async (client) => {
    const { rows: [target] } = await client.query('SELECT user_id,session_id FROM refresh_tokens WHERE token_hash=$1', [sha(token)]);
    if (!target) throw denied();
    const { rows: [user] } = await client.query('SELECT * FROM users WHERE id=$1 FOR UPDATE', [target.user_id]);
    if (!user?.is_active) throw denied();
    const session = await lockSession(client, user.id, target.session_id);
    const { rows: [credential] } = await client.query(`SELECT id FROM refresh_tokens WHERE token_hash=$1
      AND session_id=$2 AND revoked_at IS NULL AND expires_at>clock_timestamp() FOR UPDATE`, [sha(token), session.id]);
    if (!credential) throw denied();
    await client.query('UPDATE refresh_tokens SET revoked_at=clock_timestamp() WHERE id=$1', [credential.id]);
    return issueRefresh(client, user, session);
  });
}

export async function logout(token) {
  if (!validRefresh(token)) return;
  return tx(async (client) => {
    // A rotated credential still identifies its own session for idempotent logout.
    const { rows: [target] } = await client.query('SELECT user_id,session_id FROM refresh_tokens WHERE token_hash=$1', [sha(token)]);
    if (!target) return;
    await client.query('SELECT id FROM users WHERE id=$1 FOR UPDATE', [target.user_id]);
    await client.query('SELECT id FROM auth_sessions WHERE id=$1 FOR UPDATE', [target.session_id]);
    await revokeSession(client, target.session_id);
  });
}

export async function changePassword(identity, oldPassword, newPassword) {
  return tx(async (client) => {
    const { rows: [user] } = await client.query('SELECT * FROM users WHERE id=$1 FOR UPDATE', [identity.id]);
    if (!user?.is_active) throw denied();
    await lockSession(client, user.id, identity.sessionId);
    if (!(await bcrypt.compare(oldPassword, user.password_hash))) throw denied();
    const hash = await bcrypt.hash(newPassword, 10);
    await client.query('UPDATE users SET password_hash=$1,updated_at=clock_timestamp() WHERE id=$2', [hash, user.id]);
    await client.query('UPDATE auth_sessions SET revoked_at=COALESCE(revoked_at,clock_timestamp()) WHERE user_id=$1', [user.id]);
    await client.query('UPDATE refresh_tokens SET revoked_at=COALESCE(revoked_at,clock_timestamp()) WHERE user_id=$1', [user.id]);
  });
}
