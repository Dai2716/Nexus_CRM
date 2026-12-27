import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { appendLeadAssignmentHistory } from './lead-history.js';
import { assertAssignmentNote, assertExpectedVersion, assertLeadNotLost, requireEligibleCounselor, leadTeamReadScopeClause } from './lead-policy.js';
import { enqueueAssignmentNotification, processNotificationOutbox } from './notification-outbox.service.js';

const uuid = z.string().uuid();
const singleSchema = z.object({
  owner_id: uuid,
  expected_version: z.number().int().positive(),
  note: z.string().trim().max(2000).optional(),
}).strict();
const bulkSchema = z.object({
  owner_id: uuid,
  leads: z.array(z.object({ id: uuid, expected_version: z.number().int().positive() }).strict())
    .min(1).max(50),
  note: z.string().trim().max(2000).optional(),
}).strict().refine(({ leads }) => new Set(leads.map(({ id }) => id)).size === leads.length,
  { message: 'Lead identifiers must be unique', path: ['leads'] });

function assertAssignmentActor(actor) {
  if (actor.role !== 'manager') throw new HttpError(403, 'Lead assignment is not permitted');
}

async function transferRelatedWork(client, actor, lead, newOwnerId) {
  const { rowCount: taskCount } = await client.query(`UPDATE tasks SET assignee_id=$1,updated_at=now()
    WHERE org_id=$2 AND lead_id=$3 AND status IN ('todo','doing')`, [newOwnerId, actor.orgId, lead.id]);
  const { rowCount: appointmentCount } = await client.query(`UPDATE appointments SET owner_id=$1,updated_at=now()
    WHERE org_id=$2 AND lead_id=$3 AND status='scheduled'`, [newOwnerId, actor.orgId, lead.id]);
  await client.query(`INSERT INTO activities(org_id,type,subject,content,lead_id,user_id,occurred_at)
    VALUES ($1,'note','Lead reassigned','Lead ownership was transferred to a new Counselor.',$2,$3,now())`, [
    actor.orgId, lead.id, actor.id,
  ]);
  return { openTasksTransferred: taskCount, scheduledAppointmentsTransferred: appointmentCount };
}

async function notificationStates(ids) {
  try {
    const result = await processNotificationOutbox({ ids, limit: ids.length });
    return new Map(result.data.map((row) => [row.id, { status: row.status, attempts: row.attempts }]));
  } catch {
    return new Map(ids.map((id) => [id, { status: 'pending' }]));
  }
}

export async function clearLeadTeamForDisband(client, orgId, teamId) {
  const { rowCount } = await client.query(`UPDATE leads SET team_id=NULL
    WHERE org_id=$1 AND team_id=$2`, [orgId, teamId]);
  return rowCount;
}

export async function getAssignmentWorkload(actor) {
  assertAssignmentActor(actor);
  const { rows } = await tx((client) => client.query(`SELECT u.id,u.full_name,u.team_id,
      count(l.id)::int AS active_lead_count
    FROM users u
    LEFT JOIN leads l ON l.org_id=u.org_id AND l.owner_id=u.id AND l.archived_at IS NULL
      AND l.status IN ('new','contacted','consulting','trial') AND l.team_id=$2
    WHERE u.org_id=$1 AND u.role='counselor' AND u.is_active
      AND u.team_id=$2
    GROUP BY u.id,u.full_name,u.team_id
    ORDER BY u.full_name,u.id`, [actor.orgId, actor.teamId]), { readOnly: true });
  return { data: rows };
}

