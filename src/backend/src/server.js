import { pathToFileURL } from 'node:url';
import app from './app.js';
import { env } from './config/env.js';
import { pool } from './db/pool.js';
import { startNotificationOutboxWorker } from './modules/crm/notification-outbox.service.js';
import { startAIQuotaMaintenance } from './modules/ai/ai-quota.service.js';
import { log } from './utils/logger.js';

export async function startServer({ application = app, dbPool = pool, port = env.port,
  shutdownTimeoutMs = env.shutdownTimeoutMs, notificationWorkerEnabled = dbPool === pool } = {}) {
  const server = application.listen(port);
  try {
    await new Promise((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });
  } catch (error) { await dbPool.end(); throw error; }
  const stopNotificationWorker = notificationWorkerEnabled ? startNotificationOutboxWorker() : () => {};
  const stopAIQuotaWorker = notificationWorkerEnabled ? startAIQuotaMaintenance() : async () => {};
  let stopping;
  const shutdown = () => stopping ??= (async () => {
    stopNotificationWorker();
    let timer;
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => {
        server.closeAllConnections();
        reject(new Error('Shutdown deadline exceeded'));
      }, shutdownTimeoutMs);
    });
    try {
      await Promise.race([(async () => {
        await stopAIQuotaWorker();
        await new Promise((resolve, reject) => {
          server.close((error) => error ? reject(error) : resolve());
          server.closeIdleConnections();
        });
        await dbPool.end();
      })(), deadline]);
      log('server_stopped');
    } finally { clearTimeout(timer); }
  })();
  return { server, shutdown };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let runtime;
  try { runtime = await startServer(); }
  catch { log('startup_failed'); process.exitCode = 1; }
  if (runtime) {
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
      runtime.shutdown().catch(() => { log('shutdown_failed'); process.exit(1); });
    });
    // Publish readiness only after signal handlers are attached.
    log('server_started', { port: runtime.server.address().port });
  }
}
