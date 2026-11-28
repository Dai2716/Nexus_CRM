import { tx } from '../../db/pool.js';
import { log } from '../../utils/logger.js';

const MAX_ATTEMPTS = 8;
const BATCH_SIZE = 50;

export async function enqueueAssignmentNotification(client, { orgId, recipientId, lead, fromOwnerId, bulkOperationId = null }) {
  const { rows: [intent] } = await client.query(`INSERT INTO notification_outbox
    (org_id,recipient_id,event_type,payload)
    VALUES ($1,$2,'lead_assigned',$3::jsonb) RETURNING id`, [orgId, recipientId, JSON.stringify({
    leadId: lead.id,
    leadName: lead.full_name,
    fromOwnerId,
    bulkOperationId,
    message: `A lead was assigned to you: ${lead.full_name}`,
  })]);
  return intent.id;
}

async function claimReadyNotifications(ids, limit = BATCH_SIZE) {
  return tx(async (client) => {
    const filterIds = ids?.length ? 'AND id=ANY($1::uuid[])' : '';
    const params = ids?.length ? [ids, limit] : [limit];
    const limitIndex = params.length;
    const { rows } = await client.query(`WITH candidates AS (
        SELECT id FROM notification_outbox
        WHERE ((status='pending' AND available_at<=clock_timestamp())
          OR (status='processing' AND locked_until<=clock_timestamp())) ${filterIds}
        ORDER BY available_at,created_at,id
        FOR UPDATE SKIP LOCKED LIMIT $${limitIndex}
      )
      UPDATE notification_outbox o
      SET status='processing',attempts=o.attempts+1,locked_until=clock_timestamp()+interval '1 minute'
      FROM candidates c WHERE o.id=c.id
      RETURNING o.id,o.org_id,o.recipient_id,o.event_type,o.payload,o.attempts`, params);
    return rows;
  });
}

async function deliverNotification(notification) {
  await tx(async (client) => {
    await client.query(`INSERT INTO notifications
      (org_id,recipient_id,source_outbox_id,event_type,payload)
      VALUES ($1,$2,$3,$4,$5::jsonb)
      ON CONFLICT (source_outbox_id) DO NOTHING`, [
      notification.org_id, notification.recipient_id, notification.id,
      notification.event_type, JSON.stringify(notification.payload),
    ]);
    await client.query(`UPDATE notification_outbox
      SET status='delivered',delivered_at=clock_timestamp(),locked_until=NULL,last_error=NULL
      WHERE id=$1`, [notification.id]);
  });
}

async function deferNotification(notification, error) {
  const delaySeconds = Math.min(3600, 5 * (2 ** Math.max(0, notification.attempts - 1)));
  const failure = String(error?.message || 'Notification delivery failed').slice(0, 500);
  await tx((client) => client.query(`UPDATE notification_outbox SET
      status=CASE WHEN attempts >= $2 THEN 'failed' ELSE 'pending' END,
      available_at=clock_timestamp()+($3::int * interval '1 second'),
      locked_until=NULL,last_error=$4
    WHERE id=$1 AND status='processing'`, [notification.id, MAX_ATTEMPTS, delaySeconds, failure]));
}

export async function processNotificationOutbox({ ids, limit = BATCH_SIZE } = {}) {
  const claimed = await claimReadyNotifications(ids, limit);
  for (const notification of claimed) {
    try { await deliverNotification(notification); }
    catch (error) { await deferNotification(notification, error); }
  }
  if (!ids?.length) return { processed: claimed.length };
  const { rows } = await tx((client) => client.query(
    `SELECT id,status,attempts,delivered_at FROM notification_outbox WHERE id=ANY($1::uuid[])`, [ids]), { readOnly: true });
  return { processed: claimed.length, data: rows };
}

export function startNotificationOutboxWorker(intervalMs = 15000) {
  const run = () => processNotificationOutbox().catch((error) => log('notification_outbox_worker_failed', {
    errorCode: typeof error.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(error.code) ? error.code : undefined,
  }));
  const timer = setInterval(run, intervalMs);
  timer.unref?.();
  return () => clearInterval(timer);
}
