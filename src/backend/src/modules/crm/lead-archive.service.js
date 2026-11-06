import { tx } from '../../db/pool.js';
import { appendAudit } from '../../middleware/audit.js';
import { HttpError } from '../../utils/errors.js';
import { scopeClause } from '../../utils/scope.js';
import { assertArchiveAllowed } from './lead-policy.js';

export async function archiveLead(actor, leadId, { requestId, ip } = {}) {
  return tx(async (client) => {
    // Keep lookup tenant- and role-scoped before applying the archive policy.
    const scope = scopeClause(actor, 'l.owner_id', 3);
    const { rows: [lead] } = await client.query(`SELECT l.* FROM leads l
      WHERE l.id=$1 AND l.org_id=$2 ${scope.clause ? `AND ${scope.clause}` : ''} FOR UPDATE`,
    [leadId, actor.orgId, ...scope.params]);
    if (!lead) throw new HttpError(404, 'Lead not found');
    assertArchiveAllowed(actor, lead);

    const { rows: [archived] } = await client.query(`UPDATE leads
      SET archived_at=clock_timestamp(), archived_by=$1, updated_at=now(), version=version+1
      WHERE id=$2 AND org_id=$3 RETURNING *`, [actor.id, lead.id, actor.orgId]);
    await appendAudit(client, {
      orgId: actor.orgId, actorId: actor.id, action: 'archive', entityType: 'lead', entityId: lead.id, ip,
      changes: { archivedAt: archived.archived_at, archivedBy: actor.id, version: archived.version, requestId },
    });
    return archived;
  });
}
