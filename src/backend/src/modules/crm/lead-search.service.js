import { query } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';
import { maskLeadEmail, maskLeadPhone } from './lead-list.service.js';
import { leadTeamReadScopeClause } from './lead-policy.js';

const escapeLike = (value) => value.replace(/[\\%_]/g, '\\$&');

export async function quickSearchLeads(user, rawQuery = {}) {
  for (const key of Object.keys(rawQuery)) if (key !== 'q') throw new HttpError(400, 'Unsupported quick-search parameter');
  if (Array.isArray(rawQuery.q) || typeof rawQuery.q !== 'string') throw new HttpError(400, 'A search query is required');
  const q = rawQuery.q.trim();
  if (q.length < 2 || q.length > 100) throw new HttpError(400, 'Search query must contain 2–100 characters');

  const params = [user.orgId];
  const scope = leadTeamReadScopeClause(user, 'l.owner_id', 'l.team_id', params.length + 1);
  const clauses = ['l.org_id=$1','l.archived_at IS NULL'];
  if (scope.clause) {
    clauses.push(scope.clause);
    params.push(...scope.params);
  }

  const pattern = `%${escapeLike(q)}%`;
  params.push(pattern);
  const textIdx = params.length;
  const digits = q.replace(/\D/g, '');
  let match;
  if (digits.length >= 2) {
    params.push(`%${digits}%`);
    match = `(l.full_name ILIKE $${textIdx} ESCAPE '\\' OR lower(COALESCE(l.email,'')) LIKE lower($${textIdx}) ESCAPE '\\'
      OR regexp_replace(COALESCE(l.phone,''),'[^0-9]','','g') LIKE $${params.length})`;
  } else {
    match = `(l.full_name ILIKE $${textIdx} ESCAPE '\\' OR lower(COALESCE(l.email,'')) LIKE lower($${textIdx}) ESCAPE '\\')`;
  }
  clauses.push(match);

  const { rows } = await query(`SELECT l.id,l.full_name,l.phone,l.email,l.source,l.status,
      l.owner_id,owner.full_name AS owner_name,l.created_at,l.updated_at,l.version
    FROM leads l LEFT JOIN users owner ON owner.id=l.owner_id AND owner.org_id=l.org_id
    WHERE ${clauses.join(' AND ')}
    ORDER BY l.created_at DESC,l.id DESC LIMIT 20`, params);
  return { data: rows.map((lead) => ({ ...lead, phone: maskLeadPhone(lead.phone), email: maskLeadEmail(lead.email) })) };
}
