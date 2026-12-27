import { query, tx } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';

const TEAM_COLUMNS = 'id,name,description,is_active,created_at,updated_at';

function requireTeamReader(identity) {
  if (!identity?.orgId || !['admin', 'manager'].includes(identity.role)) {
    throw new HttpError(403, 'Team access is forbidden');
  }
}

function requireAdministrator(identity) {
  if (identity?.role !== 'admin' || !identity.orgId) {
    throw new HttpError(403, 'Administrator access is required');
  }
}

function duplicateName(error) {
  if (error?.code === '23505' && error.constraint === 'teams_org_normalized_name_unique') {
    throw new HttpError(409, 'A team with this name already exists in the organization');
  }
  throw error;
}

function listParameters(queryParams = {}) {
  const page = Math.max(Number.parseInt(queryParams.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(queryParams.limit, 10) || 20, 1), 100);
  return { page, limit, search: typeof queryParams.q === 'string' ? queryParams.q.trim() : '' };
}

export async function listTeams(identity, queryParams) {
  requireTeamReader(identity);
  const { page, limit, search } = listParameters(queryParams);
  const conditions = ['org_id=$1'];
  const params = [identity.orgId];
  if (identity.role === 'manager') {
    if (!identity.teamId) return { data: [], total: 0, page, limit };
    params.push(identity.teamId);
    conditions.push(`id=$${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`name ILIKE $${params.length}`);
  }
  const where = conditions.join(' AND ');
  const { rows } = await query(`SELECT ${TEAM_COLUMNS} FROM teams WHERE ${where}
    ORDER BY name,id LIMIT ${limit} OFFSET ${(page - 1) * limit}`, params);
  const { rows: [{ count }] } = await query(`SELECT count(*)::int AS count FROM teams WHERE ${where}`, params);
  return { data: rows, total: count, page, limit };
}

export async function listHandoverDestinationTeams(identity) {
  if (identity?.role !== 'manager' || !identity.id || !identity.orgId || !identity.teamId) {
    throw new HttpError(403, 'Active Manager team access is required');
  }
  return tx(async (client) => {
    const { rows: [manager] } = await client.query(`SELECT u.id,u.org_id,u.role,u.is_active,u.team_id,t.is_active AS team_is_active
      FROM users u
      JOIN teams t ON t.org_id=u.org_id AND t.id=u.team_id
      WHERE u.id=$1 AND u.org_id=$2`, [identity.id, identity.orgId]);
    if (!manager || manager.role !== 'manager' || !manager.is_active
        || manager.team_id !== identity.teamId || !manager.team_is_active) {
      throw new HttpError(403, 'Active Manager team access is required');
    }

    const { rows } = await client.query(`SELECT id,name FROM teams
      WHERE org_id=$1 AND is_active=true AND id<>$2
      ORDER BY name,id`, [manager.org_id, manager.team_id]);
    return { data: rows };
  }, { readOnly: true });
}

export async function getTeam(identity, teamId) {
  requireTeamReader(identity);
  const params = [identity.orgId, teamId];
  const conditions = ['org_id=$1', 'id=$2'];
  if (identity.role === 'manager') {
    if (!identity.teamId || identity.teamId !== teamId) throw new HttpError(404, 'Team not found');
  }
  const { rows: [team] } = await query(`SELECT ${TEAM_COLUMNS} FROM teams
    WHERE ${conditions.join(' AND ')}`, params);
  if (!team) throw new HttpError(404, 'Team not found');
  return team;
}

export async function getTeamDisbandmentHistory(identity, teamId) {
  if (identity?.role !== 'manager' || !identity.orgId) {
    throw new HttpError(403, 'Manager team history access is forbidden');
  }
  if (!identity.teamId || identity.teamId !== teamId) {
    throw new HttpError(404, 'Team history not found');
  }

  const { rows: [record] } = await query(`SELECT
      t.id,t.name,t.description,t.is_active,t.created_at,t.updated_at,
      snapshot.captured_at,snapshot.payload
    FROM teams t
    JOIN team_disbandment_snapshots snapshot
      ON snapshot.org_id=t.org_id AND snapshot.team_id=t.id
    WHERE t.org_id=$1 AND t.id=$2 AND t.is_active=false`, [identity.orgId, teamId]);
  if (!record) throw new HttpError(404, 'Team history not found');

  return {
    team: {
      id: record.id,
      name: record.name,
      description: record.description,
      is_active: record.is_active,
      created_at: record.created_at,
      updated_at: record.updated_at,
    },
    snapshot: {
      ...record.payload,
      captured_at: record.captured_at,
      warning: record.payload.teamMetricsExcludeUnscopedLeads
        ? 'Team metrics exclude Leads with team_id = NULL.'
        : null,
    },
  };
}

export async function createTeam(identity, input) {
  requireAdministrator(identity);
  try {
    return await tx(async (client) => {
      const { rows: [duplicate] } = await client.query(`SELECT id FROM teams
        WHERE org_id=$1 AND lower(btrim(name))=lower(btrim($2)) LIMIT 1`, [identity.orgId, input.name]);
      if (duplicate) throw new HttpError(409, 'A team with this name already exists in the organization');
      const { rows: [team] } = await client.query(`INSERT INTO teams(org_id,name,description)
        VALUES ($1,$2,$3) RETURNING ${TEAM_COLUMNS}`,
      [identity.orgId, input.name, input.description ?? null]);
      return team;
    });
  } catch (error) {
    duplicateName(error);
  }
}

export async function updateTeam(identity, teamId, input) {
  if (!identity?.orgId || !['admin', 'manager'].includes(identity.role)) {
    throw new HttpError(403, 'Team update is forbidden');
  }
  if (identity.role === 'manager' && identity.teamId !== teamId) {
    throw new HttpError(404, 'Team not found');
  }
  try {
    return await tx(async (client) => {
      const { rows: [current] } = await client.query(`SELECT id,is_active FROM teams
        WHERE org_id=$1 AND id=$2 FOR UPDATE`, [identity.orgId, teamId]);
      if (!current) throw new HttpError(404, 'Team not found');
      if (!current.is_active) throw new HttpError(409, 'A disbanded team is read-only');
      if (identity.role === 'manager') {
        const { rows: [manager] } = await client.query(`SELECT role,is_active,team_id FROM users
          WHERE org_id=$1 AND id=$2 FOR SHARE`, [identity.orgId, identity.id]);
        if (manager?.role !== 'manager' || !manager.is_active || manager.team_id !== teamId) {
          throw new HttpError(403, 'Active Manager team access is required');
        }
      }

      if (input.name !== undefined) {
        const { rows: [duplicate] } = await client.query(`SELECT id FROM teams
          WHERE org_id=$1 AND id<>$2 AND lower(btrim(name))=lower(btrim($3)) LIMIT 1`,
        [identity.orgId, teamId, input.name]);
        if (duplicate) throw new HttpError(409, 'A team with this name already exists in the organization');
      }

      const name = input.name ?? null;
      const descriptionProvided = Object.hasOwn(input, 'description');
      const description = descriptionProvided ? input.description ?? null : null;
      const { rows: [updated] } = await client.query(`UPDATE teams SET
          name=COALESCE($1,name),
          description=CASE WHEN $2::boolean THEN $3::text ELSE description END,
          updated_at=clock_timestamp()
        WHERE org_id=$4 AND id=$5
        RETURNING ${TEAM_COLUMNS}`,
      [name, descriptionProvided, description, identity.orgId, teamId]);
      return updated;
    });
  } catch (error) {
    duplicateName(error);
  }
}
