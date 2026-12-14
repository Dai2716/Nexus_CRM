import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { cancelPendingRequestsForDisband } from '../auth/auth.service.js';
import { clearLeadTeamForDisband } from '../crm/lead-assignment.service.js';

const uuid = z.string().uuid();

/**
 * Persist the final pre-disband workload snapshot in the caller's transaction.
 * The caller owns transaction creation, commit, and rollback, and must invoke this
 * before applying any disbandment effects.
 */
export async function captureTeamDisbandmentSnapshot(client, orgId, teamId) {
  const { rows: [snapshot] } = await client.query(`
    WITH target_team AS (
      SELECT id AS team_id, org_id
      FROM teams
      WHERE org_id = $1 AND id = $2
    ), capture_time AS (
      SELECT statement_timestamp() AS captured_at
    ), counselor_roster AS (
      SELECT u.id AS counselor_id
      FROM users u
      JOIN target_team team ON team.org_id = u.org_id AND team.team_id = u.team_id
      WHERE u.role = 'counselor'
    ), counselor_leads AS (
      SELECT counselor.counselor_id,
        count(lead.id)::int AS active_leads
      FROM counselor_roster counselor
      CROSS JOIN target_team team
      LEFT JOIN leads lead ON lead.org_id = team.org_id
        AND lead.team_id = team.team_id
        AND lead.owner_id = counselor.counselor_id
        AND lead.archived_at IS NULL
        AND lead.status IN ('new','contacted','consulting','trial')
      GROUP BY counselor.counselor_id
    ), team_leads AS (
      SELECT count(lead.id)::int AS active_leads
      FROM target_team team
      LEFT JOIN leads lead ON lead.org_id = team.org_id
        AND lead.team_id = team.team_id
        AND lead.archived_at IS NULL
        AND lead.status IN ('new','contacted','consulting','trial')
    ), counselor_tasks AS (
      SELECT counselor.counselor_id,
        count(task.id) FILTER (WHERE task.status IN ('todo','doing'))::int AS open_tasks,
        count(task.id) FILTER (
          WHERE task.status IN ('todo','doing') AND task.due_at < captured.captured_at
        )::int AS overdue_tasks
      FROM counselor_roster counselor
      CROSS JOIN target_team team
      CROSS JOIN capture_time captured
      LEFT JOIN tasks task ON task.org_id = team.org_id
        AND task.assignee_id = counselor.counselor_id
      GROUP BY counselor.counselor_id
    ), counselor_metrics AS (
      SELECT counselor.counselor_id,
        counselor_leads.active_leads,
        counselor_tasks.open_tasks,
        counselor_tasks.overdue_tasks
      FROM counselor_roster counselor
      JOIN counselor_leads USING (counselor_id)
      JOIN counselor_tasks USING (counselor_id)
    ), unscoped_leads AS (
      SELECT count(lead.id)::int AS active_leads
      FROM target_team team
      LEFT JOIN leads lead ON lead.org_id = team.org_id
        AND lead.team_id IS NULL
        AND lead.archived_at IS NULL
        AND lead.status IN ('new','contacted','consulting','trial')
    ), snapshot_payload AS (
      SELECT jsonb_build_object(
        'counselors', COALESCE((
          SELECT jsonb_agg(jsonb_build_object(
            'counselorId', counselor.counselor_id,
            'activeLeads', counselor.active_leads,
            'openTasks', counselor.open_tasks,
            'overdueTasks', counselor.overdue_tasks
          ) ORDER BY counselor.counselor_id)
          FROM counselor_metrics counselor
        ), '[]'::jsonb),
        'teamTotals', jsonb_build_object(
          'activeLeads', (SELECT active_leads FROM team_leads),
          'openTasks', COALESCE((SELECT sum(open_tasks)::int FROM counselor_metrics), 0),
          'overdueTasks', COALESCE((SELECT sum(overdue_tasks)::int FROM counselor_metrics), 0)
        ),
        'unscopedActiveLeads', (SELECT active_leads FROM unscoped_leads),
        'teamMetricsExcludeUnscopedLeads', true
      ) AS payload
    )
    INSERT INTO team_disbandment_snapshots (org_id, team_id, captured_at, payload)
    SELECT team.org_id, team.team_id, captured.captured_at, payload.payload
    FROM target_team team
    CROSS JOIN capture_time captured
    CROSS JOIN snapshot_payload payload
    ON CONFLICT (team_id) DO NOTHING
    RETURNING org_id, team_id, captured_at, payload
  `, [orgId, teamId]);

  if (snapshot) return snapshot;

  const { rows: [team] } = await client.query(
    'SELECT 1 FROM teams WHERE org_id = $1 AND id = $2', [orgId, teamId],
  );
  if (!team) throw new HttpError(404, 'Team not found');
  throw new HttpError(409, 'The final team snapshot has already been captured');
}

/**
 * Atomically disband a team. This service is intentionally not wired to an HTTP route;
 * disbandment remains unavailable until its required isolation and end-to-end gates pass.
 */
