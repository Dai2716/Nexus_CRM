import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';
import { LEAD_STAGES, leadTeamReadScopeClause } from './lead-policy.js';

const SOURCES = ['Walk-in','Referral','Facebook','Website','Phone Call','Other'];
const uuid = z.string().uuid();

function parseInteger(value, fallback, max = Number.MAX_SAFE_INTEGER) {
  if (value === undefined || value === '') return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) throw new HttpError(400, 'Invalid pagination value');
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > max) throw new HttpError(400, 'Invalid pagination value');
  return parsed;
}

function parseDate(value, field) {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HttpError(400, `Invalid ${field} date`);
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0,10) !== value) {
    throw new HttpError(400, `Invalid ${field} date`);
  }
  return value;
}

export function parseLeadListQuery(user, raw = {}) {
  const allowed = new Set(['q','stage','source','ownerId','createdFrom','createdTo','page','limit']);
  for (const key of Object.keys(raw)) if (!allowed.has(key)) throw new HttpError(400, 'Unsupported lead-list parameter');
  for (const value of Object.values(raw)) if (Array.isArray(value) || typeof value === 'object') throw new HttpError(400, 'Invalid lead-list parameter');

  const q = typeof raw.q === 'string' ? raw.q.trim() : '';
  if (raw.q !== undefined && (q.length < 2 || q.length > 100)) throw new HttpError(400, 'Search query must contain 2–100 characters');
  if (raw.stage !== undefined && !LEAD_STAGES.includes(raw.stage)) throw new HttpError(400, 'Unsupported lead stage');
  if (raw.source !== undefined && !SOURCES.includes(raw.source)) throw new HttpError(400, 'Unsupported lead source');
  if (raw.ownerId !== undefined) {
    if (user.role !== 'manager') throw new HttpError(400, 'Owner filtering is only available to Managers');
    if (raw.ownerId !== 'unassigned' && !uuid.safeParse(raw.ownerId).success) throw new HttpError(400, 'Invalid owner identifier');
  }

  const createdFrom = parseDate(raw.createdFrom, 'createdFrom');
  const createdTo = parseDate(raw.createdTo, 'createdTo');
  if (createdFrom && createdTo && createdFrom > createdTo) throw new HttpError(400, 'Date range is inverted');
  const page = parseInteger(raw.page, 1);
  const limit = parseInteger(raw.limit, 20, 100);
  return { q: q || undefined, stage: raw.stage, source: raw.source, ownerId: raw.ownerId, createdFrom, createdTo, page, limit };
}

export function maskLeadPhone(value) {
  if (value == null) return null;
  const digits = String(value).replace(/\D/g, '');
  return digits.length > 4 ? `***${digits.slice(-4)}` : '***';
}

export function maskLeadEmail(value) {
  if (value == null) return null;
  const email = String(value).trim();
  const at = email.indexOf('@');
  if (at < 1 || at === email.length - 1) return '***';
  return `${email[0]}***${email.slice(at)}`;
}

function appendFilter(filters, params, sql, value) {
  params.push(value);
  filters.push(sql.replace('?', `$${params.length}`));
}

function buildLeadListWhere(user, filters) {
  const params = [user.orgId];
  const clauses = ['l.org_id=$1', 'l.archived_at IS NULL'];
  const scope = leadTeamReadScopeClause(user, 'l.owner_id', 'l.team_id', params.length + 1);
  if (scope.clause) {
    clauses.push(scope.clause);
    params.push(...scope.params);
  }

  if (filters.q) {
    const pattern = `%${filters.q}%`;
    const digits = filters.q.replace(/\D/g, '');
    params.push(pattern);
    const textIndex = params.length;
    if (digits) {
      params.push(`%${digits}%`);
      clauses.push(`(l.full_name ILIKE $${textIndex} OR lower(COALESCE(l.email,'')) ILIKE $${textIndex}
        OR regexp_replace(COALESCE(l.phone,''),'[^0-9]','','g') LIKE $${params.length})`);
    } else {
      clauses.push(`(l.full_name ILIKE $${textIndex} OR lower(COALESCE(l.email,'')) ILIKE $${textIndex})`);
    }
  }
  if (filters.stage) appendFilter(clauses, params, 'l.status=?', filters.stage);
  if (filters.source) appendFilter(clauses, params, 'l.source=?', filters.source);
  if (filters.ownerId === 'unassigned') clauses.push('l.owner_id IS NULL');
  else if (filters.ownerId) appendFilter(clauses, params, 'l.owner_id=?::uuid', filters.ownerId);
  if (filters.createdFrom) appendFilter(clauses, params, "l.created_at >= (?::date::timestamp AT TIME ZONE 'UTC')", filters.createdFrom);
  if (filters.createdTo) appendFilter(clauses, params, "l.created_at < (((?::date + 1)::timestamp) AT TIME ZONE 'UTC')", filters.createdTo);
  return { where: clauses.join(' AND '), params };
}

export async function listActiveLeads(user, rawQuery = {}) {
  const filters = parseLeadListQuery(user, rawQuery);
  const { where, params } = buildLeadListWhere(user, filters);
  return tx(async (client) => {
    const offset = (filters.page - 1) * filters.limit;
    const pageParams = [...params, filters.limit, offset];
    const { rows } = await client.query(`SELECT l.id,l.full_name,l.phone,l.email,l.source,l.status,
      l.owner_id,owner.full_name AS owner_name,l.created_at,l.updated_at,l.version
      FROM leads l LEFT JOIN users owner ON owner.id=l.owner_id AND owner.org_id=l.org_id
      WHERE ${where} ORDER BY l.created_at DESC,l.id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, pageParams);
    const { rows: [{ total }] } = await client.query(`SELECT count(*)::int AS total FROM leads l WHERE ${where}`, params);
    return {
      data: rows.map((lead) => ({ ...lead, phone: maskLeadPhone(lead.phone), email: maskLeadEmail(lead.email) })),
      total, page: filters.page, limit: filters.limit,
    };
  }, { isolation: 'REPEATABLE READ', readOnly: true });
}
