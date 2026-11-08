import { ZodError } from 'zod';
import { HttpError } from '../utils/errors.js';
import { log } from '../utils/logger.js';
import { env } from '../config/env.js';

export const notFound = (_req, _res, next) => next(new HttpError(404, 'Route không tồn tại'));

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = err instanceof HttpError ? err.status : 500;
  let details;
  const databaseConnectionError = ['ECONNREFUSED', 'ETIMEDOUT', 'EHOSTUNREACH', 'ENOTFOUND'].includes(err.code);
  if (databaseConnectionError) status = 503;
  if (err instanceof ZodError) {
    status = 400;
    // Zod messages can include submitted enum values; expose field names with a fixed message instead.
    details = { fieldErrors: Object.fromEntries(err.issues.map((issue) => [
      issue.path.map((part) => typeof part === 'number' ? 'item' : part).join('.'), ['Dữ liệu không hợp lệ'],
    ])) };
  } else if (err.type === 'entity.too.large') status = 413;
  else if (err.type === 'entity.parse.failed') status = 400;
  else if (err.code === '23505') status = 409;
  else if (err.code === '23503' || err.code === '22P02') status = 400;
  const codes = { 400: 'VALIDATION_ERROR', 401: 'UNAUTHENTICATED', 403: 'FORBIDDEN',
    404: 'NOT_FOUND', 409: 'CONFLICT', 413: 'PAYLOAD_TOO_LARGE', 429: 'RATE_LIMITED',
    500: 'INTERNAL_ERROR', 503: 'UNAVAILABLE', 504: 'PROVIDER_TIMEOUT' };
  if (!codes[status]) status = 500;
  const messages = { 400: 'Dữ liệu không hợp lệ', 401: 'Chưa đăng nhập hoặc phiên không hợp lệ',
    403: 'Không đủ quyền truy cập', 404: 'Không tìm thấy', 409: 'Dữ liệu hoặc trạng thái xung đột',
    413: 'Dữ liệu vượt giới hạn', 429: 'Quá nhiều yêu cầu', 500: 'Lỗi hệ thống',
    503: 'Dịch vụ chưa khả dụng', 504: 'Dịch vụ xử lý quá thời hạn' };
  const message = databaseConnectionError
    ? 'Không kết nối được PostgreSQL. Hãy chạy quick-launch.bat và kiểm tra Docker Desktop/WSL2 cùng cổng 5432.'
    : err.code === 'AUTH_ORIGIN_MISMATCH'
      ? `Địa chỉ truy cập không khớp cấu hình. Hãy mở ứng dụng tại ${env.clientOrigin}.`
    : messages[status];
  if (status >= 500) log('request_failed', {
    requestId: req.requestId, route: req.path, status,
    errorCode: typeof err.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(err.code) ? err.code : undefined,
  });
  res.status(status).json({ code: codes[status], message,
    ...(details ? { details } : {}), requestId: req.requestId });
}
