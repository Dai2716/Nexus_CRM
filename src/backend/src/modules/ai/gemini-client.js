// Minimal Gemini Developer API client (REST generateContent) with the same
// `messages.create(request, { timeout, signal })` surface the provider uses for the
// Anthropic SDK. The result is normalized into the Message shape that
// parseEmailDraftMessage validates, so output checks stay provider-independent.
// Errors never carry the request, the response body or the API key.

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODEL_NAME = /^[a-z0-9][a-z0-9.-]{0,127}$/;
const MAX_RESPONSE_BYTES = 262144;

export class GeminiTimeoutError extends Error {
  constructor() { super('Gemini request timed out'); this.name = 'GeminiTimeoutError'; }
}
export class GeminiRequestError extends Error {
  constructor(status) { super('Gemini request failed'); this.name = 'GeminiRequestError'; this.status = status; }
}

const textOf = (content) => {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) throw new GeminiRequestError(0);
  return content.map((block) => {
    if (block?.type !== 'text' || typeof block.text !== 'string') throw new GeminiRequestError(0);
    return block.text;
  }).join('');
};

export function toGeminiRequest({ max_tokens: maxTokens, system, messages }, { thinkingLevel } = {}) {
  if (!Array.isArray(messages) || messages.length === 0) throw new GeminiRequestError(0);
  return {
    ...(system !== undefined ? { systemInstruction: { parts: [{ text: textOf(system) }] } } : {}),
    contents: messages.map((message) => ({
      role: message?.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: textOf(message?.content) }],
    })),
    generationConfig: {
      maxOutputTokens: maxTokens,
      responseMimeType: 'application/json',
      candidateCount: 1,
      ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
    },
  };
}

// Thought parts are dropped; any other non-text part becomes a non-text block so the
// shared parser rejects it. Only finishReason STOP counts as a completed answer.
export function fromGeminiResponse(data, model) {
  const candidate = Array.isArray(data?.candidates) ? data.candidates[0] : undefined;
  const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
  const content = parts.filter((part) => part?.thought !== true).map((part) =>
    (typeof part?.text === 'string' ? { type: 'text', text: part.text } : { type: 'unsupported' }));
  return {
    id: 'gemini-message', type: 'message', role: 'assistant', model,
    content, stop_reason: candidate?.finishReason === 'STOP' ? 'end_turn' : 'other', stop_sequence: null,
    usage: { input_tokens: 0, output_tokens: 0 },
  };
}

export function createGeminiClient({ apiKey, thinkingLevel, fetch: fetchImpl = globalThis.fetch } = {}) {
  if (typeof apiKey !== 'string' || !apiKey) throw new GeminiRequestError(0);
  return Object.freeze({
    messages: Object.freeze({
      async create(request, { timeout, signal } = {}) {
        const model = request?.model;
        if (typeof model !== 'string' || !MODEL_NAME.test(model)) throw new GeminiRequestError(0);
        const body = JSON.stringify(toGeminiRequest(request, { thinkingLevel }));
        const timer = Number.isFinite(timeout) && timeout > 0 ? AbortSignal.timeout(timeout) : undefined;
        const combined = [signal, timer].filter(Boolean);
        const requestSignal = combined.length > 1 ? AbortSignal.any(combined) : combined[0];
        let response;
        let raw;
        try {
          response = await fetchImpl(`${ENDPOINT}/${model}:generateContent`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
            body, signal: requestSignal, redirect: 'error',
          });
          raw = await response.text();
        } catch {
          if (timer?.aborted && !signal?.aborted) throw new GeminiTimeoutError();
          throw new GeminiRequestError(0);
        }
        if (!response.ok) throw new GeminiRequestError(response.status);
        if (raw.length > MAX_RESPONSE_BYTES) throw new GeminiRequestError(response.status);
        let data;
        try { data = JSON.parse(raw); } catch { throw new GeminiRequestError(response.status); }
        return fromGeminiResponse(data, model);
      },
    }),
  });
}
