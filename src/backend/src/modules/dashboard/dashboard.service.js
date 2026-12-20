import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';
import { scopeClause } from '../../utils/scope.js';
import { leadTeamReadScopeClause } from '../crm/lead-policy.js';

const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format').refine((value) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}, 'Invalid calendar date');

const querySchema = z.object({
  from: dateOnly.optional(),
  to: dateOnly.optional(),
  counselorId: z.string().uuid('Invalid counselor identifier').optional(),
  courseId: z.string().uuid('Invalid course identifier').optional(),
  classStatus: z.enum(['all', 'upcoming', 'active', 'closed', 'cancelled']).optional(),
}).strict();

const STAGES = ['new', 'contacted', 'consulting', 'trial', 'enrolled', 'lost'];

function buildLeadScope(actor, counselorId, ownerCol, startIdx, teamCol = null) {
  if (teamCol) {
    if (actor.role === 'admin') {
      const baseClause = `${teamCol} IS NOT NULL`;
      if (counselorId) {
        return { clause: `${baseClause} AND ${ownerCol} = $${startIdx}`, params: [counselorId] };
      }
      return { clause: baseClause, params: [] };
    }
    const base = leadTeamReadScopeClause(actor, ownerCol, teamCol, startIdx);
    if (counselorId) {
      const nextIdx = startIdx + base.params.length;
      return {
        clause: `(${base.clause}) AND ${ownerCol} = $${nextIdx}`,
        params: [...base.params, counselorId],
      };
    }
    return base;
  }
  if (counselorId) {
    return { clause: `${ownerCol} = $${startIdx}`, params: [counselorId] };
  }
  return scopeClause(actor, ownerCol, startIdx);
}

