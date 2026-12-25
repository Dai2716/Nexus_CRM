import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { appendLeadAssignmentHistory } from './lead-history.js';
import { assertAssignmentNote, assertLeadNotLost } from './lead-policy.js';

const uuid = z.string().uuid();
const requestSchema = z.object({
  destination_team_id: uuid,
  note: z.string().trim().max(2000).optional(),
}).strict();
const decisionSchema = z.discriminatedUnion('decision', [
  z.object({
    decision: z.literal('approve'),
    owner_id: uuid,
    note: z.string().trim().max(2000).optional(),
  }).strict(),
  z.object({
    decision: z.literal('reject'),
    note: z.string().trim().max(2000).optional(),
  }).strict(),
]);

function requireManager(actor) {
  if (actor?.role !== 'manager' || !actor.orgId || !actor.id) {
    throw new HttpError(403, 'Team handover is not permitted');
  }
}

async function lockTeams(client, orgId, ids) {
  const teamIds = [...new Set(ids)].sort();
  const { rows } = await client.query(`SELECT id,is_active FROM teams
    WHERE org_id=$1 AND id=ANY($2::uuid[]) ORDER BY id FOR UPDATE`, [orgId, teamIds]);
  if (rows.length !== teamIds.length) throw new HttpError(404, 'Team not found');
  const teams = new Map(rows.map((team) => [team.id, team]));
  for (const id of teamIds) {
    if (!teams.get(id).is_active) throw new HttpError(409, 'Team handover requires active teams');
  }
  return teams;
}

async function lockManagers(client, orgId, managerIds) {
  const ids = [...new Set(managerIds)].sort();
  const { rows } = await client.query(`SELECT id,role,is_active,team_id FROM users
    WHERE org_id=$1 AND id=ANY($2::uuid[]) ORDER BY id FOR UPDATE`, [orgId, ids]);
  return new Map(rows.map((user) => [user.id, user]));
}

function isManagerFor(user, teamId) {
  return Boolean(user && user.role === 'manager' && user.is_active && user.team_id === teamId);
}

function requestSummary(request) {
  return {
    id: request.id,
    lead_id: request.lead_id,
    source_team_id: request.source_team_id,
    destination_team_id: request.destination_team_id,
    status: request.status,
    request_note: request.request_note,
    requested_at: request.requested_at,
  };
}

export async function requestLeadTeamHandover(actor, leadId, rawInput, { requestId, ip } = {}) {
  requireManager(actor);
  const validLeadId = uuid.parse(leadId);
  const input = requestSchema.parse(rawInput);
  if (!actor.teamId || actor.teamId === input.destination_team_id) {
    throw new HttpError(400, 'Choose a different active destination team');
  }
  const note = input.note || null;

  try {
    return await tx(async (client) => {
      await lockTeams(client, actor.orgId, [actor.teamId, input.destination_team_id]);

      const { rows: [lead] } = await client.query(`SELECT id,org_id,team_id,owner_id,status,version,archived_at
        FROM leads WHERE id=$1 AND org_id=$2 FOR UPDATE`, [validLeadId, actor.orgId]);
      if (!lead || lead.archived_at || lead.team_id !== actor.teamId) {
        throw new HttpError(404, 'Lead not found');
      }
      assertLeadNotLost(lead);

      const managers = await lockManagers(client, actor.orgId, [actor.id]);
      if (!isManagerFor(managers.get(actor.id), actor.teamId)) {
        throw new HttpError(403, 'Source team Manager access is required');
      }
      assertAssignmentNote(lead.status, note);

      const { rows: [existing] } = await client.query(`SELECT id FROM lead_team_handover_requests
        WHERE org_id=$1 AND lead_id=$2 AND status='pending' FOR UPDATE`, [actor.orgId, lead.id]);
      if (existing) throw new HttpError(409, 'A handover request is already pending for this Lead');

      const { rows: [request] } = await client.query(`INSERT INTO lead_team_handover_requests
        (org_id,lead_id,source_team_id,destination_team_id,requested_by,request_note)
        VALUES ($1,$2,$3,$4,$5,$6)
        RETURNING id,lead_id,source_team_id,destination_team_id,requested_by,request_note,status,requested_at`,
      [actor.orgId, lead.id, actor.teamId, input.destination_team_id, actor.id, note]);
      await appendAudit(client, {
        orgId: actor.orgId,
        actorId: actor.id,
        action: 'request_handover',
        entityType: 'lead_team_handover_request',
        entityId: request.id,
        ip,
        changes: {
          leadId: lead.id,
          sourceTeamId: actor.teamId,
          destinationTeamId: input.destination_team_id,
          status: 'pending',
          note,
          requestId,
        },
      });
      return requestSummary(request);
    });
  } catch (error) {
    if (error?.code === '23505' && error.constraint === 'lead_team_handover_one_pending_per_lead') {
      throw new HttpError(409, 'A handover request is already pending for this Lead');
    }
    throw error;
  }
}

