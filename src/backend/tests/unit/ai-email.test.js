import test from 'node:test';
import assert from 'node:assert/strict';
import { aiModeSchema, emailDraftContextQuerySchema, emailDraftRequestSchema,
  emailDraftTextSchema } from '../../src/modules/ai/email-draft.schema.js';
import { errorHandler } from '../../src/middleware/error.js';
import { readEnv } from '../../src/config/settings.js';
import { createAIProvider } from '../../src/modules/ai/ai-provider.js';
import Anthropic from '@anthropic-ai/sdk';

const LEAD = '00000000-0000-4000-8000-000000000101';
const COURSE = '00000000-0000-4000-8000-000000000201';
const APPOINTMENT = '00000000-0000-4000-8000-000000000301';
const draft = () => ({ subject: 'Course consultation', body: 'Dear Guardian,\nHere is the course information.' });
const request = (extra = {}) => ({ operation: 'generate', leadId: LEAD, courseId: COURSE,
  purpose: 'consultation', language: 'vi', tone: 'professional', ...extra });
const rewrite = (extra = {}) => request({ operation: 'rewrite', currentDraft: draft(), ...extra });

function invalid(schema, input, path) {
  const result = schema.safeParse(input);
  assert.equal(result.success, false, 'Input outside the F09 contract must be rejected');
  if (path) assert.ok(result.error.issues.some((issue) => issue.path.join('.') === path),
    `Expected a field error at ${path}`);
  return result.error;
}

function publicError(error) {
  const result = {};
  const res = { headersSent: false,
    status(value) { result.status = value; return this; },
    json(value) { result.body = value; } };
  errorHandler(error, { requestId: 'synthetic-f09-request', path: '/api/ai/email-drafts/generate' }, res, () => {});
  return result;
}

test('F09 T002: accepts all operation, purpose, language and tone combinations', () => {
  for (const operation of ['generate', 'regenerate', 'rewrite']) {
    for (const purpose of ['consultation', 'follow_up', 'appointment_confirmation', 'trial_reminder']) {
      for (const language of ['vi', 'en']) for (const tone of ['professional', 'friendly']) {
        const input = request({ operation, purpose, language, tone,
          ...(['appointment_confirmation', 'trial_reminder'].includes(purpose) ? { appointmentId: APPOINTMENT } : {}),
          ...(operation === 'rewrite' ? { currentDraft: draft() } : {}) });
        assert.deepEqual(emailDraftRequestSchema.parse(input), input);
      }
    }
  }
});

test('F09 T002: context reads accept only one leadId UUID and no repeated/unknown query fields', () => {
  assert.deepEqual(emailDraftContextQuerySchema.parse({ leadId: LEAD }), { leadId: LEAD });
  for (const input of [{}, { leadId: [LEAD] }, { leadId: [LEAD, LEAD] }, { leadId: LEAD, courseId: COURSE },
    { leadId: LEAD, role: 'admin' }, null, [], LEAD]) invalid(emailDraftContextQuerySchema, input);
});

test('F09 T002: every base generation field is required without coercion or defaults', () => {
  for (const field of ['operation', 'leadId', 'courseId', 'purpose', 'language', 'tone']) {
    const input = request(); delete input[field];
    invalid(emailDraftRequestSchema, input, field);
    invalid(emailDraftRequestSchema, request({ [field]: null }), field);
  }
  for (const input of [undefined, null, [], 'generate', 1]) invalid(emailDraftRequestSchema, input);
});

test('F09 T002: unsupported options and the legacy parent_followup purpose are rejected', () => {
  for (const [field, values] of [
    ['operation', ['', 'save', 'Generate', 1]],
    ['purpose', ['', 'parent_followup', 'Consultation', []]],
    ['language', ['', 'fr', 'VI', {}]],
    ['tone', ['', 'casual', 'Professional', true]],
  ]) for (const value of values) invalid(emailDraftRequestSchema, request({ [field]: value }), field);
});