export async function assignLead(actor, leadId, rawInput, { requestId, ip } = {}) {
  assertAssignmentActor(actor);
  const validLeadId = uuid.parse(leadId);
  const input = singleSchema.parse(rawInput);
  const committed = await tx(async (client) => {
    const scope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
    const { rows: [lead] } = await client.query(`SELECT l.* FROM leads l
      WHERE l.id=$1 AND l.org_id=$2 AND l.archived_at IS NULL AND ${scope.clause} FOR UPDATE`,
    [validLeadId, actor.orgId, ...scope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');
    assertLeadNotLost(lead);
    assertExpectedVersion(input.expected_version, lead.version);
    assertAssignmentNote(lead.status, input.note);
    const owner = await requireEligibleCounselor(client, actor, input.owner_id);
    if (owner.id === lead.owner_id) throw new HttpError(409, 'Lead is already assigned to this Counselor', {
      code: 'LEAD_ALREADY_ASSIGNED',
    });
    const { rows: [saved] } = await client.query(`UPDATE leads SET owner_id=$1,version=version+1,updated_at=now()
      WHERE id=$2 AND org_id=$3 AND archived_at IS NULL RETURNING *`, [owner.id, lead.id, actor.orgId]);
    const transferredWork = await transferRelatedWork(client, actor, lead, owner.id);
    await appendLeadAssignmentHistory(client, {
      orgId: actor.orgId, leadId: lead.id, fromOwnerId: lead.owner_id,
      toOwnerId: owner.id, actorId: actor.id, note: input.note ?? null,
    });
    const notificationId = await enqueueAssignmentNotification(client, {
      orgId: actor.orgId, recipientId: owner.id, lead, fromOwnerId: lead.owner_id,
    });
    await appendAudit(client, {
      orgId: actor.orgId, actorId: actor.id, action: 'assign', entityType: 'lead', entityId: lead.id, ip,
      changes: {
        fromOwnerId: lead.owner_id, toOwnerId: owner.id, note: input.note ?? null,
        version: saved.version, requestId, ...transferredWork, notificationId,
      },
    });
    return { saved, notificationId, transferredWork };
  });
  const states = await notificationStates([committed.notificationId]);
  return { ...committed.saved, transferred_work: committed.transferredWork,
    notification_delivery: states.get(committed.notificationId) ?? { status: 'pending' } };
}

export async function bulkAssignLeads(actor, rawInput, { requestId, ip } = {}) {
  assertAssignmentActor(actor);
  const input = bulkSchema.parse(rawInput);
  const expectedVersions = new Map(input.leads.map(({ id, expected_version }) => [id, expected_version]));
  const ids = [...expectedVersions.keys()].sort();
  const committed = await tx(async (client) => {
    const scope = leadTeamReadScopeClause(actor, 'l.owner_id', 'l.team_id', 3);
    const { rows: leads } = await client.query(`SELECT l.* FROM leads l
      WHERE l.org_id=$1 AND l.id=ANY($2::uuid[]) AND l.archived_at IS NULL
        AND ${scope.clause}
      ORDER BY l.id FOR UPDATE`, [actor.orgId, ids, ...scope.params]);
    if (leads.length !== ids.length) throw new HttpError(404, 'One or more leads are not available');

    for (const lead of leads) assertLeadNotLost(lead);
    const owner = await requireEligibleCounselor(client, actor, input.owner_id);
    for (const lead of leads) {
      assertExpectedVersion(expectedVersions.get(lead.id), lead.version);
      assertAssignmentNote(lead.status, input.note);
      if (lead.owner_id === owner.id) throw new HttpError(409, 'One or more leads are already assigned to this Counselor', {
        code: 'LEAD_ALREADY_ASSIGNED',
      });
    }

    const bulkOperationId = randomUUID();
    const updated = [];
    const notificationIds = [];
    for (const lead of leads) {
      const { rows: [saved] } = await client.query(`UPDATE leads SET owner_id=$1,version=version+1,updated_at=now()
        WHERE id=$2 AND org_id=$3 AND archived_at IS NULL RETURNING *`, [owner.id, lead.id, actor.orgId]);
      const transferredWork = await transferRelatedWork(client, actor, lead, owner.id);
      await appendLeadAssignmentHistory(client, {
        orgId: actor.orgId, leadId: lead.id, fromOwnerId: lead.owner_id,
        toOwnerId: owner.id, actorId: actor.id, note: input.note ?? null, bulkOperationId,
      });
      const notificationId = await enqueueAssignmentNotification(client, {
        orgId: actor.orgId, recipientId: owner.id, lead, fromOwnerId: lead.owner_id, bulkOperationId,
      });
      notificationIds.push(notificationId);
      await appendAudit(client, {
        orgId: actor.orgId, actorId: actor.id, action: 'assign', entityType: 'lead', entityId: lead.id, ip,
        changes: {
          fromOwnerId: lead.owner_id, toOwnerId: owner.id, note: input.note ?? null,
          version: saved.version, bulkOperationId, requestId, ...transferredWork, notificationId,
        },
      });
      updated.push(saved);
    }
    return { bulkOperationId, data: updated, notificationIds };
  });
  const states = await notificationStates(committed.notificationIds);
  const notificationDelivery = committed.notificationIds.reduce((summary, id) => {
    const state = states.get(id)?.status ?? 'pending';
    summary[state] = (summary[state] ?? 0) + 1;
    return summary;
  }, {});
  return {
    bulkOperationId: committed.bulkOperationId,
    data: committed.data,
    notification_delivery: notificationDelivery,
  };
}
