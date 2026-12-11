import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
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
const managerRegistrationSchema = z.object({
  fullName: z.string().trim().min(1).max(200),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  role: z.literal('manager'),
}).strict();
const counselorRegistrationSchema = z.object({
  fullName: z.string().trim().min(1).max(200),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  role: z.literal('counselor'),
  teamId: z.string().uuid(),
}).strict();
const counselorReapplicationSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  teamId: z.string().uuid(),
}).strict();
const counselorWithdrawalSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  requestId: z.string().uuid(),
}).strict();
const decisionSchema = z.enum(['approve', 'reject']);
// Fixed synthetic hash gives nonexistent accounts the same bcrypt work, without storing credentials.
const dummyHash = bcrypt.hashSync('synthetic-nonexistent-account', 10);

export const publicUser = ({ id, org_id, team_id, email, full_name, role }) =>
  ({ id, orgId: org_id, teamId: team_id, email, fullName: full_name, role });

async function withAuthTransaction(work, options) {
  try { return await tx(work, options); }
  catch (error) {
    if (error instanceof HttpError) throw error;
    if (error.code === '23505') throw new HttpError(409, 'Registration state conflict');
    if (/^[0-9A-Z]{5}$/.test(error.code || '') ||
        ['ECONNREFUSED', 'ETIMEDOUT', 'EHOSTUNREACH', 'ENOTFOUND'].includes(error.code)) {
      throw new HttpError(503, 'Registration persistence failed');
    }
    throw error;
  }
}

async function resolveSingleOrganization(client) {
  // Share the provisioning lock with bootstrap/seed and serialize public staff creation.
  await client.query("SELECT pg_advisory_xact_lock(hashtext('nexus_crm_staff_provisioning'))");
  await client.query('LOCK TABLE organizations,users IN SHARE ROW EXCLUSIVE MODE');
  const { rows } = await client.query('SELECT id FROM organizations ORDER BY id');
  if (rows.length !== 1) throw new HttpError(503, 'Registration organization is unavailable');
  return rows[0].id;
}

export async function listRegistrationTeams() {
  return withAuthTransaction(async (client) => {
    const { rows: organizations } = await client.query('SELECT id FROM organizations ORDER BY id');
    if (organizations.length !== 1) throw new HttpError(503, 'Registration organization is unavailable');
    const { rows } = await client.query(`SELECT id,name FROM teams
      WHERE org_id=$1 AND is_active=true ORDER BY name,id`, [organizations[0].id]);
    return { data: rows.map(({ id, name }) => ({ id, name })) };
  }, { readOnly: true });
}

async function requireActiveTeam(client, orgId, teamId) {
  const { rows: [team] } = await client.query(
    'SELECT id FROM teams WHERE id=$1 AND org_id=$2 AND is_active FOR SHARE', [teamId, orgId]);
  if (!team) throw new HttpError(400, 'Invalid team ID');
  return team;
}

async function verifyCounselorCredentials(client, email, password) {
  const { rows: [user] } = await client.query(
    'SELECT * FROM users WHERE lower(btrim(email))=$1 FOR UPDATE', [email]);
  const matches = await bcrypt.compare(password, user?.password_hash || dummyHash);
  if (!user || user.role !== 'counselor' || !matches) throw denied();
  return user;
}

async function expireLockedRequest(client, request, counselorId) {
  const { rows: [expired] } = await client.query(`UPDATE team_membership_requests
    SET status='expired',decided_at=clock_timestamp()
    WHERE id=$1 AND status='pending' AND expires_at<=clock_timestamp()
    RETURNING id`, [request.id]);
  if (!expired) return false;
  await client.query(`UPDATE users SET team_id=NULL,is_active=false,updated_at=clock_timestamp()
    WHERE id=$1 AND role='counselor'`, [counselorId]);
  return true;
}

export async function registerManager(rawInput) {
  const input = managerRegistrationSchema.parse(rawInput);
  const passwordHash = await bcrypt.hash(input.password, 10);
  const teamName = `${input.fullName} Team`;

  return withAuthTransaction(async (client) => {
    const orgId = await resolveSingleOrganization(client);

    const { rows: [existing] } = await client.query(
      'SELECT id FROM users WHERE lower(btrim(email))=$1 LIMIT 1', [input.email]);
    if (existing) throw new HttpError(409, 'Email is already registered');

    const { rows: [team] } = await client.query(
      'INSERT INTO teams(org_id,name) VALUES ($1,$2) RETURNING id,name', [orgId, teamName]);
    const { rows: [manager] } = await client.query(`INSERT INTO users
      (org_id,team_id,email,password_hash,full_name,role,is_active)
      VALUES ($1,$2,$3,$4,$5,'manager',true)
      RETURNING id,email,full_name,role,team_id`,
    [orgId, team.id, input.email, passwordHash, input.fullName]);

    return {
      user: {
        id: manager.id,
        email: manager.email,
        fullName: manager.full_name,
        role: manager.role,
        teamId: manager.team_id,
      },
      team: { id: team.id, name: team.name },
    };
  });
}

