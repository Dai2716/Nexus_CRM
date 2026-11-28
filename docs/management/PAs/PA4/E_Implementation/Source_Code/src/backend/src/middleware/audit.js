import { query } from '../db/pool.js';
import { log } from '../utils/logger.js';

const SENSITIVE = ['password', 'password_hash', 'refreshToken'];

// Transactional workflows call this with their checked-out client so audit failure rolls back the mutation.
export async function appendAudit(client, { orgId, actorId, action, entityType, entityId = null, changes = {}, ip = null }) {
  await client.query(
    `INSERT INTO audit_logs(org_id,user_id,action,entity_type,entity_id,changes,ip)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [orgId, actorId, action, entityType, entityId, JSON.stringify(changes), ip]);
}

// Legacy response-finish audit for routes that have not moved to transactional workflows.
export const auditable = (entityType, action) => (req, res, next) => {
  res.on('finish', () => {
    if (res.statusCode >= 400 || !req.user) return;
    const changes = res.locals.changes ?? Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => !SENSITIVE.includes(k)));
    query(
      `INSERT INTO audit_logs(org_id,user_id,action,entity_type,entity_id,changes,ip) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [req.user.orgId, req.user.id, action, entityType, res.locals.entityId ?? req.params.id ?? null, JSON.stringify(changes), req.ip],
    ).catch(() => log('audit_failed', { requestId: req.requestId }));
  });
  next();
};
