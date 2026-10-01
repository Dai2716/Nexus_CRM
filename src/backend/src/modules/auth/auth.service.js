import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { query, tx } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';

export const DEFAULT_STAGES = [
  { name: 'Tiếp nhận' }, { name: 'Đang tư vấn' }, { name: 'Học thử' }, { name: 'Chờ đóng phí' },
  { name: 'Đã đăng ký', won: true }, { name: 'Từ chối', lost: true },
];

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

export const signAccess = (u) =>
  jwt.sign({ sub: u.id, orgId: u.org_id, role: u.role, teamId: u.team_id }, env.jwtSecret, { expiresIn: env.accessTtl });

async function issueTokens(user) {
  const refreshToken = crypto.randomBytes(48).toString('hex');
  await query(`INSERT INTO refresh_tokens(user_id,token_hash,expires_at) VALUES ($1,$2, now() + ($3 || ' days')::interval)`,
    [user.id, sha(refreshToken), String(env.refreshTtlDays)]);
  return { accessToken: signAccess(user), refreshToken };
}

export const publicUser = ({ id, org_id, team_id, email, full_name, role }) => ({ id, orgId: org_id, teamId: team_id, email, fullName: full_name, role });

// Đăng ký 1 tổ chức mới + tài khoản admin đầu tiên + pipeline mặc định
export async function registerOrg({ orgName, fullName, email, password }) {
  const user = await tx(async (c) => {
    const { rows: [org] } = await c.query(`INSERT INTO organizations(name) VALUES ($1) RETURNING id`, [orgName]);
    const hash = await bcrypt.hash(password, 10);
    const { rows: [u] } = await c.query(
      `INSERT INTO users(org_id,email,password_hash,full_name,role) VALUES ($1,$2,$3,$4,'admin') RETURNING *`,
      [org.id, email.toLowerCase(), hash, fullName]);
    for (const [i, s] of DEFAULT_STAGES.entries())
      await c.query(`INSERT INTO pipeline_stages(org_id,name,position,is_won,is_lost) VALUES ($1,$2,$3,$4,$5)`,
        [org.id, s.name, i + 1, !!s.won, !!s.lost]);
    return u;
  });
  return { user: publicUser(user), ...(await issueTokens(user)) };
}

export async function login(email, password) {
  const { rows: [u] } = await query(`SELECT * FROM users WHERE email = $1`, [email.toLowerCase()]);
  if (!u || !u.is_active || !(await bcrypt.compare(password, u.password_hash)))
    throw new HttpError(401, 'Email hoặc mật khẩu không đúng');
  return { user: publicUser(u), ...(await issueTokens(u)) };
}

// Refresh token rotation: mỗi lần refresh thu hồi token cũ, cấp token mới
export async function refresh(token) {
  if (!token) throw new HttpError(401, 'Thiếu refresh token');
  const { rows: [rt] } = await query(
    `UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now() RETURNING user_id`,
    [sha(token)]);
  if (!rt) throw new HttpError(401, 'Refresh token không hợp lệ');
  const { rows: [u] } = await query(`SELECT * FROM users WHERE id = $1 AND is_active`, [rt.user_id]);
  if (!u) throw new HttpError(401, 'Tài khoản không khả dụng');
  return { user: publicUser(u), ...(await issueTokens(u)) };
}

export const logout = (token) =>
  token ? query(`UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = $1`, [sha(token)]) : null;