test('F09 T002: Lead, course and appointment identifiers must be UUID strings', () => {
  for (const value of ['', 'not-a-uuid', ` ${LEAD}`, 101, [LEAD], { id: LEAD }]) {
    invalid(emailDraftContextQuerySchema, { leadId: value }, 'leadId');
    for (const field of ['leadId', 'courseId']) invalid(emailDraftRequestSchema, request({ [field]: value }), field);
    invalid(emailDraftRequestSchema, request({ purpose: 'trial_reminder', appointmentId: value }), 'appointmentId');
  }
});

test('F09 T002: appointment purposes require an appointment and other purposes forbid it', () => {
  for (const purpose of ['appointment_confirmation', 'trial_reminder']) {
    invalid(emailDraftRequestSchema, request({ purpose }), 'appointmentId');
    invalid(emailDraftRequestSchema, request({ purpose, appointmentId: undefined }), 'appointmentId');
  }
  for (const purpose of ['consultation', 'follow_up']) for (const appointmentId of [APPOINTMENT, undefined]) {
    invalid(emailDraftRequestSchema, request({ purpose, appointmentId }), 'appointmentId');
  }
});

test('F09 T002: only rewrite accepts currentDraft or feedback, including explicitly undefined keys', () => {
  for (const operation of ['generate', 'regenerate']) {
    for (const currentDraft of [draft(), undefined]) {
      invalid(emailDraftRequestSchema, request({ operation, currentDraft }), 'currentDraft');
    }
    for (const feedback of ['Make it shorter', '', undefined]) {
      invalid(emailDraftRequestSchema, request({ operation, feedback }), 'feedback');
    }
  }
});

test('F09 T002: rewrite requires the current editable subject and body', () => {
  invalid(emailDraftRequestSchema, request({ operation: 'rewrite' }), 'currentDraft');
  invalid(emailDraftRequestSchema, rewrite({ currentDraft: undefined }), 'currentDraft');
  invalid(emailDraftRequestSchema, rewrite({ currentDraft: null }), 'currentDraft');
  invalid(emailDraftRequestSchema, rewrite({ currentDraft: {} }), 'currentDraft.subject');
  invalid(emailDraftRequestSchema, rewrite({ currentDraft: { subject: 'Subject' } }), 'currentDraft.body');
  invalid(emailDraftRequestSchema, rewrite({ currentDraft: { body: 'Body' } }), 'currentDraft.subject');
});

test('F09 T002: generation rejects legacy, identity and arbitrary context overrides', () => {
  for (const [field, value] of [['studentId', LEAD], ['notes', 'Synthetic note'], ['to_email', 'synthetic@example.test'],
    ['role', 'admin'], ['orgId', LEAD], ['actor', { id: LEAD }], ['context', { course: 'Forged course' }]]) {
    invalid(emailDraftRequestSchema, request({ [field]: value }));
  }
});

test('F09 T002: draft and provider output objects reject nested extras and stored-row fields', () => {
  for (const field of ['to_email', 'mode', 'id', 'status', 'quota']) {
    const text = { ...draft(), [field]: 'unexpected' };
    invalid(emailDraftTextSchema, text);
    invalid(emailDraftRequestSchema, rewrite({ currentDraft: text }));
  }
  for (const text of [undefined, null, [], 'not a text object', {}, { subject: 'Subject' }, { body: 'Body' }]) {
    invalid(emailDraftTextSchema, text);
  }
});

