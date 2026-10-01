import { Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { query } from '../../db/pool.js';
import { asyncHandler as ah } from '../../utils/errors.js';
import { authenticate } from '../../middleware/auth.js';
import * as svc from './auth.service.js';

const r = Router();
const cookieOpts = { httpOnly: true, sameSite: 'lax', path: '/api/auth', maxAge: env.refreshTtlDays * 864e5 };
const send = (res, { refreshToken, ...rest }, status = 200) => {
  res.cookie('refreshToken', refreshToken, cookieOpts);
  res.status(status).json(rest);
};

r.post('/register', ah(async (req, res) => {
  const body = z.object({ orgName: z.string().min(2), fullName: z.string().min(2), email: z.string().email(), password: z.string().min(6) }).parse(req.body);
  send(res, await svc.registerOrg(body), 201);
}));

r.post('/login', ah(async (req, res) => {
  const { email, password } = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
  send(res, await svc.login(email, password));
}));

r.post('/refresh', ah(async (req, res) => send(res, await svc.refresh(req.cookies.refreshToken))));

r.post('/logout', ah(async (req, res) => {
  await svc.logout(req.cookies.refreshToken);
  res.clearCookie('refreshToken', { path: '/api/auth' }).status(204).end();
}));

r.get('/me', authenticate, ah(async (req, res) => {
  const { rows: [u] } = await query(`SELECT * FROM users WHERE id = $1`, [req.user.id]);
  res.json(svc.publicUser(u));
}));

export default r;
