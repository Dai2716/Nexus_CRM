import { AI_MODES } from '../modules/ai/email-draft.schema.js';

// Live-mode providers. Gemini (Google AI Studio key) has a free tier; Anthropic is paid.
export const AI_PROVIDERS = Object.freeze(['anthropic', 'gemini']);
const GEMINI_THINKING_LEVELS = Object.freeze(['off', 'minimal', 'low', 'medium', 'high']);
const DEFAULT_MODELS = Object.freeze({ anthropic: 'claude-sonnet-4-6', gemini: 'gemini-3.5-flash-lite' });

export function readEnv(values) {
  const invalid = new Set();
  const boolean = (name, fallback) => {
    const raw = values[name];
    if (raw == null) return fallback;
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    invalid.add(name);
    return fallback;
  };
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
  const aiProvider = values.AI_PROVIDER === undefined || values.AI_PROVIDER === '' ? 'anthropic' : values.AI_PROVIDER;
  if (!AI_PROVIDERS.includes(aiProvider)) invalid.add('AI_PROVIDER');
  const geminiThinkingLevel = values.GEMINI_THINKING_LEVEL === undefined || values.GEMINI_THINKING_LEVEL === ''
    ? 'minimal' : values.GEMINI_THINKING_LEVEL;
  if (!GEMINI_THINKING_LEVELS.includes(geminiThinkingLevel)) invalid.add('GEMINI_THINKING_LEVEL');
  const secret = (name) => (typeof values[name] === 'string' ? values[name].trim() || undefined : undefined);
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
    aiProvider,
    anthropicKey: secret('ANTHROPIC_API_KEY'),
    geminiKey: secret('GEMINI_API_KEY'),
    geminiThinkingLevel: geminiThinkingLevel === 'off' ? undefined : geminiThinkingLevel,
    aiModel: values.AI_MODEL || DEFAULT_MODELS[aiProvider] || DEFAULT_MODELS.anthropic,
    teamDisbandmentEnabled: boolean('TEAM_DISBANDMENT_ENABLED', false),
    poolMax: integer('DB_POOL_MAX', 10, 1, 100),
    dbTimeoutMs: integer('DB_TIMEOUT_MS', 2000, 100, 30000),
    shutdownTimeoutMs: integer('SHUTDOWN_TIMEOUT_MS', 5000, 100, 30000),
  };
  if (invalid.size) throw new Error(`Invalid configuration: ${[...invalid].sort().join(', ')}`);
  return Object.freeze(config);
}