test('F09 T002: nonblank subject/body preserve manual whitespace and body line breaks', () => {
  const text = { subject: '  Course consultation  ', body: '\n Dear Guardian,\r\n\n Details as discussed. \n' };
  assert.deepEqual(emailDraftTextSchema.parse(text), text);
  assert.deepEqual(emailDraftRequestSchema.parse(rewrite({ currentDraft: text })).currentDraft, text);
  for (const field of ['subject', 'body']) for (const value of ['', ' \t ', '\u00a0', null, 123, [], {}]) {
    invalid(emailDraftTextSchema, { ...draft(), [field]: value }, field);
    invalid(emailDraftRequestSchema, rewrite({ currentDraft: { ...draft(), [field]: value } }), `currentDraft.${field}`);
  }
});

test('F09 T002: subject/body accept exactly 200/8000 length units and reject the next unit', () => {
  for (const [field, limit] of [['subject', 200], ['body', 8000]]) {
    const text = { ...draft(), [field]: 'a'.repeat(limit) };
    assert.deepEqual(emailDraftTextSchema.parse(text), text);
    assert.deepEqual(emailDraftRequestSchema.parse(rewrite({ currentDraft: text })).currentDraft, text);
    invalid(emailDraftTextSchema, { ...text, [field]: `${text[field]}a` }, field);
    invalid(emailDraftRequestSchema, rewrite({ currentDraft: { ...text, [field]: `${text[field]}a` } }), `currentDraft.${field}`);
  }
});

test('F09 T002: CR/LF is forbidden anywhere in a subject, not trimmed away', () => {
  for (const subject of ['Line one\nLine two', 'Line one\rLine two', '\nSubject', 'Subject\r\n']) {
    invalid(emailDraftTextSchema, { ...draft(), subject }, 'subject');
    invalid(emailDraftRequestSchema, rewrite({ currentDraft: { ...draft(), subject } }), 'currentDraft.subject');
  }
});

test('F09 T002: limits count UTF-16 units for supplementary Unicode characters', () => {
  for (const [field, count] of [['subject', 100], ['body', 4000]]) {
    const text = { ...draft(), [field]: '😀'.repeat(count) };
    assert.deepEqual(emailDraftTextSchema.parse(text), text);
    invalid(emailDraftTextSchema, { ...text, [field]: `${text[field]}😀` }, field);
  }
  assert.equal(emailDraftRequestSchema.parse(rewrite({ feedback: '😀'.repeat(500) })).feedback.length, 1000);
  invalid(emailDraftRequestSchema, rewrite({ feedback: '😀'.repeat(501) }), 'feedback');
});

test('F09 T002: rewrite feedback is optional, trimmed and bounded without truncation', () => {
  assert.ok(!Object.hasOwn(emailDraftRequestSchema.parse(rewrite()), 'feedback'));
  for (const [value, expected] of [['  Make it shorter. \n', 'Make it shorter.'], [' \t ', ''],
    ['a'.repeat(1000), 'a'.repeat(1000)], [` ${'a'.repeat(1000)} `, 'a'.repeat(1000)]]) {
    assert.equal(emailDraftRequestSchema.parse(rewrite({ feedback: value })).feedback, expected);
  }
  for (const feedback of ['a'.repeat(1001), null, 1, [], {}]) {
    invalid(emailDraftRequestSchema, rewrite({ feedback }), 'feedback');
  }
});

test('F09 T002: validation does not mutate the current manual draft or feedback', () => {
  const input = rewrite({ currentDraft: { subject: ' My subject ', body: ' My edited body\n' }, feedback: ' Shorter please ' });
  const before = structuredClone(input);
  const parsed = emailDraftRequestSchema.parse(input);
  assert.deepEqual(input, before);
  assert.deepEqual(parsed.currentDraft, before.currentDraft);
  assert.equal(parsed.feedback, 'Shorter please');
});

test('F09 T002: mode validation accepts only explicit disabled/mock/live values', () => {
  for (const mode of ['disabled', 'mock', 'live']) assert.equal(aiModeSchema.parse(mode), mode);
  for (const mode of [undefined, null, '', 'Live', 'sample', 1]) invalid(aiModeSchema, mode);
});

