import test from 'node:test';
import assert from 'node:assert/strict';
import { aiModeSchema, emailDraftContextQuerySchema, emailDraftRequestSchema,
  emailDraftTextSchema } from '../../src/modules/ai/email-draft.schema.js';
import { errorHandler } from '../../src/middleware/error.js';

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