export async function registerCounselor(rawInput) {
  const input = counselorRegistrationSchema.parse(rawInput);
  const passwordHash = await bcrypt.hash(input.password, 10);

  return withAuthTransaction(async (client) => {
    const orgId = await resolveSingleOrganization(client);
    await requireActiveTeam(client, orgId, input.teamId);

    const { rows: [existing] } = await client.query(
      'SELECT id FROM users WHERE lower(btrim(email))=$1 LIMIT 1', [input.email]);
    if (existing) throw new HttpError(409, 'Email is already registered');

    const { rows: [counselor] } = await client.query(`INSERT INTO users
      (org_id,team_id,email,password_hash,full_name,role,is_active)
      VALUES ($1,NULL,$2,$3,$4,'counselor',false)
      RETURNING id`, [orgId, input.email, passwordHash, input.fullName]);
    const { rows: [request] } = await client.query(`INSERT INTO team_membership_requests(org_id,user_id,requested_team_id,status)
      VALUES ($1,$2,$3,'pending') RETURNING id`, [orgId, counselor.id, input.teamId]);

    return { requestId: request.id, status: 'pending' };
  });
}

export async function reapplyCounselor(rawInput) {
  const input = counselorReapplicationSchema.parse(rawInput);

  return withAuthTransaction(async (client) => {
    const counselor = await verifyCounselorCredentials(client, input.email, input.password);
    if (counselor.is_active || counselor.team_id !== null) {
      throw new HttpError(409, 'Counselor account is not eligible to reapply');
    }

    const { rows: requests } = await client.query(`SELECT id,status,expires_at
      FROM team_membership_requests WHERE user_id=$1
      ORDER BY created_at DESC,id DESC FOR UPDATE`, [counselor.id]);
    if (!requests.length) throw new HttpError(409, 'Counselor account has no prior membership request');

    for (const request of requests) {
      if (request.status !== 'pending') continue;
      if (!await expireLockedRequest(client, request, counselor.id)) {
        throw new HttpError(409, 'A membership request is already pending');
      }
      request.status = 'expired';
    }

    if (!['rejected', 'withdrawn', 'expired'].includes(requests[0].status)) {
      throw new HttpError(409, 'Counselor account is not eligible to reapply');
    }
    await requireActiveTeam(client, counselor.org_id, input.teamId);
    const { rows: [request] } = await client.query(`INSERT INTO team_membership_requests(org_id,user_id,requested_team_id,status)
      VALUES ($1,$2,$3,'pending') RETURNING id`, [counselor.org_id, counselor.id, input.teamId]);
    return { requestId: request.id, status: 'pending' };
  });
}

export async function withdrawCounselorRequest(rawInput) {
  const input = counselorWithdrawalSchema.parse(rawInput);
  const result = await withAuthTransaction(async (client) => {
    const counselor = await verifyCounselorCredentials(client, input.email, input.password);
    if (counselor.is_active || counselor.team_id !== null) {
      throw new HttpError(409, 'Counselor account is not pending team approval');
    }
    const { rows: [request] } = await client.query(`SELECT id,user_id,status,expires_at
      FROM team_membership_requests WHERE id=$1 AND user_id=$2 FOR UPDATE`, [input.requestId, counselor.id]);
    if (!request) throw new HttpError(404, 'Membership request not found');
    if (request.status !== 'pending') throw new HttpError(409, 'Membership request is no longer pending');

    if (await expireLockedRequest(client, request, counselor.id)) return { expired: true };

    const { rows: [withdrawn] } = await client.query(`UPDATE team_membership_requests
      SET status='withdrawn',decided_at=clock_timestamp(),decided_by=NULL
      WHERE id=$1 AND user_id=$2 AND status='pending' AND expires_at>clock_timestamp()
      RETURNING id`, [request.id, counselor.id]);
    if (!withdrawn) {
      if (await expireLockedRequest(client, request, counselor.id)) return { expired: true };
      throw new HttpError(409, 'Membership request is no longer pending');
    }
    await client.query(`UPDATE users SET team_id=NULL,is_active=false,updated_at=clock_timestamp()
      WHERE id=$1 AND role='counselor'`, [counselor.id]);
    return { expired: false };
  });

  if (result.expired) throw new HttpError(404, 'Membership request is not actionable');
}

