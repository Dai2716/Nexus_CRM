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

async function lockMembershipTeam(client, orgId, teamId) {
  const { rows: [team] } = await client.query(
    'SELECT id,is_active FROM teams WHERE id=$1 AND org_id=$2 FOR SHARE', [teamId, orgId]);
  if (!team) throw new HttpError(404, 'Membership request not found');
  return team;
}

async function verifyCounselorCredentials(client, email, password, { lock = true, userId } = {}) {
  const lockClause = lock ? ' FOR UPDATE' : '';
  const { rows: [user] } = userId
    ? await client.query(`SELECT * FROM users WHERE id=$1${lockClause}`, [userId])
    : await client.query(`SELECT * FROM users WHERE lower(btrim(email))=$1${lockClause}`, [email]);
  const matches = await bcrypt.compare(password, user?.password_hash || dummyHash);
  if (!user || user.role !== 'counselor' || !matches || user.email.trim().toLowerCase() !== email) throw denied();
  return user;
}

export async function getCounselorRequestStatus(rawInput) {
  const input = z.object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(1).refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  }).strict().parse(rawInput);

  return withAuthTransaction(async (client) => {
    const counselor = await verifyCounselorCredentials(client, input.email, input.password, { lock: false });
    const { rows: [request] } = await client.query(`SELECT
        CASE WHEN status='pending' AND expires_at<=clock_timestamp() THEN 'expired' ELSE status END AS effective_status,
        cancellation_reason
      FROM team_membership_requests
      WHERE org_id=$1 AND user_id=$2
      ORDER BY created_at DESC,id DESC
      LIMIT 1`, [counselor.org_id, counselor.id]);
    if (!request) throw new HttpError(404, 'Membership request not found');

    const status = request.effective_status;
    return status === 'cancelled'
      ? { status, cancellationReason: request.cancellation_reason }
      : { status };
  }, { readOnly: true });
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

async function hasDisbandSnapshotMembership(client, orgId, counselorId) {
  const { rows: [membership] } = await client.query(`SELECT 1
    FROM team_disbandment_snapshots snapshot
    JOIN teams disbanded_team
      ON disbanded_team.org_id=snapshot.org_id AND disbanded_team.id=snapshot.team_id
    WHERE snapshot.org_id=$1 AND disbanded_team.is_active=false
      AND snapshot.payload->'counselors' @> jsonb_build_array(jsonb_build_object('counselorId',$2::text))
    LIMIT 1`, [orgId, counselorId]);
  return Boolean(membership);
}

function hasEligibleTerminalRequest(requests) {
  const latest = requests[0];
  return Boolean(latest && (
    ['rejected', 'withdrawn', 'expired'].includes(latest.status)
    || (latest.status === 'cancelled' && latest.cancellation_reason === 'team_disbanded')
  ));
}

export async function cancelPendingRequestsForDisband(client, orgId, teamId) {
  const { rowCount } = await client.query(`UPDATE team_membership_requests
    SET status='cancelled',cancellation_reason='team_disbanded',decided_at=clock_timestamp(),decided_by=NULL
    WHERE org_id=$1 AND requested_team_id=$2 AND status='pending'`, [orgId, teamId]);
  return rowCount;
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
    const authenticated = await verifyCounselorCredentials(client, input.email, input.password, { lock: false });
    if (authenticated.is_active || authenticated.team_id !== null) {
      throw new HttpError(409, 'Counselor account is not eligible to reapply');
    }

    const { rows: requestPreflight } = await client.query(`SELECT id,requested_team_id,status,expires_at,cancellation_reason,
        expires_at > clock_timestamp() AS is_unexpired
      FROM team_membership_requests WHERE org_id=$1 AND user_id=$2
      ORDER BY created_at DESC,id DESC`, [authenticated.org_id, authenticated.id]);
    if (requestPreflight.some(({ status, is_unexpired }) => status === 'pending' && is_unexpired)) {
      throw new HttpError(409, 'A membership request is already pending');
    }
    const snapshotMembership = await hasDisbandSnapshotMembership(client, authenticated.org_id, authenticated.id);
    const preflightLatest = requestPreflight[0];
    const preflightEligible = hasEligibleTerminalRequest(requestPreflight)
      || Boolean(preflightLatest?.status === 'pending' && !preflightLatest.is_unexpired);
    if (!preflightEligible && !snapshotMembership) {
      throw new HttpError(409, 'Counselor account is not eligible to reapply');
    }

    const pendingTeamIds = requestPreflight
      .filter(({ status }) => status === 'pending')
      .map(({ requested_team_id }) => requested_team_id);
    const teamIdsToLock = [...new Set([input.teamId, ...pendingTeamIds])].sort();
    for (const teamId of teamIdsToLock) {
      if (teamId === input.teamId) await requireActiveTeam(client, authenticated.org_id, teamId);
      else await lockMembershipTeam(client, authenticated.org_id, teamId);
    }

    const counselor = await verifyCounselorCredentials(client, input.email, input.password, { userId: authenticated.id });
    if (counselor.is_active || counselor.team_id !== null) {
      throw new HttpError(409, 'Counselor account is not eligible to reapply');
    }

    // A concurrent reapplication may have inserted a pending request after the pre-lock lookup.
    // Detect a newly referenced team without locking its request row; otherwise we could hold the
    // Counselor row while waiting on a team lock held by F02.
    const { rows: currentPendingReferences } = await client.query(`SELECT requested_team_id
      FROM team_membership_requests WHERE org_id=$1 AND user_id=$2 AND status='pending'`,
    [counselor.org_id, counselor.id]);
    if (currentPendingReferences.some(({ requested_team_id }) => !teamIdsToLock.includes(requested_team_id))) {
      throw new HttpError(409, 'A membership request is already pending');
    }

    const { rows: requests } = await client.query(`SELECT id,status,expires_at,cancellation_reason
      FROM team_membership_requests WHERE user_id=$1
      ORDER BY created_at DESC,id DESC FOR UPDATE`, [counselor.id]);

    for (const request of requests) {
      if (request.status !== 'pending') continue;
      if (!await expireLockedRequest(client, request, counselor.id)) {
        throw new HttpError(409, 'A membership request is already pending');
      }
      request.status = 'expired';
    }

    const formerMember = await hasDisbandSnapshotMembership(client, counselor.org_id, counselor.id);
    if (!hasEligibleTerminalRequest(requests) && !formerMember) {
      throw new HttpError(409, 'Counselor account is not eligible to reapply');
    }
    const { rows: [request] } = await client.query(`INSERT INTO team_membership_requests(org_id,user_id,requested_team_id,status)
      VALUES ($1,$2,$3,'pending') RETURNING id`, [counselor.org_id, counselor.id, input.teamId]);
    return { requestId: request.id, status: 'pending' };
  });
}

