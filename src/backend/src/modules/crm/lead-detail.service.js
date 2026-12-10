import { tx } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';
import { allowedStageTargets, leadReadScopeClause } from './lead-policy.js';

export async function getLeadDetail(actor, leadId) {
  return tx(async (client) => {
    const scope = leadReadScopeClause(actor, 'l.owner_id', 3);
    const formerOwnerClause = actor.role === 'counselor'
      ? ` OR EXISTS (SELECT 1 FROM lead_assignment_history h
          WHERE h.org_id=l.org_id AND h.lead_id=l.id AND h.from_owner_id=$${3 + scope.params.length})`
      : '';
    const accessParams = [leadId, actor.orgId, ...scope.params];
    accessParams.push(actor.id);
    const { rows: [accessible] } = await client.query(`SELECT l.id,l.owner_id,
        EXISTS (SELECT 1 FROM lead_assignment_history h
          WHERE h.org_id=l.org_id AND h.lead_id=l.id AND h.from_owner_id=$${3 + scope.params.length}) AS former_owner
      FROM leads l WHERE l.id=$1 AND l.org_id=$2
        AND (${scope.clause}${formerOwnerClause})`, accessParams);
    if (!accessible) throw new HttpError(404, 'Lead not found');

    const { rows: [lead] } = await client.query(`SELECT l.*,
        owner.full_name AS owner_name, owner.team_id AS owner_team_id, team.name AS owner_team_name,
        creator.full_name AS created_by_name
      FROM leads l
      LEFT JOIN users owner ON owner.id=l.owner_id AND owner.org_id=l.org_id
      LEFT JOIN teams team ON team.id=owner.team_id AND team.org_id=l.org_id
      LEFT JOIN users creator ON creator.id=l.created_by AND creator.org_id=l.org_id
      WHERE l.id=$1 AND l.org_id=$2`, [leadId, actor.orgId]);

    const { rows: courseRows } = await client.query(`SELECT c.id,c.name,c.code FROM lead_courses lc
      JOIN courses c ON c.id=lc.course_id AND c.org_id=lc.org_id
      WHERE lc.org_id=$1 AND lc.lead_id=$2 ORDER BY c.name,c.id`, [actor.orgId, leadId]);
    const { rows: trialResults } = await client.query(`SELECT tr.*,a.appointment_type,a.status AS appointment_status,
        a.scheduled_at AS appointment_start_at,u.full_name AS evaluator_name
      FROM trial_results tr JOIN appointments a ON a.org_id=tr.org_id AND a.id=tr.appointment_id
      LEFT JOIN users u ON u.id=tr.updated_by AND u.org_id=tr.org_id
      WHERE tr.org_id=$1 AND tr.lead_id=$2 ORDER BY a.scheduled_at DESC,tr.created_at DESC`, [actor.orgId, leadId]);
    const { rows: stageHistory } = await client.query(`SELECT h.id,h.from_stage,h.to_stage,h.actor_id,u.full_name AS actor_name,
        h.occurred_at,h.reason,h.request_id
      FROM lead_stage_history h
      LEFT JOIN users u ON u.id=h.actor_id AND u.org_id=h.org_id
      WHERE h.org_id=$1 AND h.lead_id=$2 ORDER BY h.occurred_at,h.id`, [actor.orgId, leadId]);
    const { rows: assignmentHistory } = await client.query(`SELECT h.id,h.from_owner_id,prior.full_name AS from_owner_name,
        h.to_owner_id,next_owner.full_name AS to_owner_name,h.actor_id,actor.full_name AS actor_name,
        h.occurred_at,h.note,h.bulk_operation_id
      FROM lead_assignment_history h
      LEFT JOIN users prior ON prior.id=h.from_owner_id AND prior.org_id=h.org_id
      JOIN users next_owner ON next_owner.id=h.to_owner_id AND next_owner.org_id=h.org_id
      LEFT JOIN users actor ON actor.id=h.actor_id AND actor.org_id=h.org_id
      WHERE h.org_id=$1 AND h.lead_id=$2 ORDER BY h.occurred_at,h.id`, [actor.orgId, leadId]);

    const isReadOnlyFormerOwner = actor.role === 'counselor' && accessible.former_owner && accessible.owner_id !== actor.id;
    const { rows: appointments } = isReadOnlyFormerOwner ? { rows: [] } : await client.query(`SELECT a.id,a.appointment_type,
        a.title,a.scheduled_at AS start_at,a.ends_at AS end_at,a.room,a.status,a.owner_id,u.full_name AS owner_name,
        c.name AS course_name,t.id AS reminder_task_id,t.due_at AS reminder_due_at,act.occurred_at AS timeline_at
      FROM appointments a
      JOIN users u ON u.id=a.owner_id AND u.org_id=a.org_id
      LEFT JOIN courses c ON c.id=a.course_id AND c.org_id=a.org_id
      LEFT JOIN tasks t ON t.org_id=a.org_id AND t.appointment_id=a.id
      LEFT JOIN activities act ON act.org_id=a.org_id AND act.appointment_id=a.id
      WHERE a.org_id=$1 AND a.lead_id=$2 ORDER BY a.scheduled_at DESC,a.id`, [actor.orgId, leadId]);

    const courseIds = courseRows.length
      ? courseRows.map((course) => course.id)
      : (lead.interested_course_id ? [lead.interested_course_id] : []);
    const managerHasOwnedLead = actor.role !== 'manager' || lead.owner_id !== null;
    const canEdit = !lead.archived_at && ['counselor','manager'].includes(actor.role) && managerHasOwnedLead && !isReadOnlyFormerOwner;
    const roleCanManageStages = ['counselor','manager'].includes(actor.role) && managerHasOwnedLead && !isReadOnlyFormerOwner;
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
      trial_results: trialResults,
      appointments,
      authorized_actions: {
        edit: canEdit,
        update_stage: stageTransitions.length > 0,
        stage_transitions: stageTransitions,
        convert: allowedTargets.includes('enrolled') && !lead.converted_student_id,
        register_class: !lead.archived_at && Boolean(lead.converted_student_id) && managerHasOwnedLead
          && !isReadOnlyFormerOwner && (lead.status === 'enrolled' || allowedTargets.includes('enrolled')),
        archive: actor.role === 'manager' && managerHasOwnedLead && !lead.archived_at && lead.status !== 'enrolled',
        assign: actor.role === 'manager' && !lead.archived_at,
        schedule_appointment: !lead.archived_at && !isReadOnlyFormerOwner && ['counselor','manager'].includes(actor.role)
          && ['consulting','trial'].includes(lead.status) && (actor.role === 'manager' || lead.owner_id === actor.id),
      },
    };
  }, { isolation: 'REPEATABLE READ', readOnly: true });
}
