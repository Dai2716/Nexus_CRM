import { withAITransaction } from './ai-transaction.js';
import { withAIDeadline } from './ai-provider.js';
import { loadEmailLeadContext } from './email-context.service.js';
import { HttpError } from '../../utils/errors.js';
import { log } from '../../utils/logger.js';

export const AI_QUOTA_LIMIT = 10;

// Advisory read only. Admission/locking for generation is a separate operation;
// a context request must neither reserve allowance nor prune historical rows.
// Called with the refreshed, authorized actor inside the context transaction.
export async function readAIQuota(client, actor) {
  const { rows: [row] } = await client.query(`WITH instant AS (SELECT statement_timestamp() AS at)
    SELECT count(*)::int AS used,min(accepted_at)+interval '60 minutes' AS resets_at
    FROM ai_generation_attempts,instant
    WHERE org_id=$1 AND user_id=$2 AND accepted_at>instant.at-interval '60 minutes'`,
  [actor.orgId, actor.id]);
  return {
    limit: AI_QUOTA_LIMIT,
    remaining: Math.max(0, AI_QUOTA_LIMIT - row.used),
    resetsAt: row.resets_at === null ? null : new Date(row.resets_at).toISOString(),
  };
}

export async function reserveAIQuota(identity, leadId, scope) {
  return withAITransaction(scope, async (client) => {
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',
      [`nexus:f09:quota:${identity.orgId}:${identity.id}`]);
    const { actor } = await loadEmailLeadContext(client, identity, leadId);
    await client.query(`DELETE FROM ai_generation_attempts WHERE org_id=$1 AND user_id=$2
      AND accepted_at<=clock_timestamp()-interval '60 minutes'`, [actor.orgId, actor.id]);
    const before = await readAIQuota(client, actor);
    if (!before.remaining) {
      const { rows: [clock] } = await client.query('SELECT clock_timestamp() AS at');
      throw new HttpError(429, 'AI generation allowance exhausted', { code: 'AI_QUOTA_EXCEEDED', ...before,
        retryAfterSeconds: Math.max(0, Math.ceil((Date.parse(before.resetsAt) - clock.at.getTime()) / 1000)) });
    }
    const { rows: [reservation] } = await client.query(`INSERT INTO ai_generation_attempts(org_id,user_id)
      VALUES ($1,$2) RETURNING id`, [actor.orgId, actor.id]);
    return { id: reservation.id, actor, quota: await readAIQuota(client, actor) };
  });
}

export async function releaseUndispatchedQuota(reservation) {
  try {
    await withAIDeadline((scope) => withAITransaction(scope, (client) => client.query(
      'DELETE FROM ai_generation_attempts WHERE id=$1 AND org_id=$2 AND user_id=$3',
      [reservation.id, reservation.actor.orgId, reservation.actor.id])), { timeout: 1000 });
  } catch { log('ai_quota_cleanup_failed'); }
}

export async function pruneExpiredAIQuota() {
  return withAIDeadline((scope) => withAITransaction(scope, (client) => client.query(`WITH expired AS (
    SELECT id FROM ai_generation_attempts WHERE accepted_at<=clock_timestamp()-interval '60 minutes'
    ORDER BY accepted_at LIMIT 500 FOR UPDATE SKIP LOCKED)
    DELETE FROM ai_generation_attempts a USING expired WHERE a.id=expired.id`)), { timeout: 1000 });
}

export function startAIQuotaMaintenance(intervalMs = 60000) {
  let running; let stopped = false;
  const timer = setInterval(() => {
    if (stopped || running) return;
    running = pruneExpiredAIQuota().catch(() => log('ai_quota_maintenance_failed')).finally(() => { running = null; });
  }, intervalMs);
  timer.unref?.();
  return async () => { stopped = true; clearInterval(timer); await running; };
}
