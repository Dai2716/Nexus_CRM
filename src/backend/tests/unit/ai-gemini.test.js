import test from 'node:test';
import assert from 'node:assert/strict';
import { readEnv } from '../../src/config/settings.js';
import { createAIProvider } from '../../src/modules/ai/ai-provider.js';
import { createGeminiClient, fromGeminiResponse, toGeminiRequest } from '../../src/modules/ai/gemini-client.js';

const KEY = 'synthetic-gemini-key';
const settings = (extra = {}) => readEnv({ NODE_ENV: 'test',
  DATABASE_URL: 'postgres://unit:synthetic@127.0.0.1:9/nexus_unit_test',
  JWT_SECRET: 'synthetic-test-secret-at-least-32-characters', ...extra });
const prepared = () => ({ max_tokens: 64, system: 'Synthetic test instructions only.',
  messages: [{ role: 'user', content: 'Synthetic test facts only.' }] });
const draft = { subject: 'Course consultation', body: 'Dear Guardian,\nHere is the course information.' };
const geminiBody = (extra = {}) => ({ candidates: [{ content: { role: 'model', parts: [
  { text: 'internal reasoning', thought: true }, { text: JSON.stringify(draft) }] }, finishReason: 'STOP', ...extra }] });
const jsonResponse = (status, value) => new Response(JSON.stringify(value), { status,
  headers: { 'content-type': 'application/json' } });

function withDebugOff(t) {
  const previous = process.env.DEBUG;
  process.env.DEBUG = 'false';
  t.after(() => { if (previous === undefined) delete process.env.DEBUG; else process.env.DEBUG = previous; });
}

function geminiProvider(t, fetch, extra = {}) {
  withDebugOff(t);
  const config = settings({ AI_MODE: 'live', AI_PROVIDER: 'gemini', GEMINI_API_KEY: KEY, ...extra });
  return createAIProvider(config, { createClient: (options) => createGeminiClient({
    apiKey: options.apiKey, thinkingLevel: config.geminiThinkingLevel, fetch }) });
}

const assertCode = (status, code) => (error) => {
  assert.equal(error.status, status);
  assert.equal(error.details?.code, code);
  assert.ok(!JSON.stringify(error).includes(KEY));
  assert.equal(error.cause, undefined);
  return true;
};

test('Gemini settings: provider, key, default model and thinking level', () => {
  const anthropic = settings();
  assert.equal(anthropic.aiProvider, 'anthropic');
  assert.equal(anthropic.aiModel, 'claude-sonnet-4-6');
  const gemini = settings({ AI_PROVIDER: 'gemini', GEMINI_API_KEY: `  ${KEY}  ` });
  assert.equal(gemini.geminiKey, KEY);
  assert.equal(gemini.aiModel, 'gemini-3.5-flash-lite');
  assert.equal(gemini.geminiThinkingLevel, 'minimal');
  assert.equal(settings({ AI_PROVIDER: 'gemini', AI_MODEL: 'gemini-3.1-flash-lite' }).aiModel, 'gemini-3.1-flash-lite');
  assert.equal(settings({ GEMINI_THINKING_LEVEL: 'off' }).geminiThinkingLevel, undefined);
  assert.equal(settings({ GEMINI_API_KEY: '   ' }).geminiKey, undefined);
  for (const [name, value] of [['AI_PROVIDER', 'openai'], ['GEMINI_THINKING_LEVEL', 'extreme']]) {
    assert.throws(() => settings({ [name]: value }), (error) =>
      error.message === `Invalid configuration: ${name}` && !error.message.includes(value));
  }
});

test('Gemini availability needs the Gemini key, not the Anthropic key', (t) => {
  withDebugOff(t);
  const noKey = settings({ AI_MODE: 'live', AI_PROVIDER: 'gemini', ANTHROPIC_API_KEY: 'synthetic-anthropic' });
  assert.equal(createAIProvider(noKey).available, false);
  assert.equal(createAIProvider(settings({ AI_MODE: 'live', AI_PROVIDER: 'gemini', GEMINI_API_KEY: KEY })).available, true);
  assert.equal(createAIProvider({ ...noKey, aiProvider: 'unknown', geminiKey: KEY, anthropicKey: KEY }).available, false);
});

