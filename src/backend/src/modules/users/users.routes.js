import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query, tx } from '../../db/pool.js';
import { asyncHandler as ah, HttpError } from '../../utils/errors.js';
import { authorize } from '../../middleware/auth.js';
import { auditable } from '../../middleware/audit.js';
import { env } from '../../config/env.js';
import { listTeams, listHandoverDestinationTeams, getTeam, getTeamDisbandmentHistory, createTeam, updateTeam } from './teams.service.js';
import { disbandTeam } from './team-disbandment.service.js';

export const usersRouter = Router();
const COLS = 'id, team_id, email, full_name, role, is_active, created_at';

// Managers receive only their own team's staff; Admins retain organization-wide staff management.
usersRouter.get('/', ah(async (req, res) => {
  const params = [req.user.orgId];
  let where = 'u.org_id = $1';
  if (req.user.role === 'manager') {
    if (!req.user.teamId) return res.json({ data: [] });
    params.push(req.user.teamId);
    where += ` AND u.team_id = $${params.length}`;
  }
  const { rows } = await query(`SELECT u.${COLS.split(', ').join(', u.')}, t.name AS team_name
    FROM users u LEFT JOIN teams t ON t.id=u.team_id AND t.org_id=u.org_id
    WHERE ${where} ORDER BY u.full_name`, params);
  res.json({ data: rows });
}));

const createSchema = z.object({
  email: z.string().email(), fullName: z.string().min(2), password: z.string().min(6),
  role: z.enum(['admin', 'manager', 'counselor']), teamId: z.string().uuid().nullish(),
});

usersRouter.post('/', authorize('admin'), auditable('user', 'create'), ah(async (req, res) => {
  const b = createSchema.parse(req.body);
  if (b.role === 'counselor' && !b.teamId) {
    throw new HttpError(409, 'Counselor without a team must have a membership request');
  }
  const { rows: [u] } = await query(
    `INSERT INTO users(org_id,team_id,email,password_hash,full_name,role) VALUES ($1,$2,$3,$4,$5,$6) RETURNING ${COLS}`,
    [req.user.orgId, b.teamId ?? null, b.email.toLowerCase(), await bcrypt.hash(b.password, 10), b.fullName, b.role]);
  res.locals.entityId = u.id;
  res.status(201).json(u);
}));

usersRouter.patch('/:id', authorize('admin'), auditable('user', 'update'), ah(async (req, res) => {
  const b = z.object({
    fullName: z.string().min(2).optional(), role: z.enum(['admin', 'manager', 'counselor']).optional(),
    teamId: z.string().uuid().nullable().optional(), isActive: z.boolean().optional(), password: z.string().min(6).optional(),
  }).parse(req.body);
  const passwordHash = b.password ? await bcrypt.hash(b.password, 10) : null;
  const u = await tx(async (client) => {
    const { rows: [current] } = await client.query(
      'SELECT id,role,team_id,is_active FROM users WHERE id=$1 AND org_id=$2 FOR UPDATE',
      [req.params.id, req.user.orgId]);
    if (!current) throw new HttpError(404, 'User not found');

    const role = b.role ?? current.role;
    const teamId = 'teamId' in b ? b.teamId : current.team_id;
    const isActive = b.isActive ?? current.is_active;
    if (role === 'counselor' && !isActive && teamId == null) {
      const { rows: [history] } = await client.query(
        'SELECT EXISTS (SELECT 1 FROM team_membership_requests WHERE org_id=$1 AND user_id=$2) AS has_history',
        [req.user.orgId, current.id]);
      if (!history.has_history) {
        throw new HttpError(409, 'Counselor without a team must have a membership request');
      }
    }

    const { rows: [updated] } = await client.query(
      `UPDATE users SET full_name = COALESCE($1, full_name), role = COALESCE($2, role),
         team_id = CASE WHEN $3::boolean THEN $4::uuid ELSE team_id END,
         is_active = COALESCE($5, is_active), password_hash = COALESCE($6, password_hash), updated_at = now()
       WHERE id = $7 AND org_id = $8 RETURNING ${COLS}`,
      [b.fullName, b.role, 'teamId' in b, b.teamId ?? null, b.isActive, passwordHash, req.params.id, req.user.orgId]);
    return updated;
  });
  res.json(u);
}));

export const teamsRouter = Router();

const teamName = z.string().trim().refine((value) => [...value].length >= 2 && [...value].length <= 100);
const teamDescription = z.string().trim().refine((value) => [...value].length <= 500);
const teamId = z.string().uuid();
const createTeamSchema = z.object({
  name: teamName,
  description: teamDescription.nullable().optional(),
}).strict();
const updateTeamSchema = z.object({
  name: teamName.optional(),
  description: teamDescription.nullable().optional(),
}).strict().refine((body) => Object.keys(body).length > 0, 'At least one team field must be provided');

teamsRouter.get('/', ah(async (req, res) => {
  res.json(await listTeams(req.user, req.query));
}));

teamsRouter.get('/disbandment-capability', authorize('admin'), ah(async (_req, res) => {
  res.json({ enabled: env.teamDisbandmentEnabled });
}));

teamsRouter.get('/handover-destinations', authorize('manager'), ah(async (req, res) => {
  res.json(await listHandoverDestinationTeams(req.user));
}));

teamsRouter.get('/:id/history', authorize('manager'), ah(async (req, res) => {
  res.json(await getTeamDisbandmentHistory(req.user, teamId.parse(req.params.id)));
}));

teamsRouter.get('/:id', ah(async (req, res) => {
  res.json(await getTeam(req.user, teamId.parse(req.params.id)));
}));

teamsRouter.post('/', authorize('admin'), auditable('team', 'create'), ah(async (req, res) => {
  const input = createTeamSchema.parse(req.body);
  const team = await createTeam(req.user, input);
  res.locals.entityId = team.id;
  res.status(201).json(team);
}));

teamsRouter.patch('/:id', authorize('admin', 'manager'), auditable('team', 'update'), ah(async (req, res) => {
  const input = updateTeamSchema.parse(req.body);
  const team = await updateTeam(req.user, teamId.parse(req.params.id), input);
  res.locals.entityId = team.id;
  res.json(team);
}));

teamsRouter.delete('/:id', authorize('admin'), ah(async (req, res) => {
  if (!env.teamDisbandmentEnabled) {
    throw new HttpError(405, 'Team deletion/disbandment is not available');
  }
  const result = await disbandTeam(req.user, teamId.parse(req.params.id), { ip: req.ip });
  res.json(result);
}));
