import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler as ah, HttpError } from '../../utils/errors.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { cookieOptions, cookieOrigin, limitLogin } from './auth.security.js';
import * as svc from './auth.service.js';

const r = Router();
const password = (minimum) => z.string().min(minimum).refine((value) => Buffer.byteLength(value, 'utf8') <= 72);
const managerRegistrationBody = z.object({
  fullName: z.string().trim().min(1).max(200),
  email: z.string().trim().toLowerCase().email().max(254),
  password: password(12),
  role: z.literal('manager'),
}).strict();
const counselorRegistrationBody = z.object({
  fullName: z.string().trim().min(1).max(200),
  email: z.string().trim().toLowerCase().email().max(254),
  password: password(12),
  role: z.literal('counselor'),
  teamId: z.string().uuid(),
}).strict();
const registrationBody = z.discriminatedUnion('role', [managerRegistrationBody, counselorRegistrationBody]);
const reapplicationBody = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: password(1),
  teamId: z.string().uuid(),
}).strict();
const withdrawalBody = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: password(1),
  requestId: z.string().uuid(),
}).strict();
const send = (res, { refreshToken, refreshExpiresAt, ...rest }) => {
  res.cookie('refreshToken', refreshToken, { ...cookieOptions(), expires: refreshExpiresAt });
  res.json(rest);
};
const clear = (res) => res.clearCookie('refreshToken', cookieOptions());
r.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

r.post('/login', cookieOrigin, ah(async (req, res) => {
  const { email, password: submitted } = z.object({
    email: z.string().trim().toLowerCase().email().max(254), password: password(1),
  }).strict().parse(req.body);
  await limitLogin(req, res);
  send(res, await svc.login(email, submitted));
}));

r.post('/register', cookieOrigin, ah(async (req, res) => {
  const body = registrationBody.parse(req.body);
  await limitLogin(req, res);
  if (body.role === 'manager') return res.status(201).json(await svc.registerManager(body));
  return res.status(202).json(await svc.registerCounselor(body));
}));

r.get('/registration/teams', ah(async (_req, res) => {
  res.json(await svc.listRegistrationTeams());
}));

r.post('/registration/counselor-requests/reapply', cookieOrigin, ah(async (req, res) => {
  const body = reapplicationBody.parse(req.body);
  await limitLogin(req, res);
  res.status(202).json(await svc.reapplyCounselor(body));
}));

r.post('/registration/counselor-requests/status', cookieOrigin, ah(async (req, res) => {
  const body = z.object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: password(1),
  }).strict().parse(req.body);
  await limitLogin(req, res);
  try {
    res.json(await svc.getCounselorRequestStatus(body));
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) {
      return res.status(401).json({
        code: 'UNAUTHENTICATED',
        message: 'Sign-in required or session is invalid',
      });
    }
    throw error;
  }
}));

r.post('/registration/counselor-requests/withdraw', cookieOrigin, ah(async (req, res) => {
  const body = withdrawalBody.parse(req.body);
  await limitLogin(req, res);
  await svc.withdrawCounselorRequest(body);
  res.status(204).end();
}));

r.get('/team-membership-requests', authenticate, authorize('manager'), ah(async (req, res) => {
  res.json(await svc.listTeamMembershipRequests(req.user));
}));

r.post('/team-membership-requests/:requestId/decision', cookieOrigin, authenticate, authorize('manager'), ah(async (req, res) => {
  const { decision } = z.object({ decision: z.enum(['approve', 'reject']) }).strict().parse(req.body);
  const result = await svc.decideTeamMembershipRequest(req.user, req.params.requestId, decision);
  res.status(200).json(result);
}));

r.post('/refresh', cookieOrigin, ah(async (req, res) => send(res, await svc.refresh(req.cookies.refreshToken))));
r.post('/logout', cookieOrigin, ah(async (req, res) => {
  await svc.logout(req.cookies.refreshToken);
  clear(res).status(204).end();
}));
r.post('/change-password', authenticate, ah(async (req, res) => {
  const body = z.object({ oldPassword: password(1), newPassword: password(12) }).strict().parse(req.body);
  await svc.changePassword(req.user, body.oldPassword, body.newPassword);
  clear(res).status(204).end();
}));
r.get('/me', authenticate, (req, res) => res.json(svc.publicUser(req.identity)));

export default r;