export async function decideTeamMembershipRequest(identity, requestId, rawDecision) {
  const id = z.string().uuid().parse(requestId);
  const decision = decisionSchema.parse(rawDecision);
  if (!identity?.id) throw new HttpError(403, 'Active Manager access is required');
  const result = await withAuthTransaction(async (client) => {
    const { rows: [manager] } = await client.query(`SELECT id,org_id,team_id,role,is_active
      FROM users WHERE id=$1 FOR SHARE`, [identity?.id]);
    if (!manager || manager.role !== 'manager' || !manager.is_active || !manager.team_id) {
      throw new HttpError(403, 'Active Manager access is required');
    }

    const { rows: [reference] } = await client.query(`SELECT id,user_id,org_id,requested_team_id
      FROM team_membership_requests
      WHERE id=$1 AND org_id=$2 AND requested_team_id=$3`, [id, manager.org_id, manager.team_id]);
    if (!reference) throw new HttpError(404, 'Membership request not found');

    const { rows: [counselor] } = await client.query(`SELECT id,org_id,team_id,role,is_active
      FROM users WHERE id=$1 AND org_id=$2 FOR UPDATE`, [reference.user_id, reference.org_id]);
    if (!counselor) throw new HttpError(404, 'Membership request not found');
    const { rows: [request] } = await client.query(`SELECT id,user_id,org_id,requested_team_id,status,expires_at
      FROM team_membership_requests WHERE id=$1 AND org_id=$2 AND requested_team_id=$3 FOR UPDATE`,
    [reference.id, manager.org_id, manager.team_id]);
    if (!request) throw new HttpError(404, 'Membership request not found');
    if (request.status !== 'pending') throw new HttpError(409, 'Membership request is no longer pending');
    if (counselor.role !== 'counselor' || counselor.is_active || counselor.team_id !== null) {
      throw new HttpError(409, 'Counselor account is not pending team approval');
    }

    await client.query('SELECT id FROM teams WHERE id=$1 AND org_id=$2 FOR SHARE', [request.requested_team_id, request.org_id]);
    if (await expireLockedRequest(client, request, counselor.id)) return { expired: true };

    const status = decision === 'approve' ? 'approved' : 'rejected';
    const { rows: [decided] } = await client.query(`UPDATE team_membership_requests
      SET status=$1,decided_at=clock_timestamp(),decided_by=$2
      WHERE id=$3 AND status='pending' AND expires_at>clock_timestamp()
      RETURNING status`, [status, manager.id, request.id]);
    if (!decided) {
      if (await expireLockedRequest(client, request, counselor.id)) return { expired: true };
      throw new HttpError(409, 'Membership request is no longer pending');
    }

    const { rowCount } = decision === 'approve'
      ? await client.query(`UPDATE users SET team_id=$1,is_active=true,updated_at=clock_timestamp()
          WHERE id=$2 AND org_id=$3 AND role='counselor' AND is_active=false AND team_id IS NULL`,
        [request.requested_team_id, counselor.id, request.org_id])
      : await client.query(`UPDATE users SET team_id=NULL,is_active=false,updated_at=clock_timestamp()
          WHERE id=$1 AND org_id=$2 AND role='counselor' AND is_active=false AND team_id IS NULL`,
        [counselor.id, request.org_id]);
    if (rowCount !== 1) throw new HttpError(409, 'Counselor account is not pending team approval');
    return { status: decided.status, expired: false };
  });

  if (result.expired) throw new HttpError(404, 'Membership request is not actionable');
  return { status: result.status };
}

export async function listTeamMembershipRequests(identity) {
  if (identity?.role !== 'manager' || !identity.orgId || !identity.teamId) {
    throw new HttpError(403, 'Manager team access is required');
  }

  const { rows } = await tx(async (client) => client.query(`SELECT request.id,request.created_at,request.expires_at,
      request.status,counselor.full_name,counselor.email
    FROM team_membership_requests request
    JOIN users counselor ON counselor.id=request.user_id AND counselor.org_id=request.org_id
    WHERE request.org_id=$1 AND request.requested_team_id=$2
      AND request.status='pending' AND request.expires_at>clock_timestamp()
      AND counselor.role='counselor' AND counselor.is_active=false AND counselor.team_id IS NULL
    ORDER BY request.created_at,request.id`, [identity.orgId, identity.teamId]));

  return { data: rows.map((request) => ({
    requestId: request.id,
    fullName: request.full_name,
    email: request.email,
    createdAt: request.created_at,
    expiresAt: request.expires_at,
    status: request.status,
  })) };
}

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
