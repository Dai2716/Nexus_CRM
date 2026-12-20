import Anthropic from '@anthropic-ai/sdk';
import { HttpError } from '../../utils/errors.js';
import { aiModeSchema } from './email-draft.schema.js';
import { parseEmailDraftMessage } from './email-content.js';
import { createGeminiClient, GeminiTimeoutError } from './gemini-client.js';

const SDK_TIMEOUT_MS = 19000;
const unavailable = () => new HttpError(503, 'AI service is unavailable', { code: 'AI_UNAVAILABLE' });
const timedOut = () => new HttpError(504, 'AI generation timed out', { code: 'PROVIDER_TIMEOUT' });

// The API orchestration can wrap context reads, quota admission and generation in
// the same absolute, monotonic deadline. Downstream calls must retain deadlineAt.
export async function withAIDeadline(work, { timeout = SDK_TIMEOUT_MS, deadlineAt, signal } = {}) {
  if (!Number.isFinite(timeout) || timeout < 0 || (deadlineAt !== undefined && !Number.isFinite(deadlineAt))
    || (signal != null && !(signal instanceof AbortSignal))) throw unavailable();
  const expiresAt = Math.min(performance.now() + Math.min(timeout, SDK_TIMEOUT_MS), deadlineAt ?? Infinity);
  const controller = new AbortController();
  let failure;
  let rejectInterrupt;
  const interrupt = new Promise((_, reject) => { rejectInterrupt = reject; });
  // Pre-aborted/expired requests can reject before the race is attached.
  interrupt.catch(() => {});
  const fail = (error) => {
    if (failure) return;
    failure = error;
    controller.abort(error);
    rejectInterrupt(error);
  };
  const onAbort = () => {
    const reason = signal?.reason;
    const deadlineAbort = (reason instanceof DOMException && reason.name === 'TimeoutError')
      || (reason instanceof HttpError && reason.details?.code === 'PROVIDER_TIMEOUT');
    fail(deadlineAbort || performance.now() >= expiresAt ? timedOut() : unavailable());
  };
  const scope = Object.freeze({
    signal: controller.signal,
    deadlineAt: expiresAt,
    remainingMs: () => Math.max(0, Math.ceil(expiresAt - performance.now())),
    assertActive() {
      if (!failure && signal?.aborted) onAbort();
      if (!failure && performance.now() >= expiresAt) fail(timedOut());
      if (failure) throw failure;
    },
  });
  signal?.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => fail(timedOut()), Math.max(0, expiresAt - performance.now()));
  try {
    scope.assertActive();
    return await Promise.race([interrupt, Promise.resolve().then(async () => {
      scope.assertActive();
      const result = await work(scope);
      scope.assertActive();
      return result;
    })]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

// A fixed synthetic fixture, not generated/personalized customer communication.
// A new object is returned every time so caller edits cannot corrupt later fixtures.
const mockMessage = () => ({
  id: 'synthetic-mock-message', type: 'message', role: 'assistant', model: 'synthetic-mock',
  content: [{ type: 'text', text: JSON.stringify({ subject: '[Mock] Synthetic email example',
    body: 'Dear [[RECIPIENT_NAME]],\n\n[Mock] This is synthetic development content for [[COURSE_NAME]].\n[[APPOINTMENT_DETAILS]]\nReview and edit it before copying.\n\n[[SENDER_NAME]]' }) }],
  stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 0, output_tokens: 0 },
});

// Raw Message access is internal. generateDraft exposes validated subject/body/mode
// for the authorized API service, without retaining provider response metadata.
// No environment, DB or client initialization occurs merely by importing this file.
const defaultClient = (providerName, thinkingLevel) => (options) => (providerName === 'gemini'
  ? createGeminiClient({ apiKey: options.apiKey, thinkingLevel })
  : new Anthropic(options));

export function createAIProvider(config = {}, { createClient } = {}) {
  const parsedMode = aiModeSchema.safeParse(config.aiMode === undefined ? 'disabled' : config.aiMode);
  const mode = parsedMode.success ? parsedMode.data : 'disabled';
  const nodeEnv = config.nodeEnv;
  // Unknown provider names are not silently mapped to another vendor.
  const providerName = config.aiProvider === undefined ? 'anthropic' : config.aiProvider;
  const knownProvider = ['anthropic', 'gemini'].includes(providerName);
  const rawKey = providerName === 'gemini' ? config.geminiKey : config.anthropicKey;
  const key = knownProvider && typeof rawKey === 'string' ? rawKey.trim() : '';
  createClient ||= defaultClient(providerName, config.geminiThinkingLevel);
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

  const execute = async (params, options, validate) => {
    assertAvailable();
    return withAIDeadline(async (scope) => {
      let message;
      if (mode === 'mock') { scope.assertActive(); options.onDispatch?.(); message = mockMessage(); }
      else {
        try {
          client ||= createClient({ apiKey: key, authToken: null, maxRetries: 0, timeout: SDK_TIMEOUT_MS });
          const tokens = Number.isInteger(params?.max_tokens) && params.max_tokens > 0
            ? Math.min(params.max_tokens, 2500) : 2500;
          const request = { model, max_tokens: tokens, stream: false, messages: params?.messages,
            ...(params?.system !== undefined ? { system: params.system } : {}) };
          scope.assertActive();
          assertAvailable();
          options.onDispatch?.();
          message = await client.messages.create(request,
            { maxRetries: 0, timeout: Math.max(1, scope.remainingMs()), signal: scope.signal });
        } catch (error) {
          scope.assertActive();
          if (error instanceof Anthropic.APIConnectionTimeoutError || error instanceof GeminiTimeoutError) throw timedOut();
          throw unavailable();
        }
      }
      scope.assertActive();
      return validate ? { ...parseEmailDraftMessage(message), mode } : { mode, message };
    }, options);
  };

  return Object.freeze({
    mode,
    // Configuration eligibility only; this does not probe the provider's network health.
    get available() { return isAvailable(); },
    assertAvailable,
    createMessage: (params, options = {}) => execute(params, options, false),
    generateDraft: (params, options = {}) => execute(params, options, true),
  });
}
