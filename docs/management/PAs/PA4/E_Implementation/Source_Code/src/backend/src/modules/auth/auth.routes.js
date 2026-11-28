import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler as ah } from '../../utils/errors.js';
import { authenticate } from '../../middleware/auth.js';
import { cookieOptions, cookieOrigin, limitLogin } from './auth.security.js';
import * as svc from './auth.service.js';

const r = Router();
const password = (minimum) => z.string().min(minimum).refine((value) => Buffer.byteLength(value, 'utf8') <= 72);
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
