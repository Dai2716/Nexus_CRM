import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { authenticate, authorize } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/error.js';
import authRoutes from './modules/auth/auth.routes.js';
import { usersRouter, teamsRouter } from './modules/users/users.routes.js';
import * as crm from './modules/crm/crm.routes.js';
import aiRoutes from './modules/ai/ai.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);

// Từ đây trở xuống bắt buộc đăng nhập
const api = express.Router();
api.use(authenticate);
api.use('/users', usersRouter);
api.use('/teams', teamsRouter);
api.use('/courses', crm.coursesRouter);
api.use('/guardians', crm.guardiansRouter);
api.use('/students', crm.studentsRouter);
api.use('/leads', crm.leadsRouter);
api.use('/pipeline-stages', crm.stagesRouter);
api.use('/enrollments', crm.enrollmentsRouter);
api.use('/activities', crm.activitiesRouter);
api.use('/tasks', crm.tasksRouter);
api.use('/ai', aiRoutes);
api.use('/dashboard', dashboardRoutes);
api.use('/audit-logs', authorize('admin'), auditRoutes);
app.use('/api', api);

app.use(notFound);
app.use(errorHandler);
export default app;
