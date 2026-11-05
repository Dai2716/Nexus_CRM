import { tx } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';
import { scopeClause } from '../../utils/scope.js';
import { allowedStageTargets } from './lead-policy.js';

export async function getLeadDetail(actor, leadId) {
  return tx(async (client) => {
    const scope = scopeClause(actor, 'l.owner_id', 3);
    const { rows: [accessible] } = await client.query(`SELECT l.id FROM leads l
      WHERE l.id=$1 AND l.org_id=$2 ${scope.clause ? `AND ${scope.clause}` : ''}`,
    [leadId, actor.orgId, ...scope.params]);
    if (!accessible) throw new HttpError(404, 'Lead not found');

    const { rows: [lead] } = await client.query(`SELECT l.*,
        owner.full_name AS owner_name, owner.team_id AS owner_team_id, team.name AS owner_team_name,
        creator.full_name AS created_by_name
      FROM leads l
      LEFT JOIN users owner ON owner.id=l.owner_id AND owner.org_id=l.org_id
      LEFT JOIN teams team ON team.id=owner.team_id AND team.org_id=l.org_id
      LEFT JOIN users creator ON creator.id=l.created_by AND creator.org_id=l.org_id
      WHERE l.id=$1 AND l.org_id=$2`, [leadId, actor.orgId]);

    const [{ rows: courseRows }, { rows: stageHistory }, { rows: assignmentHistory }] = await Promise.all([
      client.query(`SELECT c.id,c.name,c.code FROM lead_courses lc
        JOIN courses c ON c.id=lc.course_id AND c.org_id=lc.org_id
        WHERE lc.org_id=$1 AND lc.lead_id=$2 ORDER BY c.name,c.id`, [actor.orgId, leadId]),
      client.query(`SELECT h.id,h.from_stage,h.to_stage,h.actor_id,u.full_name AS actor_name,
          h.occurred_at,h.reason,h.request_id
        FROM lead_stage_history h
        LEFT JOIN users u ON u.id=h.actor_id AND u.org_id=h.org_id
        WHERE h.org_id=$1 AND h.lead_id=$2 ORDER BY h.occurred_at,h.id`, [actor.orgId, leadId]),
      client.query(`SELECT h.id,h.from_owner_id,prior.full_name AS from_owner_name,
          h.to_owner_id,next_owner.full_name AS to_owner_name,h.actor_id,actor.full_name AS actor_name,
          h.occurred_at,h.note,h.bulk_operation_id
        FROM lead_assignment_history h
        LEFT JOIN users prior ON prior.id=h.from_owner_id AND prior.org_id=h.org_id
        JOIN users next_owner ON next_owner.id=h.to_owner_id AND next_owner.org_id=h.org_id
        LEFT JOIN users actor ON actor.id=h.actor_id AND actor.org_id=h.org_id
        WHERE h.org_id=$1 AND h.lead_id=$2 ORDER BY h.occurred_at,h.id`, [actor.orgId, leadId]),
    ]);

    const courseIds = courseRows.length
      ? courseRows.map((course) => course.id)
      : (lead.interested_course_id ? [lead.interested_course_id] : []);
    const canEdit = !lead.archived_at && ['counselor','manager'].includes(actor.role);
    const roleCanManageStages = ['counselor','manager'].includes(actor.role);
    const allowedTargets = !lead.archived_at && roleCanManageStages
      ? allowedStageTargets(lead.status, actor.role)
      : [];
    const stageTransitions = allowedTargets.filter((stage) => stage !== 'enrolled');
    return {
      ...lead,
      course_ids: courseIds,
      courses: courseRows,
      stage_history: stageHistory,
      assignment_history: assignmentHistory,
      authorized_actions: {
        edit: canEdit,
        update_stage: stageTransitions.length > 0,
        stage_transitions: stageTransitions,
        convert: allowedTargets.includes('enrolled') && !lead.converted_student_id,
        archive: actor.role === 'manager' && !lead.archived_at && lead.status !== 'enrolled',
        assign: ['admin','manager'].includes(actor.role) && !lead.archived_at,
      },
    };
  }, { isolation: 'REPEATABLE READ', readOnly: true });
}
