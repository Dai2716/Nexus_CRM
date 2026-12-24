import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { authenticate, authorize } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/error.js';
import authRoutes from './modules/auth/auth.routes.js';
import { usersRouter, teamsRouter } from './modules/users/users.routes.js';
import * as crm from './modules/crm/crm.routes.js';
import { createAIRouter } from './modules/ai/ai.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';
import { requestContext } from './middleware/request.js';
import { checkReady } from './db/pool.js';
import { HttpError } from './utils/errors.js';

export function createApp({ readiness = checkReady, aiProvider, aiTimeoutMs } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(requestContext);
  app.use(helmet());
  app.use(cors({ origin: env.clientOrigin, credentials: true }));
  // Include authentication and JSON-parser errors in the F09 no-store policy.
  app.use('/api/ai', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  const live = (_req, res) => res.json({ ok: true });
  app.get('/api/health', live);
  app.get('/api/health/live', live);
  app.get('/api/health/ready', async (_req, res, next) => {
    let timer;
    try {
      await Promise.race([readiness(), new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('readiness timeout')), env.dbTimeoutMs);
      })]);
      res.json({ ok: true });
    } catch { next(new HttpError(503, 'Unavailable')); }
    finally { clearTimeout(timer); }
  });
  app.use('/api/auth', authRoutes);

  // Từ đây trở xuống bắt buộc đăng nhập
  const api = express.Router();
  api.use(authenticate);
  api.use('/users', usersRouter);
  api.use('/teams', teamsRouter);
  api.use('/courses', crm.coursesRouter);
  api.use('/class-intakes', crm.classIntakesRouter);
  api.use('/registrations', crm.registrationsRouter);
  api.use('/appointments', crm.appointmentsRouter);
  api.use('/guardians', crm.guardiansRouter);
  api.use('/students', crm.studentsRouter);
  api.use('/leads', crm.leadsRouter);
  api.use('/pipeline-stages', crm.stagesRouter);
  api.use('/enrollments', crm.enrollmentsRouter);
  api.use('/activities', crm.activitiesRouter);
  api.use('/tasks', crm.tasksRouter);
  api.use('/team-handover-requests', crm.teamHandoverRequestsRouter);
  api.use('/ai', createAIRouter({ provider: aiProvider, timeout: aiTimeoutMs }));
  api.use('/dashboard', dashboardRoutes);
  api.use('/audit-logs', authorize('admin'), auditRoutes);
  app.use('/api', api);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp();