export async function getDashboardSummary(actor, rawQuery = {}) {
  if (!['manager', 'counselor', 'admin'].includes(actor.role)) {
    throw new HttpError(403, 'Dashboard access is not permitted');
  }

  const parsed = querySchema.safeParse(rawQuery);
  if (!parsed.success) {
    throw new HttpError(400, 'Invalid dashboard filter parameters', {
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  const from = parsed.data.from || new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const to = parsed.data.to || new Date().toISOString().slice(0, 10);
  if (from > to) {
    throw new HttpError(400, 'The start date must not be after the end date.', {
      fieldErrors: { from: ['The start date must not be after the end date.'] },
    });
  }

  const { counselorId, courseId, classStatus = 'all' } = parsed.data;

  if (actor.role === 'counselor' && counselorId && counselorId !== actor.id) {
    throw new HttpError(403, 'Counselors can only view their own dashboard reports');
  }

  return tx(async (client) => {
    if (counselorId && actor.role === 'manager') {
      const { rows: [target] } = await client.query(
        `SELECT id, team_id FROM users WHERE id = $1 AND org_id = $2 AND role = 'counselor'`,
        [counselorId, actor.orgId],
      );
      if (!target || target.team_id !== actor.teamId) {
        throw new HttpError(403, 'Selected counselor is outside your authorized team scope');
      }
    }

    const ls = buildLeadScope(actor, counselorId, 'l.owner_id', 4, 'l.team_id');
    const leadScopeSql = ls.clause ? `AND ${ls.clause}` : '';

    const { rows: [leadStats] } = await client.query(
      `SELECT
         count(*) FILTER (WHERE l.created_at >= $2 AND l.created_at < ($3::date + 1))::int AS new_leads,
         count(*) FILTER (WHERE l.converted_student_id IS NOT NULL AND l.converted_at >= $2 AND l.converted_at < ($3::date + 1))::int AS converted_leads
       FROM leads l
       WHERE l.org_id = $1 AND l.archived_at IS NULL ${leadScopeSql}`,
      [actor.orgId, from, to, ...ls.params],
    );

    const { rows: [regCount] } = await client.query(
      `SELECT count(*)::int AS active_enrollments
       FROM registrations r
       JOIN leads l ON l.id = r.lead_id AND l.org_id = r.org_id
       WHERE r.org_id = $1 AND r.status = 'active'
         AND r.registered_at >= $2 AND r.registered_at < ($3::date + 1)
         ${leadScopeSql}`,
      [actor.orgId, from, to, ...ls.params],
    );

    const snapScope = buildLeadScope(actor, counselorId, 'l.owner_id', 2, 'l.team_id');
    const { rows: stageRows } = await client.query(
      `SELECT l.status AS stage, count(*)::int AS count
       FROM leads l
       WHERE l.org_id = $1 AND l.archived_at IS NULL ${snapScope.clause ? `AND ${snapScope.clause}` : ''}
       GROUP BY l.status`,
      [actor.orgId, ...snapScope.params],
    );
    const stageCounts = Object.fromEntries(stageRows.map((row) => [row.stage, row.count]));
    const stageDistribution = STAGES.map((stage) => ({ stage, count: stageCounts[stage] ?? 0 }));

    const { rows: lostReasons } = await client.query(
      `SELECT COALESCE(NULLIF(trim(h.reason), ''), 'No reason specified') AS reason,
              count(*)::int AS count
       FROM lead_stage_history h
       JOIN leads l ON l.id = h.lead_id AND l.org_id = h.org_id
       WHERE h.org_id = $1 AND h.to_stage = 'lost' AND l.archived_at IS NULL
         AND h.occurred_at >= $2 AND h.occurred_at < ($3::date + 1)
         ${leadScopeSql}
       GROUP BY 1
       ORDER BY count DESC, reason ASC`,
      [actor.orgId, from, to, ...ls.params],
    );

    const courseParams = [actor.orgId, from, to, ...ls.params];
    let courseFilterSql = '';
    if (courseId) {
      courseParams.push(courseId);
      courseFilterSql = `AND c.id = $${courseParams.length}`;
    }

    const { rows: registrationsByCourse } = await client.query(
      `SELECT c.id, c.code, c.name, count(r.id)::int AS enrollments
       FROM registrations r
       JOIN class_intakes ci ON ci.id = r.class_intake_id AND ci.org_id = r.org_id
       JOIN courses c ON c.id = ci.course_id AND c.org_id = ci.org_id
       JOIN leads l ON l.id = r.lead_id AND l.org_id = r.org_id
       WHERE r.org_id = $1 AND r.status = 'active'
         AND r.registered_at >= $2 AND r.registered_at < ($3::date + 1)
         ${leadScopeSql} ${courseFilterSql}
       GROUP BY c.id, c.code, c.name
       ORDER BY enrollments DESC, c.name ASC`,
      courseParams,
    );

    let userScopeSql = '';
    const userParams = [actor.orgId, from, to];
    if (actor.role === 'counselor') {
      userParams.push(actor.id);
      userScopeSql = `AND u.id = $${userParams.length}`;
    } else if (counselorId) {
      userParams.push(counselorId);
      userScopeSql = `AND u.id = $${userParams.length}`;
    } else if (actor.role === 'manager') {
      userParams.push(actor.teamId);
      userScopeSql = `AND u.team_id = $${userParams.length}`;
    }

    const counselorLeadRestriction = actor.role === 'counselor' ? 'AND tl.owner_id = u.id' : '';
    const { rows: counselorPerformance } = await client.query(
      `SELECT u.id, u.full_name, u.is_active,
              count(DISTINCT l_all.id) FILTER (WHERE l_all.status NOT IN ('enrolled', 'lost'))::int AS active_leads,
              count(DISTINCT l_period.id)::int AS leads,
              count(DISTINCT l_conv.id)::int AS converted,
              count(DISTINCT r.id)::int AS enrolled,
              count(DISTINCT t_done.id)::int AS tasks_done,
              count(DISTINCT t_over.id)::int AS tasks_overdue
       FROM users u
       LEFT JOIN leads l_all ON l_all.owner_id = u.id AND l_all.org_id = u.org_id AND l_all.team_id = u.team_id AND l_all.archived_at IS NULL
       LEFT JOIN leads l_period ON l_period.owner_id = u.id AND l_period.org_id = u.org_id AND l_period.team_id = u.team_id AND l_period.archived_at IS NULL
         AND l_period.created_at >= $2 AND l_period.created_at < ($3::date + 1)
       LEFT JOIN leads l_conv ON l_conv.owner_id = u.id AND l_conv.org_id = u.org_id AND l_conv.team_id = u.team_id AND l_conv.archived_at IS NULL
         AND l_conv.converted_student_id IS NOT NULL AND l_conv.converted_at >= $2 AND l_conv.converted_at < ($3::date + 1)
       LEFT JOIN registrations r ON r.lead_id = l_all.id AND r.org_id = u.org_id AND r.status = 'active'
         AND r.registered_at >= $2 AND r.registered_at < ($3::date + 1)
       LEFT JOIN tasks t_done ON t_done.assignee_id = u.id AND t_done.org_id = u.org_id AND t_done.status = 'done'
         AND COALESCE(t_done.completed_at, t_done.updated_at) >= $2 AND COALESCE(t_done.completed_at, t_done.updated_at) < ($3::date + 1)
         AND (t_done.lead_id IS NULL OR EXISTS (
           SELECT 1 FROM leads tl WHERE tl.id = t_done.lead_id AND tl.org_id = u.org_id
             AND tl.archived_at IS NULL AND tl.team_id = u.team_id ${counselorLeadRestriction}
         ))
       LEFT JOIN tasks t_over ON t_over.assignee_id = u.id AND t_over.org_id = u.org_id
         AND t_over.status IN ('todo', 'doing') AND t_over.due_at < now()
         AND (t_over.lead_id IS NULL OR EXISTS (
           SELECT 1 FROM leads tl WHERE tl.id = t_over.lead_id AND tl.org_id = u.org_id
             AND tl.archived_at IS NULL AND tl.team_id = u.team_id ${counselorLeadRestriction}
         ))
       WHERE u.org_id = $1 AND u.role = 'counselor' ${userScopeSql}
       GROUP BY u.id, u.full_name, u.is_active
       ORDER BY enrolled DESC, converted DESC, u.full_name ASC`,
      userParams,
    );

    const taskScope = buildLeadScope(actor, counselorId, 't.assignee_id', 4);
    const taskLeadScope = buildLeadScope(actor, null, 'tl.owner_id', 4 + taskScope.params.length, 'tl.team_id');
    const { rows: [taskSummary] } = await client.query(
      `SELECT
         count(*) FILTER (WHERE t.status IN ('todo', 'doing') AND (t.due_at IS NULL OR t.due_at >= now()))::int AS pending,
         count(*) FILTER (WHERE t.status IN ('todo', 'doing') AND t.due_at < now())::int AS overdue,
         count(*) FILTER (WHERE t.status = 'done' AND COALESCE(t.completed_at, t.updated_at) >= $2 AND COALESCE(t.completed_at, t.updated_at) < ($3::date + 1))::int AS done
       FROM tasks t
       LEFT JOIN leads tl ON tl.id = t.lead_id AND tl.org_id = t.org_id
       WHERE t.org_id = $1
         ${taskScope.clause ? `AND ${taskScope.clause}` : ''}
         AND (t.lead_id IS NULL OR (tl.archived_at IS NULL AND ${taskLeadScope.clause}))`,
      [actor.orgId, from, to, ...taskScope.params, ...taskLeadScope.params],
    );

    // General class capacity across the organization (permitted for both Manager & Counselor per FR-038).
    const capParams = [actor.orgId];
    const capClauses = ['ci.org_id = $1'];
    if (courseId) {
      capParams.push(courseId);
      capClauses.push(`ci.course_id = $${capParams.length}`);
    }
    if (classStatus !== 'all') {
      capParams.push(classStatus);
      capClauses.push(`ci.status = $${capParams.length}`);
    }
    const { rows: classCapacity } = await client.query(
      `SELECT ci.id, ci.course_id, c.code AS course_code, c.name AS course_name,
              ci.intake_code, ci.start_date, ci.end_date, ci.schedule, ci.instructor_name,
              ci.status, ci.capacity, ci.occupancy, (ci.capacity - ci.occupancy)::int AS remaining_seats
       FROM class_intakes ci
       JOIN courses c ON c.id = ci.course_id AND c.org_id = ci.org_id
       WHERE ${capClauses.join(' AND ')}
       ORDER BY ci.start_date ASC, ci.intake_code ASC`,
      capParams,
    );

    const { rows: courses } = await client.query(
      `SELECT id, code, name FROM courses WHERE org_id = $1 ORDER BY name ASC`,
      [actor.orgId],
    );

    let counselors = [];
    if (actor.role === 'manager') {
      const { rows } = await client.query(
        `SELECT id, full_name FROM users WHERE org_id = $1 AND role = 'counselor' AND team_id = $2 ORDER BY full_name ASC`,
        [actor.orgId, actor.teamId],
      );
      counselors = rows;
    } else if (actor.role === 'admin') {
      const { rows } = await client.query(
        `SELECT id, full_name FROM users WHERE org_id = $1 AND role = 'counselor' ORDER BY full_name ASC`,
        [actor.orgId],
      );
      counselors = rows;
    }

    const conversionRate = leadStats.new_leads
      ? +((leadStats.converted_leads / leadStats.new_leads) * 100).toFixed(1)
      : 0;

    return {
      range: { from, to },
      newLeads: leadStats.new_leads,
      convertedLeads: leadStats.converted_leads,
      activeEnrollments: regCount.active_enrollments,
      conversionRate,
      stageDistribution,
      lostReasons,
      enrollmentsByCourse: registrationsByCourse,
      counselorPerformance,
      taskSummary,
      classCapacity,
      availableFilters: { courses, counselors },
      generatedAt: new Date().toISOString(),
    };
  }, { readOnly: true });
}