export async function disbandTeam(actor, teamId, { ip } = {}) {
  if (actor?.role !== 'admin' || !actor.orgId || !actor.id) {
    throw new HttpError(403, 'Administrator access is required');
  }
  const id = uuid.parse(teamId);

  return tx(async (client) => {
    // Match membership approval/reapplication ordering: lock team, then Manager, Counselor,
    // and request rows. The team lock serializes approval/reapply against this operation.
    const { rows: [team] } = await client.query(`SELECT id,org_id,name,is_active
      FROM teams WHERE id=$1 AND org_id=$2 FOR UPDATE`, [id, actor.orgId]);
    if (!team) throw new HttpError(404, 'Team not found');
    if (!team.is_active) throw new HttpError(409, 'Team is already disbanded');

    // Lock CRM rows in the same Lead -> related work order used by Lead operations. All locks
    // are acquired before capturing the snapshot, which remains immediately before mutations.
    const { rows: leads } = await client.query(`SELECT id FROM leads
      WHERE org_id=$1 AND team_id=$2 ORDER BY id FOR UPDATE`, [actor.orgId, id]);
    const leadIds = leads.map(({ id: leadId }) => leadId);

    await client.query(`SELECT id FROM users
      WHERE org_id=$1 AND team_id=$2 AND role='manager' AND is_active
      ORDER BY id FOR SHARE`, [actor.orgId, id]);
    const { rows: counselors } = await client.query(`SELECT id FROM users
      WHERE org_id=$1 AND team_id=$2 AND role='counselor'
      ORDER BY id FOR UPDATE`, [actor.orgId, id]);
    const counselorIds = counselors.map(({ id: counselorId }) => counselorId);

    await client.query(`SELECT task.id FROM tasks task
      WHERE task.org_id=$1 AND task.status IN ('todo','doing')
        AND (task.assignee_id=ANY($2::uuid[]) OR task.lead_id=ANY($3::uuid[]))
      ORDER BY task.id FOR UPDATE`, [actor.orgId, counselorIds, leadIds]);
    await client.query(`SELECT appointment.id FROM appointments appointment
      WHERE appointment.org_id=$1 AND appointment.status='scheduled'
        AND appointment.scheduled_at>clock_timestamp()
        AND (appointment.owner_id=ANY($2::uuid[]) OR appointment.lead_id=ANY($3::uuid[]))
      ORDER BY appointment.id FOR UPDATE`, [actor.orgId, counselorIds, leadIds]);
    await client.query(`SELECT id FROM team_membership_requests
      WHERE org_id=$1 AND requested_team_id=$2 AND status='pending'
      ORDER BY id FOR UPDATE`, [actor.orgId, id]);

    const snapshot = await captureTeamDisbandmentSnapshot(client, actor.orgId, id);

    const { rows: [disbandedTeam] } = await client.query(`UPDATE teams
      SET is_active=false,updated_at=clock_timestamp()
      WHERE id=$1 AND org_id=$2 AND is_active=true
      RETURNING id,name,is_active,updated_at`, [id, actor.orgId]);
    if (!disbandedTeam) throw new HttpError(409, 'Team is no longer active');

    const { rowCount: counselorsDeactivated } = await client.query(`UPDATE users
      SET is_active=false,team_id=NULL,updated_at=clock_timestamp()
      WHERE org_id=$1 AND team_id=$2 AND role='counselor'`, [actor.orgId, id]);
    const leadsCleared = await clearLeadTeamForDisband(client, actor.orgId, id);
    const { rowCount: tasksClosed } = await client.query(`UPDATE tasks
      SET status='closed',updated_at=clock_timestamp()
      WHERE org_id=$1 AND status IN ('todo','doing')
        AND (assignee_id=ANY($2::uuid[]) OR lead_id=ANY($3::uuid[]))`,
    [actor.orgId, counselorIds, leadIds]);
    const { rowCount: appointmentsCancelled } = await client.query(`UPDATE appointments
      SET status='cancelled',updated_at=clock_timestamp()
      WHERE org_id=$1 AND status='scheduled' AND scheduled_at>clock_timestamp()
        AND (owner_id=ANY($2::uuid[]) OR lead_id=ANY($3::uuid[]))`,
    [actor.orgId, counselorIds, leadIds]);
    const pendingRequestsCancelled = await cancelPendingRequestsForDisband(client, actor.orgId, id);

    await appendAudit(client, {
      orgId: actor.orgId,
      actorId: actor.id,
      action: 'disband',
      entityType: 'team',
      entityId: id,
      ip,
      changes: {
        counselorsDeactivated,
        counselorIds,
        leadsCleared,
        tasksClosed,
        appointmentsCancelled,
        appointmentCancellationReason: 'Team disbanded',
        pendingRequestsCancelled,
        snapshotCapturedAt: snapshot.captured_at,
      },
    });

    return {
      team: disbandedTeam,
      snapshot,
      effects: {
        counselorsDeactivated,
        leadsCleared,
        tasksClosed,
        appointmentsCancelled,
        pendingRequestsCancelled,
      },
    };
  });
}
