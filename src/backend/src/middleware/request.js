import { randomUUID } from 'node:crypto';
import { log } from '../utils/logger.js';

export function requestContext(req, res, next) {
  req.requestId = randomUUID();
  res.setHeader('X-Request-ID', req.requestId);
  const started = performance.now();
  res.on('finish', () => log('http_request', {
    requestId: req.requestId,
    method: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'].includes(req.method) ? req.method : 'OTHER',
    route: req.path,
    status: res.statusCode, durationMs: Math.round(performance.now() - started),
  }));
  next();
}
