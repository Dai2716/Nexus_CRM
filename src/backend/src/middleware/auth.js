import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from '../utils/errors.js';

export function authenticate(req, _res, next) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return next(new HttpError(401, 'Chưa đăng nhập'));
  try {
    const p = jwt.verify(h.slice(7), env.jwtSecret);
    req.user = { id: p.sub, orgId: p.orgId, role: p.role, teamId: p.teamId };
    next();
  } catch {
    next(new HttpError(401, 'Token không hợp lệ hoặc đã hết hạn'));
  }
}

// RBAC: authorize('admin','manager')
export const authorize = (...roles) => (req, _res, next) =>
  roles.includes(req.user.role) ? next() : next(new HttpError(403, 'Không đủ quyền truy cập'));
