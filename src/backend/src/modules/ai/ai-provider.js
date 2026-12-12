import Anthropic from '@anthropic-ai/sdk';
import { HttpError } from '../../utils/errors.js';
import { aiModeSchema } from './email-draft.schema.js';

const SDK_TIMEOUT_MS = 19000;
const unavailable = () => new HttpError(503, 'AI service is unavailable', { code: 'AI_UNAVAILABLE' });

// A fixed synthetic fixture, not generated/personalized customer communication.
// A new object is returned every time so caller edits cannot corrupt later fixtures.
const mockMessage = () => ({
  id: 'synthetic-mock-message', type: 'message', role: 'assistant', model: 'synthetic-mock',
  content: [{ type: 'text', text: JSON.stringify({ subject: '[Mock] Synthetic email example',
    body: 'Dear Guardian,\n\nThis is synthetic development content. Review and edit it before copying.\n\nAdmissions Team' }) }],
  stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 0, output_tokens: 0 },
});

// This internal seam returns { mode, message }; T004 adds complete response parsing
// and the outer deadline, and T009 wires it into authorized stateless API requests.
// No environment, DB or client initialization occurs merely by importing this file.
export function createAIProvider(config = {}, { createClient = (options) => new Anthropic(options) } = {}) {
  const parsedMode = aiModeSchema.safeParse(config.aiMode === undefined ? 'disabled' : config.aiMode);
  const mode = parsedMode.success ? parsedMode.data : 'disabled';
  const nodeEnv = config.nodeEnv;
  const key = typeof config.anthropicKey === 'string' ? config.anthropicKey.trim() : '';
  const model = typeof config.aiModel === 'string' ? config.aiModel.trim() : '';
  const configuredDebug = Boolean(config.aiDebugEnabled);
  let client;

  const isAvailable = () => {
    if (!parsedMode.success || mode === 'disabled') return false;
    if (mode === 'mock') return ['development', 'test'].includes(nodeEnv);
    // Recheck the global flag before each dispatch because the SDK reads it at runtime.
    return ['development', 'test', 'production'].includes(nodeEnv) && Boolean(key && model)
      && !configuredDebug && process.env.DEBUG !== 'true';
  };
  const assertAvailable = () => { if (!isAvailable()) throw unavailable(); };

  return Object.freeze({
    mode,
    // Configuration eligibility only; this does not probe the provider's network health.
    get available() { return isAvailable(); },
    assertAvailable,
    async createMessage(params, options = {}) {
      assertAvailable();
      if (mode === 'mock') return { mode, message: mockMessage() };

      try {
        client ||= createClient({ apiKey: key, authToken: null, maxRetries: 0, timeout: SDK_TIMEOUT_MS });
        const timeout = Number.isFinite(options.timeout) && options.timeout > 0
          ? Math.min(options.timeout, SDK_TIMEOUT_MS) : SDK_TIMEOUT_MS;
        const message = await client.messages.create({ max_tokens: 2500, ...params, model, stream: false },
          { ...options, maxRetries: 0, timeout });
        return { mode, message };
      } catch {
        // Never expose SDK exceptions, which may include credentials or request/response data.
        // T004 distinguishes deadline/unusable-output outcomes within this safe boundary.
        throw unavailable();
      }
    },
  });
}
