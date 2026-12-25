import { z } from 'zod';
import { query, tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { scopeClause } from '../../utils/scope.js';
import { assertLeadNotLost, leadTeamReadScopeClause } from './lead-policy.js';

function scopedTaskLead(actor, alias, startIdx) {
  if (!['manager','counselor'].includes(actor.role)) return { clause: `${alias}.lead_id IS NULL`, params: [] };
  const scope = leadTeamReadScopeClause(actor, 'scoped_lead.owner_id', 'scoped_lead.team_id', startIdx);
  return {
    clause: `(${alias}.lead_id IS NULL OR EXISTS (SELECT 1 FROM leads scoped_lead
      WHERE scoped_lead.id=${alias}.lead_id AND scoped_lead.org_id=${alias}.org_id AND (${scope.clause})))`,
    params: scope.params,
  };
}

const taskPriorityEnum = z.enum(['low', 'medium', 'high']);

const createTaskSchema = z.object({
  leadId: z.string().uuid(),
  title: z.string().trim().min(1, 'Task title is required').max(255),
  description: z.string().trim().max(2000).optional().nullable(),
  priority: taskPriorityEnum.default('medium'),
  dueAt: z.string().datetime({ offset: true }).or(z.string().min(1)).refine((val) => {
    const d = new Date(val);
    return !isNaN(d.getTime()) && d.getTime() > Date.now();
  }, { message: 'The task deadline must be in the future.' }),
});

const rescheduleTaskSchema = z.object({
  dueAt: z.string().datetime({ offset: true }).or(z.string().min(1)).refine((val) => {
    const d = new Date(val);
    return !isNaN(d.getTime()) && d.getTime() > Date.now();
  }, { message: 'The task deadline must be in the future.' }),
  reason: z.string().trim().max(1000).optional().nullable(),
});

const completeTaskSchema = z.object({
  outcome: z.string().trim().max(2000).optional().nullable(),
});

export async function createFollowUpTask(actor, rawBody, { requestId, ip } = {}) {
  const input = createTaskSchema.parse(rawBody);
  const dueAtDate = new Date(input.dueAt);

  return tx(async (client) => {
    // 1. Verify lead existence, non-archived, and role scope
    const leadScope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
    const { rows: [lead] } = await client.query(
      `SELECT l.id, l.full_name, l.owner_id, l.status, l.archived_at
       FROM leads l
       WHERE l.id = $1 AND l.org_id = $2 AND ${leadScope.clause}
       FOR UPDATE`,
      [input.leadId, actor.orgId, ...leadScope.params]
    );

    if (!lead) throw new HttpError(404, 'Lead not found or inaccessible');
    if (lead.archived_at) throw new HttpError(409, 'Cannot create tasks for archived leads', { code: 'ARCHIVED_LEAD' });
    assertLeadNotLost(lead);

    // 2. Assignee rule
    let assigneeId = lead.owner_id;
    if (!assigneeId) {
      throw new HttpError(400, 'Unassigned lead must be assigned to an active counselor before creating follow-up tasks');
    }

    if (actor.role === 'counselor' && assigneeId !== actor.id) {
      throw new HttpError(403, 'Counselors can only create tasks for their assigned leads');
    }

    const { rows: [owner] } = await client.query(
      `SELECT id FROM users WHERE id = $1 AND org_id = $2 AND role = 'counselor' AND is_active`,
      [assigneeId, actor.orgId]
    );
    if (!owner) {
      throw new HttpError(409, 'The lead owner is not an active counselor; reassign the lead before creating follow-up tasks', { code: 'INACTIVE_LEAD_OWNER' });
    }

    // 3. Insert task
    const { rows: [task] } = await client.query(
      `INSERT INTO tasks (
        org_id, lead_id, assignee_id, created_by, title, description, priority, due_at, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'todo')
      RETURNING *`,
      [
        actor.orgId,
        lead.id,
        assigneeId,
        actor.id,
        input.title,
        input.description ?? null,
        input.priority,
        dueAtDate,
      ]
    );

    // 4. Log interaction on lead timeline (activities table)
    await client.query(
      `INSERT INTO activities (
        org_id, lead_id, user_id, type, subject, content, occurred_at
      ) VALUES ($1, $2, $3, 'note', $4, $5, NOW())`,
      [
        actor.orgId,
        lead.id,
        actor.id,
        `Follow-up task created: ${input.title}`,
        input.description ?? `Due: ${dueAtDate.toISOString()}`,
      ]
    );

    // 5. Append audit log
    await appendAudit(client, {
      orgId: actor.orgId,
      actorId: actor.id,
      action: 'task.create',
      entityType: 'task',
      entityId: task.id,
      ip,
      changes: {
        lead_id: lead.id,
        assignee_id: assigneeId,
        due_at: dueAtDate.toISOString(),
        priority: input.priority,
        title: input.title,
      },
    });

    return {
      ...task,
      is_overdue: false,
      lead_name: lead.full_name,
    };
  });
}

export async function listFollowUpTasks(actor, queryParams = {}) {
  const params = [actor.orgId];
  const conditions = ['t.org_id = $1'];

  // Scope check on assignee_id
  const scope = scopeClause(actor, 't.assignee_id', params.length + 1);
  if (scope.clause) {
    conditions.push(scope.clause);
    params.push(...scope.params);
  }

  if (queryParams.leadId) {
    params.push(queryParams.leadId);
    conditions.push(`t.lead_id = $${params.length}`);
  }

  if (queryParams.status) {
    params.push(queryParams.status);
    conditions.push(`t.status = $${params.length}`);
  }

  const search = typeof queryParams.q === 'string' ? queryParams.q.trim().slice(0, 100) : '';
  if (search) {
    // Escape LIKE wildcards so the search text is matched literally.
    params.push(`%${search.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`);
    conditions.push(`(t.title ILIKE $${params.length} OR l.full_name ILIKE $${params.length})`);
  }

  if (queryParams.assigneeId) {
    params.push(queryParams.assigneeId);
    conditions.push(`t.assignee_id = $${params.length}`);
  }

  const isOverdueFilter = queryParams.overdue === 'true' || queryParams.overdue === true;
  if (isOverdueFilter) {
    conditions.push(`t.status = 'todo' AND t.due_at < NOW()`);
  }

  const leadVisibility = scopedTaskLead(actor, 't', params.length + 1);
  conditions.push(leadVisibility.clause);
  params.push(...leadVisibility.params);

  const sql = `
    SELECT
      t.*,
      l.full_name AS lead_name,
      u.full_name AS assignee_name,
      (t.status = 'todo' AND t.due_at < NOW()) AS is_overdue
    FROM tasks t
    LEFT JOIN leads l ON l.id = t.lead_id AND l.org_id=t.org_id
    LEFT JOIN users u ON u.id = t.assignee_id
    WHERE ${conditions.join(' AND ')}
    ORDER BY t.due_at ASC
  `;

  const { rows } = await query(sql, params);
  return { data: rows };
}

export async function getFollowUpTaskDetail(actor, taskId) {
  const params = [taskId, actor.orgId];
  const scope = scopeClause(actor, 't.assignee_id', 3);
  const leadVisibility = scopedTaskLead(actor, 't', 3 + scope.params.length);

  const { rows: [task] } = await query(
    `SELECT
       t.*,
       l.full_name AS lead_name,
       u.full_name AS assignee_name,
       (t.status = 'todo' AND t.due_at < NOW()) AS is_overdue
     FROM tasks t
     LEFT JOIN leads l ON l.id = t.lead_id AND l.org_id=t.org_id
     LEFT JOIN users u ON u.id = t.assignee_id
     WHERE t.id = $1 AND t.org_id = $2 ${scope.clause ? `AND ${scope.clause}` : ''} AND ${leadVisibility.clause}`,
    [...params, ...scope.params, ...leadVisibility.params]
  );

  if (!task) throw new HttpError(404, 'Task not found or inaccessible');
  return task;
}

export async function rescheduleFollowUpTask(actor, taskId, rawBody, { requestId, ip } = {}) {
  const input = rescheduleTaskSchema.parse(rawBody);
  const newDueAt = new Date(input.dueAt);

  return tx(async (client) => {
    const scope = scopeClause(actor, 't.assignee_id', 3);
    const leadVisibility = scopedTaskLead(actor, 't', 3 + scope.params.length);
    const { rows: [task] } = await client.query(
      `SELECT t.*, l.full_name AS lead_name, l.status AS lead_status
       FROM tasks t
       LEFT JOIN leads l ON l.id = t.lead_id AND l.org_id=t.org_id
       WHERE t.id = $1 AND t.org_id = $2 ${scope.clause ? `AND ${scope.clause}` : ''} AND ${leadVisibility.clause}
       FOR UPDATE OF t`,
      [taskId, actor.orgId, ...scope.params, ...leadVisibility.params]
    );

    if (!task) throw new HttpError(404, 'Task not found or inaccessible');
    assertLeadNotLost({ status: task.lead_status });
    if (task.status === 'done' || task.status === 'cancelled' || task.status === 'closed') {
      throw new HttpError(409, `Cannot reschedule a ${task.status} task`);
    }

    const oldDueAt = task.due_at;

    const { rows: [updatedTask] } = await client.query(
      `UPDATE tasks
       SET due_at = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [newDueAt, taskId]
    );

    // Record timeline activity
    if (task.lead_id) {
      await client.query(
        `INSERT INTO activities (
          org_id, lead_id, user_id, type, subject, content, occurred_at
        ) VALUES ($1, $2, $3, 'note', $4, $5, NOW())`,
        [
          actor.orgId,
          task.lead_id,
          actor.id,
          `Task rescheduled: ${task.title}`,
          `New due date: ${newDueAt.toISOString()}${input.reason ? `. Reason: ${input.reason}` : ''}`,
        ]
      );
    }

    // Append audit log
    await appendAudit(client, {
      orgId: actor.orgId,
      actorId: actor.id,
      action: 'task.reschedule',
      entityType: 'task',
      entityId: taskId,
      ip,
      changes: {
        old_due_at: oldDueAt,
        new_due_at: newDueAt.toISOString(),
        reason: input.reason ?? null,
      },
    });

    return {
      ...updatedTask,
      is_overdue: false,
      lead_name: task.lead_name,
    };
  });
}

export async function completeFollowUpTask(actor, taskId, rawBody, { requestId, ip } = {}) {
  const input = completeTaskSchema.parse(rawBody);

  return tx(async (client) => {
    const scope = scopeClause(actor, 't.assignee_id', 3);
    const leadVisibility = scopedTaskLead(actor, 't', 3 + scope.params.length);
    const { rows: [task] } = await client.query(
      `SELECT t.*, l.full_name AS lead_name, l.status AS lead_status
       FROM tasks t
       LEFT JOIN leads l ON l.id = t.lead_id AND l.org_id=t.org_id
       WHERE t.id = $1 AND t.org_id = $2 ${scope.clause ? `AND ${scope.clause}` : ''} AND ${leadVisibility.clause}
       FOR UPDATE OF t`,
      [taskId, actor.orgId, ...scope.params, ...leadVisibility.params]
    );

    if (!task) throw new HttpError(404, 'Task not found or inaccessible');
    assertLeadNotLost({ status: task.lead_status });
    if (task.status === 'done') throw new HttpError(409, 'Task is already marked as done');
    if (task.status === 'cancelled' || task.status === 'closed') {
      throw new HttpError(409, `Cannot complete a ${task.status} task`);
    }

    const { rows: [completedTask] } = await client.query(
      `UPDATE tasks
       SET status = 'done', completed_at = NOW(), outcome = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [input.outcome ?? null, taskId]
    );

    // Record timeline activity
    if (task.lead_id) {
      await client.query(
        `INSERT INTO activities (
          org_id, lead_id, user_id, type, subject, content, occurred_at
        ) VALUES ($1, $2, $3, 'note', $4, $5, NOW())`,
        [
          actor.orgId,
          task.lead_id,
          actor.id,
          `Task completed: ${task.title}`,
          input.outcome ?? 'Task marked as completed',
        ]
      );
    }

    // Append audit log
    await appendAudit(client, {
      orgId: actor.orgId,
      actorId: actor.id,
      action: 'task.complete',
      entityType: 'task',
      entityId: taskId,
      ip,
      changes: {
        outcome: input.outcome ?? null,
        completed_at: completedTask.completed_at,
      },
    });

    return {
      ...completedTask,
      is_overdue: false,
      lead_name: task.lead_name,
    };
  });
}

export async function cancelFollowUpTask(actor, taskId, { ip } = {}) {
  return tx(async (client) => {
    const scope = scopeClause(actor, 't.assignee_id', 3);
    const leadVisibility = scopedTaskLead(actor, 't', 3 + scope.params.length);
    const { rows: [task] } = await client.query(
      `SELECT t.*, l.status AS lead_status FROM tasks t
       LEFT JOIN leads l ON l.id = t.lead_id AND l.org_id=t.org_id
       WHERE t.id = $1 AND t.org_id = $2 ${scope.clause ? `AND ${scope.clause}` : ''} AND ${leadVisibility.clause}
       FOR UPDATE OF t`,
      [taskId, actor.orgId, ...scope.params, ...leadVisibility.params]
    );

    if (!task) throw new HttpError(404, 'Task not found or inaccessible');
    assertLeadNotLost({ status: task.lead_status });
    if (task.status === 'done' || task.status === 'cancelled' || task.status === 'closed') {
      throw new HttpError(409, `Cannot cancel a ${task.status} task`);
    }

    const { rows: [cancelledTask] } = await client.query(
      `UPDATE tasks SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [taskId]
    );

    if (task.lead_id) {
      await client.query(
        `INSERT INTO activities (
          org_id, lead_id, user_id, type, subject, content, occurred_at
        ) VALUES ($1, $2, $3, 'note', $4, $5, NOW())`,
        [actor.orgId, task.lead_id, actor.id, `Task cancelled: ${task.title}`, 'Task cancelled']
      );
    }

    await appendAudit(client, {
      orgId: actor.orgId,
      actorId: actor.id,
      action: 'task.cancel',
      entityType: 'task',
      entityId: taskId,
      ip,
      changes: { previous_status: task.status },
    });

    return { ...cancelledTask, is_overdue: false };
  });
}
