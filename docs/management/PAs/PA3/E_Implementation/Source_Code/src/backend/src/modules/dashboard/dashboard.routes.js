import { Router } from 'express';
import { query } from '../../db/pool.js';
import { asyncHandler as ah } from '../../utils/errors.js';
import { scopeClause } from '../../utils/scope.js';

const r = Router();

// GET /api/dashboard/summary?from=YYYY-MM-DD&to=YYYY-MM-DD
r.get('/summary', ah(async (req, res) => {
  const from = req.query.from || new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const to = req.query.to || new Date().toISOString().slice(0, 10);
  const u = req.user;

  const ls = scopeClause(u, 'owner_id', 4);
  const { rows: [leadStats] } = await query(
    `SELECT count(*)::int AS new_leads, count(*) FILTER (WHERE status='converted')::int AS converted
       FROM leads WHERE org_id = $1 AND created_at >= $2 AND created_at < ($3::date + 1) ${ls.clause ? 'AND ' + ls.clause : ''}`,
    [u.orgId, from, to, ...ls.params]);

  const es = scopeClause(u, 'e.owner_id', 4);
  const { rows: byCourse } = await query(
    `SELECT c.id, c.name, count(*)::int AS enrollments
       FROM enrollments e JOIN courses c ON c.id = e.course_id
      WHERE e.org_id = $1 AND e.status = 'enrolled' AND e.updated_at >= $2 AND e.updated_at < ($3::date + 1) ${es.clause ? 'AND ' + es.clause : ''}
      GROUP BY c.id, c.name ORDER BY enrollments DESC`,
    [u.orgId, from, to, ...es.params]);

  // Hiệu suất từng tư vấn viên (counselor chỉ thấy chính mình, manager thấy team, admin thấy tất cả)
  const us = scopeClause(u, 'u.id', 4);
  const { rows: perf } = await query(
    `SELECT u.id, u.full_name,
            count(DISTINCT l.id)::int AS leads,
            count(DISTINCT l.id) FILTER (WHERE l.status='converted')::int AS converted,
            count(DISTINCT e.id) FILTER (WHERE e.status='enrolled')::int AS enrolled,
            count(DISTINCT t.id) FILTER (WHERE t.status='done')::int AS tasks_done
       FROM users u
       LEFT JOIN leads l ON l.owner_id = u.id AND l.created_at >= $2 AND l.created_at < ($3::date + 1)
       LEFT JOIN enrollments e ON e.owner_id = u.id AND e.updated_at >= $2 AND e.updated_at < ($3::date + 1)
       LEFT JOIN tasks t ON t.assignee_id = u.id AND t.updated_at >= $2 AND t.updated_at < ($3::date + 1)
      WHERE u.org_id = $1 AND u.role = 'counselor' ${us.clause ? 'AND ' + us.clause : ''}
      GROUP BY u.id, u.full_name ORDER BY enrolled DESC`,
    [u.orgId, from, to, ...us.params]);

  res.json({
    range: { from, to },
    newLeads: leadStats.new_leads,
    conversionRate: leadStats.new_leads ? +(leadStats.converted / leadStats.new_leads * 100).toFixed(1) : 0,
    enrollmentsByCourse: byCourse,
    counselorPerformance: perf,
  });
}));

export default r;