test('Gemini request maps system/messages/config and sends the key only as a header', async (t) => {
  let call;
  const provider = geminiProvider(t, async (url, init) => { call = { url, init }; return jsonResponse(200, geminiBody()); });
  const result = await provider.generateDraft(prepared());
  assert.deepEqual(result, { ...draft, mode: 'live' });
  assert.equal(call.url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');
  assert.ok(!call.url.includes(KEY));
  assert.equal(call.init.headers['x-goog-api-key'], KEY);
  assert.equal(call.init.redirect, 'error');
  assert.ok(call.init.signal instanceof AbortSignal);
  assert.deepEqual(JSON.parse(call.init.body), {
    systemInstruction: { parts: [{ text: 'Synthetic test instructions only.' }] },
    contents: [{ role: 'user', parts: [{ text: 'Synthetic test facts only.' }] }],
    generationConfig: { maxOutputTokens: 64, responseMimeType: 'application/json', candidateCount: 1,
      thinkingConfig: { thinkingLevel: 'minimal' } },
  });
});

test('Gemini thinking config can be turned off', async (t) => {
  let body;
  const provider = geminiProvider(t, async (_url, init) => { body = JSON.parse(init.body); return jsonResponse(200, geminiBody()); },
    { GEMINI_THINKING_LEVEL: 'off' });
  await provider.generateDraft(prepared());
  assert.equal(body.generationConfig.thinkingConfig, undefined);
});

test('Gemini responses that are incomplete, blocked or malformed become AI_INVALID_RESPONSE', async (t) => {
  for (const value of [
    geminiBody({ finishReason: 'MAX_TOKENS' }),
    geminiBody({ finishReason: 'SAFETY' }),
    { promptFeedback: { blockReason: 'SAFETY' } },
    { candidates: [{ content: { parts: [{ functionCall: { name: 'x' } }] }, finishReason: 'STOP' }] },
    { candidates: [{ content: { parts: [{ text: 'not json' }] }, finishReason: 'STOP' }] },
  ]) {
    const provider = geminiProvider(t, async () => jsonResponse(200, value));
    await assert.rejects(provider.generateDraft(prepared()), assertCode(503, 'AI_INVALID_RESPONSE'));
  }
});

test('Gemini HTTP errors, rate limits and network failures become AI_UNAVAILABLE without details', async (t) => {
  for (const fetch of [
    async () => jsonResponse(429, { error: { message: `quota for ${KEY}` } }),
    async () => jsonResponse(400, { error: { message: 'API key not valid' } }),
    async () => jsonResponse(500, {}),
    async () => new Response('<html>not json</html>', { status: 200 }),
    async () => { throw new TypeError(`network failure ${KEY}`); },
  ]) {
    await assert.rejects(geminiProvider(t, fetch).generateDraft(prepared()), assertCode(503, 'AI_UNAVAILABLE'));
  }
});

test('Gemini request that outlives the budget becomes PROVIDER_TIMEOUT', async (t) => {
  const provider = geminiProvider(t, (_url, init) => new Promise((_, reject) => {
    init.signal.addEventListener('abort', () => reject(init.signal.reason), { once: true });
  }));
  await assert.rejects(provider.generateDraft(prepared(), { timeout: 30 }), assertCode(504, 'PROVIDER_TIMEOUT'));
});

test('Gemini client rejects unsafe model names before any request', async () => {
  let calls = 0;
  const client = createGeminiClient({ apiKey: KEY, fetch: async () => { calls += 1; return jsonResponse(200, geminiBody()); } });
  for (const model of ['../secret', 'models/x?key=1', '', 'A'.repeat(3)]) {
    await assert.rejects(client.messages.create({ ...prepared(), model }), { name: 'GeminiRequestError' });
  }
  assert.equal(calls, 0);
});

test('Gemini normalization keeps only answer text and maps STOP to end_turn', () => {
  const message = fromGeminiResponse(geminiBody(), 'gemini-3.6-flash');
  assert.equal(message.stop_reason, 'end_turn');
  assert.deepEqual(message.content, [{ type: 'text', text: JSON.stringify(draft) }]);
  assert.equal(toGeminiRequest({ ...prepared(), messages: [{ role: 'assistant', content: [{ type: 'text', text: 'a' }] }] })
    .contents[0].role, 'model');
});
