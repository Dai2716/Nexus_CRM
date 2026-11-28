import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { scopeClause } from '../../utils/scope.js';
import { leadReadScopeClause } from './lead-policy.js';

const leadIdSchema = z.string().uuid();
const interactionSchema = z.object({
  type: z.enum(['call', 'meeting', 'note']),
  summary: z.string().trim().min(1).max(2000),
}).strict();

function assertLeadReader(actor) {
  if (!['manager', 'counselor'].includes(actor.role)) {
    throw new HttpError(403, 'Lead Management is not permitted');
  }
}

async function requireReadableLead(client, actor, leadId) {
  assertLeadReader(actor);
  const scope = leadReadScopeClause(actor, 'l.owner_id', 3);
  const params = [leadId, actor.orgId, ...scope.params];
  const formerOwnerClause = actor.role === 'counselor'
    ? ` OR EXISTS (SELECT 1 FROM lead_assignment_history h
        WHERE h.org_id=l.org_id AND h.lead_id=l.id AND h.from_owner_id=$${params.length + 1})`
    : '';
  if (formerOwnerClause) params.push(actor.id);

  const { rows: [lead] } = await client.query(`SELECT l.id,l.owner_id,l.archived_at
    FROM leads l
    WHERE l.id=$1 AND l.org_id=$2 AND (${scope.clause}${formerOwnerClause})`, params);
  if (!lead) throw new HttpError(404, 'Lead not found');
  return lead;
}

export async function listLeadInteractions(actor, leadId) {
  const validLeadId = leadIdSchema.parse(leadId);
  return tx(async (client) => {
    await requireReadableLead(client, actor, validLeadId);
    const { rows } = await client.query(`SELECT a.id,a.type,a.subject,a.content AS summary,
        a.user_id AS author_id,u.full_name AS author_name,a.occurred_at
      FROM activities a
      LEFT JOIN users u ON u.id=a.user_id AND u.org_id=a.org_id
      WHERE a.org_id=$1 AND a.lead_id=$2
      ORDER BY a.occurred_at DESC,a.id DESC`, [actor.orgId, validLeadId]);
    return { data: rows };
  }, { isolation: 'REPEATABLE READ', readOnly: true });
}

export async function createLeadInteraction(actor, leadId, rawInput, { ip } = {}) {
  const validLeadId = leadIdSchema.parse(leadId);
  const input = interactionSchema.parse(rawInput);
  if (!['manager', 'counselor'].includes(actor.role)) {
    throw new HttpError(403, 'Lead interaction logging is not permitted');
  }

  return tx(async (client) => {
    const scope = scopeClause(actor, 'l.owner_id', 3);
    const { rows: [lead] } = await client.query(`SELECT l.id,l.archived_at
      FROM leads l
      WHERE l.id=$1 AND l.org_id=$2 ${scope.clause ? `AND ${scope.clause}` : ''}
      FOR UPDATE`, [validLeadId, actor.orgId, ...scope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');
    if (lead.archived_at) {
      throw new HttpError(409, 'Archived leads cannot receive interactions', { code: 'ARCHIVED_LEAD' });
    }

    const { rows: [activity] } = await client.query(`INSERT INTO activities
        (org_id,lead_id,user_id,type,subject,content,occurred_at)
      VALUES ($1,$2,$3,$4,$5,$6,clock_timestamp())
      RETURNING id,type,subject,content AS summary,user_id AS author_id,occurred_at`,
    [actor.orgId, lead.id, actor.id, input.type, input.type, input.summary]);

    const { rows: [author] } = await client.query(
      'SELECT full_name AS author_name FROM users WHERE id=$1 AND org_id=$2', [actor.id, actor.orgId]);
    activity.author_name = author?.author_name ?? null;

    await appendAudit(client, {
      orgId: actor.orgId,
      actorId: actor.id,
      action: 'interaction.create',
      entityType: 'activity',
      entityId: activity.id,
      ip,
      changes: { lead_id: lead.id, type: activity.type, occurred_at: activity.occurred_at },
    });

    return activity;
  });
}