export async function listIncomingLeadTeamHandoverRequests(actor) {
  requireManager(actor);
  if (!actor.teamId) return { data: [] };
  return tx(async (client) => {
    const { rows: [manager] } = await client.query(`SELECT u.id,u.role,u.is_active,u.team_id,t.is_active AS team_is_active
      FROM users u JOIN teams t ON t.org_id=u.org_id AND t.id=u.team_id
      WHERE u.id=$1 AND u.org_id=$2`, [actor.id, actor.orgId]);
    if (!isManagerFor(manager, actor.teamId) || !manager.team_is_active) {
      throw new HttpError(403, 'Destination team Manager access is required');
    }
    const { rows } = await client.query(`SELECT request.id,request.lead_id,l.status AS lead_status,
        request.source_team_id,source_team.name AS source_team_name,
        request.destination_team_id,destination_team.name AS destination_team_name,
        request.requested_by,requester.full_name AS requested_by_name,
        request.request_note,request.requested_at
      FROM lead_team_handover_requests request
      JOIN leads l ON l.id=request.lead_id AND l.org_id=request.org_id
      JOIN teams source_team ON source_team.id=request.source_team_id AND source_team.org_id=request.org_id
      JOIN teams destination_team ON destination_team.id=request.destination_team_id AND destination_team.org_id=request.org_id
      JOIN users requester ON requester.id=request.requested_by AND requester.org_id=request.org_id
      WHERE request.org_id=$1 AND request.destination_team_id=$2 AND request.status='pending'
      ORDER BY request.requested_at,request.id`, [actor.orgId, actor.teamId]);
    return { data: rows };
  }, { readOnly: true });
}

