import { Router } from 'express';
import { query } from '../db/pool.js';
import { HttpError, asyncHandler as ah } from './errors.js';
import { scopeClause } from './scope.js';
import { authorize } from '../middleware/auth.js';
import { auditable } from '../middleware/audit.js';

// Factory CRUD dùng chung cho các bảng đơn giản. Luôn lọc theo org_id (multi-tenant).
// `scope(user, startIdx)` adds a row filter for tables without an owner column.
export function makeCrud({ table, fields, ownerCol, scope, searchCols = [], orderBy = 'created_at DESC', defaults = () => ({}) }) {
  const where = (user, { q, ...filters } = {}, extra = []) => {
    const params = [user.orgId];
    const w = ['org_id = $1'];
    if (ownerCol) {
      const s = scopeClause(user, ownerCol, params.length + 1);
      if (s.clause) { w.push(s.clause); params.push(...s.params); }
    }
    if (scope) {
      const s = scope(user, params.length + 1);
      if (s.clause) { w.push(s.clause); params.push(...s.params); }
    }
    for (const [k, v] of Object.entries(filters)) {
      if (fields.includes(k) && v !== undefined && v !== '') { params.push(v); w.push(`${k} = $${params.length}`); }
    }
    if (q && searchCols.length) {
      params.push(`%${q}%`);
      w.push('(' + searchCols.map((c) => `${c} ILIKE $${params.length}`).join(' OR ') + ')');
    }
    for (const e of extra) { params.push(e.value); w.push(`${e.sql.replace('?', `$${params.length}`)}`); }
    return { sql: w.join(' AND '), params };
  };
  const pick = (body) => Object.fromEntries(Object.entries(body || {}).filter(([k]) => fields.includes(k)));

  return {
    async list(user, qs = {}) {
      const page = Math.max(+qs.page || 1, 1);
      const limit = Math.min(+qs.limit || 20, 100);
      const w = where(user, qs);
      const { rows } = await query(
        `SELECT * FROM ${table} WHERE ${w.sql} ORDER BY ${orderBy} LIMIT ${limit} OFFSET ${(page - 1) * limit}`, w.params);
      const { rows: [{ count }] } = await query(`SELECT count(*)::int FROM ${table} WHERE ${w.sql}`, w.params);
      return { data: rows, total: count, page, limit };
    },
    async get(user, id) {
      const w = where(user, {}, [{ sql: 'id = ?', value: id }]);
      const { rows } = await query(`SELECT * FROM ${table} WHERE ${w.sql}`, w.params);
      if (!rows[0]) throw new HttpError(404, 'Record not found');
      return rows[0];
    },
    async create(user, body) {
      const data = { ...defaults(user, body), ...pick(body), org_id: user.orgId };
      const cols = Object.keys(data);
      const { rows } = await query(
        `INSERT INTO ${table}(${cols.join(',')}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(',')}) RETURNING *`,
        Object.values(data));
      return rows[0];
    },
    async update(user, id, body) {
      await this.get(user, id); // kiểm tra tồn tại + quyền xem
      const data = pick(body);
      const cols = Object.keys(data);
      if (!cols.length) throw new HttpError(400, 'No valid fields to update');
      const hasUpdated = ['leads', 'students', 'guardians', 'enrollments', 'tasks'].includes(table);
      const set = cols.map((c, i) => `${c} = $${i + 1}`).join(', ') + (hasUpdated ? ', updated_at = now()' : '');
      const { rows } = await query(
        `UPDATE ${table} SET ${set} WHERE id = $${cols.length + 1} AND org_id = $${cols.length + 2} RETURNING *`,
        [...Object.values(data), id, user.orgId]);
      return rows[0];
    },
    async remove(user, id) {
      await this.get(user, id);
      await query(`DELETE FROM ${table} WHERE id = $1 AND org_id = $2`, [id, user.orgId]);
    },
  };
}

export function crudRouter(crud, { entity, write = ['admin', 'manager', 'counselor'], remove = ['admin', 'manager'] }) {
  const r = Router();
  r.get('/', ah(async (req, res) => res.json(await crud.list(req.user, req.query))));
  r.get('/:id', ah(async (req, res) => res.json(await crud.get(req.user, req.params.id))));
  r.post('/', authorize(...write), auditable(entity, 'create'), ah(async (req, res) => {
    const row = await crud.create(req.user, req.body);
    res.locals.entityId = row.id;
    res.status(201).json(row);
  }));
  r.patch('/:id', authorize(...write), auditable(entity, 'update'), ah(async (req, res) =>
    res.json(await crud.update(req.user, req.params.id, req.body))));
  r.delete('/:id', authorize(...remove), auditable(entity, 'delete'), ah(async (req, res) => {
    await crud.remove(req.user, req.params.id);
    res.status(204).end();
  }));
  return r;
}