test('F09 T002: public validation errors expose fixed messages and field names, not submitted values', () => {
  const secret = 'synthetic-private-value';
  for (const input of [request({ purpose: secret }), request({ leadId: secret }),
    request({ [secret]: secret }), rewrite({ currentDraft: { ...draft(), [secret]: secret } })]) {
    const result = publicError(invalid(emailDraftRequestSchema, input));
    assert.equal(result.status, 400);
    assert.equal(result.body.code, 'VALIDATION_ERROR');
    assert.equal(result.body.message, 'Invalid request data');
    assert.ok(!JSON.stringify(result.body).includes(secret));
    assert.ok(Object.keys(result.body.details.fieldErrors).every((key) => ['', 'purpose', 'leadId', 'currentDraft'].includes(key)));
    assert.ok(Object.values(result.body.details.fieldErrors).every((value) => value.length === 1 && value[0] === 'Invalid value'));
  }
});

const aiSettings = (extra = {}) => readEnv({ NODE_ENV: 'test',
  DATABASE_URL: 'postgres://unit:synthetic@127.0.0.1:9/nexus_unit_test',
  JWT_SECRET: 'synthetic-test-secret-at-least-32-characters',
  AI_MODEL: 'synthetic-model', ...extra });
const syntheticMessage = () => ({ id: 'synthetic-message', type: 'message', role: 'assistant', model: 'synthetic-model',
  content: [{ type: 'text', text: JSON.stringify(draft()) }], stop_reason: 'end_turn', stop_sequence: null,
  usage: { input_tokens: 0, output_tokens: 0 } });
const preparedMessage = () => ({ max_tokens: 64, system: 'Synthetic test instructions only.',
  messages: [{ role: 'user', content: 'Synthetic test facts only.' }] });
const unavailable = (error) => {
  assert.equal(error.status, 503);
  assert.equal(error.message, 'AI service is unavailable');
  assert.deepEqual(error.details, { code: 'AI_UNAVAILABLE' });
  return true;
};

test('F09 T003: configuration defaults to disabled even when an API key exists', () => {
  const config = aiSettings({ ANTHROPIC_API_KEY: 'synthetic-not-a-real-key' });
  assert.equal(config.aiMode, 'disabled');
  assert.equal(config.aiDebugEnabled, false);
  assert.ok(Object.isFrozen(config));
  for (const mode of ['disabled', 'mock', 'live']) assert.equal(aiSettings({ AI_MODE: mode }).aiMode, mode);
  assert.equal(aiSettings({ AI_MODE: 'live', ANTHROPIC_API_KEY: '   ' }).anthropicKey, undefined);
  assert.equal(aiSettings({ AI_MODE: 'live', DEBUG: 'true' }).aiDebugEnabled, true);
});

test('F09 T003: invalid modes and production mock fail configuration with field names only', () => {
  for (const mode of ['', 'LIVE', 'synthetic-private-mode', null, 1]) {
    assert.throws(() => aiSettings({ AI_MODE: mode }), (error) => {
      assert.equal(error.message, 'Invalid configuration: AI_MODE');
      return true;
    });
  }
  assert.throws(() => aiSettings({ NODE_ENV: 'production', AI_MODE: 'mock' }), /Invalid configuration: AI_MODE/);
  for (const mode of ['disabled', 'live']) assert.equal(aiSettings({ NODE_ENV: 'production', AI_MODE: mode }).aiMode, mode);
});

test('F09 T003: disabled provider initializes no client and never falls back to a mock draft', async () => {
  let initialized = 0;
  const provider = createAIProvider(aiSettings({ ANTHROPIC_API_KEY: 'synthetic-not-a-real-key' }), {
    createClient() { initialized += 1; throw new Error('Must not construct a client'); },
  });
  assert.equal(provider.mode, 'disabled');
  assert.equal(provider.available, false);
  assert.throws(() => provider.assertAvailable(), unavailable);
  await assert.rejects(provider.createMessage(preparedMessage()), unavailable);
  assert.equal(initialized, 0);
  assert.ok(!JSON.stringify(provider).includes('synthetic-not-a-real-key'));
});

