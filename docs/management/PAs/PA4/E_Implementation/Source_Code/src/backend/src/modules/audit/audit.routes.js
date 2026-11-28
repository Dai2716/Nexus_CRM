import { Router } from 'express';
import { query } from '../../db/pool.js';
import { asyncHandler as ah } from '../../utils/errors.js';

const r = Router();

// Chỉ admin (được gắn authorize ở app.js). Lọc: entity_type, user_id, action, from, to, page
r.get('/', ah(async (req, res) => {
  const { entity_type, user_id, action, from, to } = req.query;
  const page = Math.max(+req.query.page || 1, 1), limit = Math.min(+req.query.limit || 30, 100);
  const params = [req.user.orgId], w = ['a.org_id = $1'];
  const add = (sql, v) => { params.push(v); w.push(sql.replace('?', `$${params.length}`)); };
  if (entity_type) add('a.entity_type = ?', entity_type);
  if (user_id) add('a.user_id = ?', user_id);
  if (action) add('a.action = ?', action);
  if (from) add('a.created_at >= ?', from);
  if (to) add('a.created_at < (?::date + 1)', to);
  const { rows } = await query(
    `SELECT a.*, u.full_name AS user_name FROM audit_logs a LEFT JOIN users u ON u.id = a.user_id
      WHERE ${w.join(' AND ')} ORDER BY a.created_at DESC LIMIT ${limit} OFFSET ${(page - 1) * limit}`, params);
  res.json({ data: rows, page, limit });
}));

export default r;