export async function decideLeadTeamHandoverRequest(actor, requestId, rawInput, { requestId: correlationId, ip } = {}) {
  requireManager(actor);
  const validRequestId = uuid.parse(requestId);
  const input = decisionSchema.parse(rawInput);
  const initial = await tx(async (client) => {
    const { rows: [request] } = await client.query(`SELECT id,org_id,lead_id,source_team_id,destination_team_id,
        requested_by,status,request_note
      FROM lead_team_handover_requests WHERE id=$1 AND org_id=$2`, [validRequestId, actor.orgId]);
    return request;
  }, { readOnly: true });
  if (!initial || !actor.teamId || initial.destination_team_id !== actor.teamId) {
    throw new HttpError(404, 'Handover request not found');
  }

  return tx(async (client) => {
    const teams = await lockTeams(client, actor.orgId, [initial.source_team_id, initial.destination_team_id]);

    const { rows: [lead] } = await client.query(`SELECT id,org_id,team_id,owner_id,status,version,archived_at
      FROM leads WHERE id=$1 AND org_id=$2 FOR UPDATE`, [initial.lead_id, actor.orgId]);
    if (!lead) throw new HttpError(404, 'Handover request not found');

    const managers = await lockManagers(client, actor.orgId, [initial.requested_by, actor.id]);
    const sourceManager = managers.get(initial.requested_by);
    const destinationManager = managers.get(actor.id);
    if (!isManagerFor(destinationManager, initial.destination_team_id)) {
      throw new HttpError(404, 'Handover request not found');
    }

    let destinationCounselor = null;
    if (input.decision === 'approve') {
      if (!isManagerFor(sourceManager, initial.source_team_id)) {
        throw new HttpError(409, 'The requesting Manager is no longer assigned to the source team');
      }
      if (lead.archived_at || lead.team_id !== initial.source_team_id) {
        throw new HttpError(409, 'Lead is no longer available for this handover');
      }
      assertLeadNotLost(lead);
      assertAssignmentNote(lead.status, initial.request_note || input.note);
      const { rows: [counselor] } = await client.query(`SELECT id,role,is_active,team_id FROM users
        WHERE id=$1 AND org_id=$2 FOR UPDATE`, [input.owner_id, actor.orgId]);
      if (!counselor || counselor.role !== 'counselor' || !counselor.is_active
          || counselor.team_id !== initial.destination_team_id) {
        throw new HttpError(400, 'Select an active Counselor from the destination team');
      }
      destinationCounselor = counselor;
    }

    await client.query(`SELECT id FROM tasks WHERE org_id=$1 AND lead_id=$2 AND status IN ('todo','doing')
      ORDER BY id FOR UPDATE`, [actor.orgId, lead.id]);
    await client.query(`SELECT id FROM appointments WHERE org_id=$1 AND lead_id=$2 AND status='scheduled'
      ORDER BY id FOR UPDATE`, [actor.orgId, lead.id]);

    const { rows: [request] } = await client.query(`SELECT id,status,request_note FROM lead_team_handover_requests
      WHERE id=$1 AND org_id=$2 FOR UPDATE`, [validRequestId, actor.orgId]);
    if (!request || request.status !== 'pending') {
      throw new HttpError(409, 'Handover request has already been decided');
    }
    if (lead.team_id !== initial.source_team_id) {
      throw new HttpError(409, 'Lead team changed before the handover decision');
    }
    if (!teams.get(initial.source_team_id)?.is_active || !teams.get(initial.destination_team_id)?.is_active) {
      throw new HttpError(409, 'Handover requires both teams to remain active');
    }

    if (input.decision === 'reject') {
      const { rows: [saved] } = await client.query(`UPDATE lead_team_handover_requests
        SET status='rejected',decided_by=$1,decided_at=clock_timestamp(),decision_note=$2,updated_at=clock_timestamp()
        WHERE id=$3 AND org_id=$4 AND status='pending'
        RETURNING id,lead_id,source_team_id,destination_team_id,status,decided_by,decided_at`,
      [actor.id, input.note || null, validRequestId, actor.orgId]);
      if (!saved) throw new HttpError(409, 'Handover request has already been decided');
      await appendAudit(client, {
        orgId: actor.orgId,
        actorId: actor.id,
        action: 'reject_handover',
        entityType: 'lead_team_handover_request',
        entityId: saved.id,
        ip,
        changes: { leadId: lead.id, status: saved.status, decisionNote: input.note || null, requestId: correlationId },
      });
      return { request: saved, lead: { id: lead.id, team_id: lead.team_id, owner_id: lead.owner_id, version: lead.version } };
    }

    const { rows: [savedLead] } = await client.query(`UPDATE leads
      SET team_id=$1,owner_id=$2,version=version+1,updated_at=clock_timestamp()
      WHERE id=$3 AND org_id=$4 AND team_id=$5 AND archived_at IS NULL
      RETURNING id,team_id,owner_id,version,status`,
    [initial.destination_team_id, destinationCounselor.id, lead.id, actor.orgId, initial.source_team_id]);
    if (!savedLead) throw new HttpError(409, 'Lead changed before the handover decision');

    const { rowCount: openTasksTransferred } = await client.query(`UPDATE tasks
      SET assignee_id=$1,updated_at=clock_timestamp()
      WHERE org_id=$2 AND lead_id=$3 AND status IN ('todo','doing')`,
    [destinationCounselor.id, actor.orgId, lead.id]);
    const { rowCount: scheduledAppointmentsTransferred } = await client.query(`UPDATE appointments
      SET owner_id=$1,updated_at=clock_timestamp()
      WHERE org_id=$2 AND lead_id=$3 AND status='scheduled'`,
    [destinationCounselor.id, actor.orgId, lead.id]);

    const effectiveNote = request.request_note || input.note || 'Cross-team Lead handover approved';
    await appendLeadAssignmentHistory(client, {
      orgId: actor.orgId,
      leadId: lead.id,
      fromOwnerId: lead.owner_id,
      toOwnerId: destinationCounselor.id,
      actorId: actor.id,
      note: effectiveNote,
    });
    await client.query(`INSERT INTO activities(org_id,type,subject,content,lead_id,user_id,occurred_at)
      VALUES ($1,'note','Lead team handover approved',$2,$3,$4,clock_timestamp())`, [
      actor.orgId,
      `Lead moved from team ${initial.source_team_id} to team ${initial.destination_team_id}.`,
      lead.id,
      actor.id,
    ]);

    const { rows: [savedRequest] } = await client.query(`UPDATE lead_team_handover_requests
      SET status='approved',decided_by=$1,decided_at=clock_timestamp(),decision_note=$2,
          destination_owner_id=$3,updated_at=clock_timestamp()
      WHERE id=$4 AND org_id=$5 AND status='pending'
      RETURNING id,lead_id,source_team_id,destination_team_id,status,decided_by,decided_at,destination_owner_id`,
    [actor.id, input.note || null, destinationCounselor.id, validRequestId, actor.orgId]);
    if (!savedRequest) throw new HttpError(409, 'Handover request has already been decided');

    const transfer = { openTasksTransferred, scheduledAppointmentsTransferred };
    await appendAudit(client, {
      orgId: actor.orgId,
      actorId: actor.id,
      action: 'approve_handover',
      entityType: 'lead_team_handover_request',
      entityId: savedRequest.id,
      ip,
      changes: {
        leadId: lead.id,
        sourceTeamId: initial.source_team_id,
        destinationTeamId: initial.destination_team_id,
        destinationOwnerId: destinationCounselor.id,
        status: savedRequest.status,
        ...transfer,
        requestId: correlationId,
      },
    });
    await appendAudit(client, {
      orgId: actor.orgId,
      actorId: actor.id,
      action: 'team_handover',
      entityType: 'lead',
      entityId: lead.id,
      ip,
      changes: {
        fromTeamId: initial.source_team_id,
        toTeamId: initial.destination_team_id,
        fromOwnerId: lead.owner_id,
        toOwnerId: destinationCounselor.id,
        requestId: savedRequest.id,
        version: savedLead.version,
        ...transfer,
      },
    });

    return { request: savedRequest, lead: savedLead, transferred_work: transfer };
  });
}
