import { ZodError } from 'zod';
import { HttpError } from '../utils/errors.js';
import { log } from '../utils/logger.js';
import { env } from '../config/env.js';

// Only these bounded, non-personal values may leave the API with a domain error.
const count = (value) => Number.isSafeInteger(value) && value >= 0;
const MISSING_INPUTS = ['course_interest', 'assessed_level', 'availability_slots'];
const AI_QUOTA_DETAILS = {
  limit: (value) => value === 10,
  remaining: (value) => count(value) && value <= 10,
  resetsAt: (value) => value === null || (typeof value === 'string' && value.length <= 40 && Number.isFinite(Date.parse(value))),
  retryAfterSeconds: (value) => count(value) && value <= 3600,
};
const SAFE_DETAILS = {
  AI_QUOTA_EXCEEDED: AI_QUOTA_DETAILS,
  AI_UNAVAILABLE: AI_QUOTA_DETAILS,
  AI_INVALID_RESPONSE: AI_QUOTA_DETAILS,
  PROVIDER_TIMEOUT: AI_QUOTA_DETAILS,
  HIDE_CONFIRMATION_REQUIRED: { affected_intakes: count },
  CAPACITY_BELOW_OCCUPANCY: { occupancy: count, capacity: count },
  CLASS_INTAKE_FULL: { capacity: count, occupancy: count },
  INSUFFICIENT_LEARNING_PROFILE: { missing: (value) => Array.isArray(value) && value.length > 0
    && value.every((item) => MISSING_INPUTS.includes(item)) },
};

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
  const safeDetails = domainCode && Object.hasOwn(SAFE_DETAILS, domainCode) ? SAFE_DETAILS[domainCode] : undefined;
  if (safeDetails) {
    const entries = Object.entries(safeDetails).filter(([key, valid]) => valid(err.details[key]));
    if (entries.length) details = Object.fromEntries(entries.map(([key]) => [key, err.details[key]]));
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
    404: 'NOT_FOUND', 409: 'CONFLICT', 413: 'PAYLOAD_TOO_LARGE', 422: 'UNPROCESSABLE', 429: 'RATE_LIMITED',
    405: 'METHOD_NOT_ALLOWED', 500: 'INTERNAL_ERROR', 503: 'UNAVAILABLE', 504: 'PROVIDER_TIMEOUT' };
  if (!codes[status]) status = 500;
  const messages = { 400: 'Invalid request data', 401: 'Sign-in required or session is invalid',
    403: 'You do not have permission to perform this action', 404: 'Not found', 409: 'Data or state conflict',
    405: 'Method not allowed', 413: 'Request payload is too large', 422: 'The request cannot be processed with the current data', 429: 'Too many requests', 500: 'An unexpected error occurred',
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
  if (domainCode === 'AI_QUOTA_EXCEEDED' && count(details?.retryAfterSeconds)) {
    res.set('Retry-After', String(details.retryAfterSeconds));
  }
  res.status(status).json({
    code: domainCode ?? codes[status],
    message: isAppointmentTimeConflict ? err.message : message,
    ...(details ? { details } : {}), requestId: req.requestId });
}