test('F09 T003: live without usable key/model stays unavailable without breaking core configuration', async () => {
  let initialized = 0;
  for (const extra of [{}, { ANTHROPIC_API_KEY: '' }, { ANTHROPIC_API_KEY: '   ' },
    { ANTHROPIC_API_KEY: 'synthetic-key', AI_MODEL: '   ' }]) {
    const config = aiSettings({ AI_MODE: 'live', ...extra });
    const provider = createAIProvider(config, { createClient() { initialized += 1; } });
    assert.equal(provider.mode, 'live');
    assert.equal(provider.available, false);
    await assert.rejects(provider.createMessage(preparedMessage()), unavailable);
  }
  assert.equal(initialized, 0);
});

test('F09 T003: mock returns fresh deterministic labelled synthetic content without using user text or SDK', async () => {
  let initialized = 0;
  for (const nodeEnv of ['development', 'test']) {
    const provider = createAIProvider(aiSettings({ NODE_ENV: nodeEnv, AI_MODE: 'mock' }), {
      createClient() { initialized += 1; throw new Error('Mock must not create an SDK client'); },
    });
    assert.equal(provider.available, true);
    const first = await provider.createMessage({ messages: [{ role: 'user', content: 'synthetic-private-input' }] });
    const second = await provider.createMessage(preparedMessage());
    assert.equal(first.mode, 'mock');
    assert.deepEqual(first, second);
    const text = emailDraftTextSchema.parse(JSON.parse(first.message.content[0].text));
    assert.match(text.subject, /mock/i);
    assert.match(text.body, /synthetic/i);
    assert.ok(!JSON.stringify(first).includes('synthetic-private-input'));
    first.message.content[0].text = 'mutated by caller';
    assert.deepEqual(await provider.createMessage(preparedMessage()), second);
  }
  assert.equal(initialized, 0);
});

test('F09 T003: adapter rejects production mock even when config parsing is bypassed', async () => {
  let initialized = 0;
  const provider = createAIProvider({ ...aiSettings({ AI_MODE: 'mock' }), nodeEnv: 'production' }, {
    createClient() { initialized += 1; },
  });
  assert.equal(provider.available, false);
  await assert.rejects(provider.createMessage(preparedMessage()), unavailable);
  assert.equal(initialized, 0);
});

test('F09 T003: live client is lazy, reused and bound to server model/nonstreaming/retry limits', async (t) => {
  const previousDebug = process.env.DEBUG;
  process.env.DEBUG = 'false';
  t.after(() => { if (previousDebug === undefined) delete process.env.DEBUG; else process.env.DEBUG = previousDebug; });
  let initialized = 0;
  const calls = [];
  const config = aiSettings({ AI_MODE: 'live', ANTHROPIC_API_KEY: 'synthetic-key' });
  const provider = createAIProvider(config, { createClient(options) {
    initialized += 1;
    assert.equal(options.apiKey, 'synthetic-key');
    assert.equal(options.authToken, null);
    assert.equal(options.maxRetries, 0);
    assert.equal(options.timeout, 19000);
    return { messages: { async create(params, requestOptions) {
      calls.push({ params, requestOptions }); return syntheticMessage();
    } } };
  } });
  assert.ok(Object.isFrozen(provider));
  assert.equal(provider.mode, 'live');
  assert.equal(provider.available, true);
  assert.equal(initialized, 0);
  const params = { ...preparedMessage(), model: 'caller-override', stream: true };
  const before = structuredClone(params);
  const result = await provider.createMessage(params, { timeout: 50, maxRetries: 10 });
  assert.deepEqual(params, before);
  assert.deepEqual(result, { mode: 'live', message: syntheticMessage() });
  await provider.createMessage(preparedMessage(), { timeout: 600000 });
  assert.equal(initialized, 1);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].params.model, 'synthetic-model');
  assert.equal(calls[0].params.stream, false);
  assert.equal(calls[0].requestOptions.timeout, 50);
  assert.equal(calls[0].requestOptions.maxRetries, 0);
  assert.equal(calls[1].requestOptions.timeout, 19000);
  assert.ok(!JSON.stringify(provider).includes('synthetic-key'));
});