export async function withdrawCounselorRequest(rawInput) {
  const input = counselorWithdrawalSchema.parse(rawInput);
  const result = await withAuthTransaction(async (client) => {
    const authenticated = await verifyCounselorCredentials(client, input.email, input.password, { lock: false });
    if (authenticated.is_active || authenticated.team_id !== null) {
      throw new HttpError(409, 'Counselor account is not pending team approval');
    }

    const { rows: [reference] } = await client.query(`SELECT id,org_id,user_id,requested_team_id
      FROM team_membership_requests WHERE id=$1`, [input.requestId]);
    if (!reference || reference.user_id !== authenticated.id || reference.org_id !== authenticated.org_id) {
      throw new HttpError(404, 'Membership request not found');
    }

    await lockMembershipTeam(client, reference.org_id, reference.requested_team_id);
    const counselor = await verifyCounselorCredentials(client, input.email, input.password, { userId: authenticated.id });
    if (counselor.is_active || counselor.team_id !== null) {
      throw new HttpError(409, 'Counselor account is not pending team approval');
    }

    const { rows: [request] } = await client.query(`SELECT id,user_id,status,expires_at
      FROM team_membership_requests WHERE id=$1 AND org_id=$2 AND requested_team_id=$3 AND user_id=$4 FOR UPDATE`,
    [input.requestId, reference.org_id, reference.requested_team_id, counselor.id]);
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
      FROM users WHERE id=$1`, [identity?.id]);
    if (!manager || manager.role !== 'manager' || !manager.is_active || !manager.team_id) {
      throw new HttpError(403, 'Active Manager access is required');
    }

    const { rows: [reference] } = await client.query(`SELECT id,user_id,org_id,requested_team_id
      FROM team_membership_requests
      WHERE id=$1 AND org_id=$2`, [id, manager.org_id]);
    if (!reference || reference.requested_team_id !== manager.team_id) {
      throw new HttpError(404, 'Membership request not found');
    }

    const team = await lockMembershipTeam(client, reference.org_id, reference.requested_team_id);
    const { rows: [lockedManager] } = await client.query(`SELECT id,org_id,team_id,role,is_active
      FROM users WHERE id=$1 FOR SHARE`, [identity.id]);
    if (!lockedManager || lockedManager.role !== 'manager' || !lockedManager.is_active || !lockedManager.team_id) {
      throw new HttpError(403, 'Active Manager access is required');
    }
    if (lockedManager.org_id !== reference.org_id || lockedManager.team_id !== reference.requested_team_id) {
      throw new HttpError(404, 'Membership request not found');
    }

    const { rows: [counselor] } = await client.query(`SELECT id,org_id,team_id,role,is_active
      FROM users WHERE id=$1 AND org_id=$2 FOR UPDATE`, [reference.user_id, reference.org_id]);
    if (!counselor) throw new HttpError(404, 'Membership request not found');
    const { rows: [request] } = await client.query(`SELECT id,user_id,org_id,requested_team_id,status,expires_at
      FROM team_membership_requests WHERE id=$1 AND org_id=$2 AND requested_team_id=$3 FOR UPDATE`,
    [reference.id, lockedManager.org_id, lockedManager.team_id]);
    if (!request) throw new HttpError(404, 'Membership request not found');
    if (!team.is_active || request.status !== 'pending') {
      throw new HttpError(409, 'Membership request is no longer pending');
    }
    if (counselor.role !== 'counselor' || counselor.is_active || counselor.team_id !== null) {
      throw new HttpError(409, 'Counselor account is not pending team approval');
    }

    if (await expireLockedRequest(client, request, counselor.id)) return { expired: true };

    const status = decision === 'approve' ? 'approved' : 'rejected';
    const { rows: [decided] } = await client.query(`UPDATE team_membership_requests
      SET status=$1,decided_at=clock_timestamp(),decided_by=$2
      WHERE id=$3 AND status='pending' AND expires_at>clock_timestamp()
      RETURNING status`, [status, lockedManager.id, request.id]);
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
