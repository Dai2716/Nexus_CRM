import { AI_MODES } from '../modules/ai/email-draft.schema.js';

export function readEnv(values) {
  const invalid = new Set();
  const integer = (name, fallback, min, max) => {
    const raw = values[name] ?? String(fallback);
    const number = /^\d+$/.test(raw) ? Number(raw) : NaN;
    if (!Number.isSafeInteger(number) || number < min || number > max) invalid.add(name);
    return number;
  };
  const nodeEnv = values.NODE_ENV || 'development';
  if (!['development', 'test', 'production'].includes(nodeEnv)) invalid.add('NODE_ENV');
  const aiMode = values.AI_MODE === undefined ? 'disabled' : values.AI_MODE;
  if (!AI_MODES.includes(aiMode) || (nodeEnv === 'production' && aiMode === 'mock')) invalid.add('AI_MODE');
  let database;
  try {
    database = new URL(values.DATABASE_URL);
    if (!['postgres:', 'postgresql:'].includes(database.protocol) || !database.hostname ||
        !database.pathname || database.pathname === '/') invalid.add('DATABASE_URL');
  } catch { invalid.add('DATABASE_URL'); }
  const jwtSecret = values.JWT_SECRET;
  if (!jwtSecret || jwtSecret.length < 32 || ['dev-secret', 'change-me'].includes(jwtSecret)) invalid.add('JWT_SECRET');
  const clientOrigin = values.CLIENT_ORIGIN || 'http://localhost:5173';
  try {
    const origin = new URL(clientOrigin);
    if (!['http:', 'https:'].includes(origin.protocol) || origin.origin !== clientOrigin) invalid.add('CLIENT_ORIGIN');
  } catch { invalid.add('CLIENT_ORIGIN'); }
  const config = {
    nodeEnv, port: integer('PORT', 4000, 1, 65535), databaseUrl: values.DATABASE_URL,
    jwtSecret, clientOrigin, accessTtl: '15m', refreshTtlDays: 7,
    aiMode, aiDebugEnabled: values.DEBUG === 'true',
    anthropicKey: typeof values.ANTHROPIC_API_KEY === 'string' ? values.ANTHROPIC_API_KEY.trim() || undefined : undefined,
    aiModel: values.AI_MODEL || 'claude-sonnet-4-6',
    poolMax: integer('DB_POOL_MAX', 10, 1, 100),
    dbTimeoutMs: integer('DB_TIMEOUT_MS', 2000, 100, 30000),
    shutdownTimeoutMs: integer('SHUTDOWN_TIMEOUT_MS', 5000, 100, 30000),
  };
  if (invalid.size) throw new Error(`Invalid configuration: ${[...invalid].sort().join(', ')}`);
  return Object.freeze(config);
}
