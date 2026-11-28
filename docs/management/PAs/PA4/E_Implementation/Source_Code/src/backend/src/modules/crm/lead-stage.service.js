import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { scopeClause } from '../../utils/scope.js';
import { appendLeadStageHistory } from './lead-history.js';
import { assertExpectedVersion, assertStageTransition, LEAD_STAGES } from './lead-policy.js';

const stageChangeSchema = z.object({
  stage: z.enum(LEAD_STAGES),
  expected_version: z.number().int().positive(),
  reason: z.string().trim().max(2000).optional(),
}).strict();

export async function changeLeadStage(actor, leadId, rawInput, { requestId, ip } = {}) {
  const input = stageChangeSchema.parse(rawInput);
  return tx(async (client) => {
    const scope = scopeClause(actor, 'l.owner_id', 3);
    const { rows: [lead] } = await client.query(`SELECT l.* FROM leads l
      WHERE l.id=$1 AND l.org_id=$2 ${scope.clause ? `AND ${scope.clause}` : ''} FOR UPDATE`,
    [leadId, actor.orgId, ...scope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');
    if (lead.archived_at) throw new HttpError(409, 'Archived leads cannot change stage', { code: 'ARCHIVED_LEAD' });
    assertExpectedVersion(input.expected_version, lead.version);
    assertStageTransition(lead.status, input.stage, { role: actor.role, reason: input.reason });

    // Enrolled requires a successful class registration; direct pipeline changes are blocked.
    if (input.stage === 'enrolled') {
      throw new HttpError(409, 'Register the converted Student in a class intake to enroll this Lead', { code: 'CLASS_REGISTRATION_REQUIRED' });
    }

    const lostReason = input.stage === 'lost' ? input.reason.trim() :
      lead.status === 'lost' && input.stage === 'new' ? null : lead.lost_reason;
    const { rows: [saved] } = await client.query(`UPDATE leads SET status=$1,lost_reason=$2,
      version=version+1,updated_at=now() WHERE id=$3 AND org_id=$4 RETURNING *`,
    [input.stage, lostReason, lead.id, actor.orgId]);
    await appendLeadStageHistory(client, {
      orgId: actor.orgId, leadId: lead.id, fromStage: lead.status, toStage: input.stage,
      actorId: actor.id, reason: input.reason ?? null, requestId,
    });
    await appendAudit(client, {
      orgId: actor.orgId, actorId: actor.id, action: 'stage_change', entityType: 'lead', entityId: lead.id, ip,
      changes: { fromStage: lead.status, toStage: input.stage, reason: input.reason ?? null, version: saved.version },
    });
    return saved;
  });
}