test('F09 T003: real SDK uses injected in-memory transport, never an external service', async (t) => {
  const previousDebug = process.env.DEBUG;
  process.env.DEBUG = 'false';
  t.after(() => { if (previousDebug === undefined) delete process.env.DEBUG; else process.env.DEBUG = previousDebug; });
  let requests = 0;
  const provider = createAIProvider(aiSettings({ AI_MODE: 'live', ANTHROPIC_API_KEY: 'synthetic-key' }), {
    createClient: (options) => new Anthropic({ ...options, fetch: async (_url, init) => {
      requests += 1;
      const body = JSON.parse(init.body);
      assert.equal(body.model, 'synthetic-model');
      assert.equal(body.stream, false);
      return new Response(JSON.stringify(syntheticMessage()), { status: 200, headers: { 'content-type': 'application/json' } });
    } }),
  });
  const result = await provider.createMessage(preparedMessage());
  assert.equal(result.mode, 'live');
  assert.deepEqual(result.message, syntheticMessage());
  assert.equal(requests, 1);
  process.env.DEBUG = 'true';
  const log = t.mock.method(console, 'log', () => {});
  assert.equal(provider.available, false);
  await assert.rejects(provider.createMessage(preparedMessage()), unavailable);
  assert.equal(requests, 1);
  assert.equal(log.mock.callCount(), 0);
});

test('F09 T003: configured SDK debug blocks live before client construction without stopping configuration', async () => {
  const config = aiSettings({ AI_MODE: 'live', ANTHROPIC_API_KEY: 'synthetic-key', DEBUG: 'true' });
  let initialized = 0;
  const provider = createAIProvider(config, { createClient() { initialized += 1; } });
  assert.equal(provider.available, false);
  await assert.rejects(provider.createMessage(preparedMessage()), unavailable);
  assert.equal(initialized, 0);
});

test('F09 T003: SDK construction/request failures do not leak credentials, payloads or raw errors', async (t) => {
  const previousDebug = process.env.DEBUG;
  process.env.DEBUG = 'false';
  t.after(() => { if (previousDebug === undefined) delete process.env.DEBUG; else process.env.DEBUG = previousDebug; });
  for (const failAtConstruction of [true, false]) {
    let calls = 0;
    const provider = createAIProvider(aiSettings({ AI_MODE: 'live', ANTHROPIC_API_KEY: 'synthetic-private-key' }), {
      createClient() {
        if (failAtConstruction) { calls += 1; throw new Error('synthetic-private-key and request payload'); }
        return { messages: { async create() { calls += 1; throw new Error('synthetic-private-key and provider response'); } } };
      },
    });
    await assert.rejects(provider.createMessage(preparedMessage()), (error) => {
      unavailable(error);
      assert.ok(!JSON.stringify(publicError(error)).includes('synthetic-private'));
      assert.equal(error.cause, undefined);
      return true;
    });
    assert.equal(calls, 1);
  }
});

test('F09 T003: caller config mutation cannot enable a disabled provider', async () => {
  const config = { ...aiSettings() };
  let initialized = 0;
  const provider = createAIProvider(config, { createClient() { initialized += 1; } });
  config.aiMode = 'live'; config.anthropicKey = 'synthetic-key';
  assert.equal(provider.mode, 'disabled');
  await assert.rejects(provider.createMessage(preparedMessage()), unavailable);
  assert.equal(initialized, 0);
});
