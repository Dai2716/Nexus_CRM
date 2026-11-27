import { ZodError } from 'zod';
import { HttpError } from '../utils/errors.js';
import { log } from '../utils/logger.js';
import { env } from '../config/env.js';

export const notFound = (_req, _res, next) => next(new HttpError(404, 'Route not found'));

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = err instanceof HttpError ? err.status : 500;
  let details;
  const isAppointmentTimeConflict = err instanceof HttpError && err.details?.code === 'APPOINTMENT_TIME_CONFLICT';
  const domainCode = err instanceof HttpError && typeof err.details?.code === 'string'
    && /^[A-Z][A-Z0-9_]{1,63}$/.test(err.details.code) ? err.details.code : undefined;
  if (isAppointmentTimeConflict) {
    const conflict = err.details.conflictingAppointment;
    if (conflict && typeof conflict.staff_name === 'string') {
      details = {
        conflictingAppointment: {
          start_at: conflict.start_at,
          end_at: conflict.end_at,
          staff_name: conflict.staff_name,
        },
      };
    }
  }
  const databaseConnectionError = ['ECONNREFUSED', 'ETIMEDOUT', 'EHOSTUNREACH', 'ENOTFOUND'].includes(err.code);
  if (databaseConnectionError) status = 503;
  if (err instanceof ZodError) {
    status = 400;
    // Zod messages can include submitted enum values; expose field names with a fixed message instead.
    details = { fieldErrors: Object.fromEntries(err.issues.map((issue) => [
      issue.path.map((part) => typeof part === 'number' ? 'item' : part).join('.'), ['Invalid value'],
    ])) };
  } else if (err.type === 'entity.too.large') status = 413;
  else if (err.type === 'entity.parse.failed') status = 400;
  else if (err.code === '23505') status = 409;
  else if (err.code === '23503' || err.code === '22P02') status = 400;
  const codes = { 400: 'VALIDATION_ERROR', 401: 'UNAUTHENTICATED', 403: 'FORBIDDEN',
    404: 'NOT_FOUND', 409: 'CONFLICT', 413: 'PAYLOAD_TOO_LARGE', 429: 'RATE_LIMITED',
    500: 'INTERNAL_ERROR', 503: 'UNAVAILABLE', 504: 'PROVIDER_TIMEOUT' };
  if (!codes[status]) status = 500;
  const messages = { 400: 'Invalid request data', 401: 'Sign-in required or session is invalid',
    403: 'You do not have permission to perform this action', 404: 'Not found', 409: 'Data or state conflict',
    413: 'Request payload is too large', 429: 'Too many requests', 500: 'An unexpected error occurred',
    503: 'Service unavailable', 504: 'The request timed out' };
  const message = databaseConnectionError
    ? 'Unable to connect to PostgreSQL. Start the database service and check that port 5432 is available.'
    : err.code === 'AUTH_ORIGIN_MISMATCH'
      ? `The request origin does not match the configured client origin. Open the app at ${env.clientOrigin}.`
    : messages[status];
  if (status >= 500) log('request_failed', {
    requestId: req.requestId, route: req.path, status,
    errorCode: typeof err.code === 'string' && /^[A-Z0-9_]{1,32}$/.test(err.code) ? err.code : undefined,
  });
  res.status(status).json({
    code: domainCode ?? codes[status],
    message: isAppointmentTimeConflict ? err.message : message,
    ...(details ? { details } : {}), requestId: req.requestId });
}
