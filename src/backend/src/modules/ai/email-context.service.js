import { z } from 'zod';
import { tx } from '../../db/pool.js';
import { HttpError } from '../../utils/errors.js';
import { leadReadScopeClause } from '../crm/lead-policy.js';

const identitySchema = z.object({ id: z.string().uuid(), orgId: z.string().uuid(), sessionId: z.string().uuid() });
const leadIdSchema = z.string().uuid();

// Internal transaction primitive, also reusable at quota admission. Only trusted
// middleware identity is accepted; role/team claims are refreshed from the DB.
export async function loadEmailLeadContext(client, identity, leadId) {
  const parsed = identitySchema.safeParse(identity);
  if (!parsed.success) throw new HttpError(401, 'Unauthenticated');
  const id = leadIdSchema.parse(leadId);
  const { id: userId, orgId, sessionId } = parsed.data;
  const { rows: [user] } = await client.query(`SELECT u.id,u.org_id,u.team_id,u.role,u.full_name
    FROM users u JOIN auth_sessions s ON s.user_id=u.id
    WHERE u.id=$1 AND u.org_id=$2 AND s.id=$3 AND u.is_active
      AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp()`, [userId, orgId, sessionId]);
  if (!user) throw new HttpError(401, 'Unauthenticated');

  const actor = { id: user.id, orgId: user.org_id, teamId: user.team_id, role: user.role, sessionId };
  const scope = leadReadScopeClause(actor, 'l.owner_id', 3);
  const { rows: [lead] } = await client.query(`SELECT l.id,l.full_name,l.guardian_name,l.archived_at
    FROM leads l WHERE l.id=$1 AND l.org_id=$2 AND ${scope.clause}`, [id, actor.orgId, ...scope.params]);
  if (!lead) throw new HttpError(404, 'Lead not found');
  if (lead.archived_at) throw new HttpError(409, 'Lead is archived', { code: 'ARCHIVED_LEAD' });

  // Never serialize this internal object as an API response/provider prompt.
  // Only `lead` is public; names are request-local inputs for minimization.
  return {
    actor,
    lead: { id: lead.id, displayName: lead.full_name },
    personalization: { learnerName: lead.full_name, guardianName: lead.guardian_name ?? null, senderName: user.full_name },
  };
}

export async function getEmailLeadContext(identity, leadId) {
  return tx((client) => loadEmailLeadContext(client, identity, leadId), { readOnly: true });
}
