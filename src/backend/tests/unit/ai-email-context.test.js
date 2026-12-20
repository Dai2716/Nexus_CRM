import test from 'node:test';
import assert from 'node:assert/strict';
import { loadEmailLeadContext, loadEmailContext, emailContextOptions, selectEmailDraftContext }
  from '../../src/modules/ai/email-context.service.js';
import { loadCourseSuggestions, suggestCourses } from '../../src/modules/crm/course-suggestion.service.js';
import { rankSuggestions } from '../../src/modules/crm/course-suggestion.js';
import { HttpError } from '../../src/utils/errors.js';

const USER = '00000000-0000-4000-8000-000000000001';
const ORG = '00000000-0000-4000-8000-000000000002';
const SESSION = '00000000-0000-4000-8000-000000000003';
const LEAD = '00000000-0000-4000-8000-000000000004';
const TEAM = '00000000-0000-4000-8000-000000000005';
const identity = { id: USER, orgId: ORG, sessionId: SESSION, role: 'counselor', teamId: TEAM };
const user = (extra = {}) => ({ id: USER, org_id: ORG, team_id: TEAM, role: 'counselor', full_name: 'Synthetic Sender', ...extra });
const lead = (extra = {}) => ({ id: LEAD, full_name: 'Synthetic Learner', guardian_name: 'Synthetic Guardian', archived_at: null, ...extra });
function clientFor(currentUser = user(), currentLead = lead()) {
  const calls = [];
  return { calls, async query(text, params) {
    calls.push({ text, params });
    assert.ok(calls.length <= 2, 'Context must not query unrelated records');
    const value = calls.length === 1 ? currentUser : currentLead;
    return { rows: value ? [value] : [] };
  } };
}
const status = (expected, code) => (error) => error instanceof HttpError && error.status === expected
  && (!code || error.details?.code === code);

test('F09 T005: missing/malformed trusted identity fails before any query', async () => {
  for (const actor of [undefined, null, {}, { ...identity, id: 'bad' }, { ...identity, orgId: undefined },
    { ...identity, sessionId: undefined }]) {
    const client = clientFor();
    await assert.rejects(loadEmailLeadContext(client, actor, LEAD), status(401));
    assert.equal(client.calls.length, 0);
  }
});
test('F09 T005: invalid Lead ID is rejected before querying', async () => {
  const client = clientFor();
  await assert.rejects(loadEmailLeadContext(client, identity, 'bad'), (error) => error.name === 'ZodError');
  assert.equal(client.calls.length, 0);
});
test('F09 T005: identity is bound to current active session and organization', async () => {
  const client = clientFor(null);
  await assert.rejects(loadEmailLeadContext(client, identity, LEAD), status(401));
  assert.equal(client.calls.length, 1);
  assert.deepEqual(client.calls[0].params, [USER, ORG, SESSION]);
  for (const predicate of ['u.is_active', 's.revoked_at IS NULL', 's.expires_at>clock_timestamp()']) {
    assert.ok(client.calls[0].text.includes(predicate));
  }
});
test('F09 T005: database role overrides a stale allowed role and rejects Admin before reading Lead', async () => {
  const client = clientFor(user({ role: 'admin' }));
  await assert.rejects(loadEmailLeadContext(client, identity, LEAD), status(403));
  assert.equal(client.calls.length, 1);
});
test('F09 T005: Counselor uses current ownership without former-owner history', async () => {
  const client = clientFor();
  const result = await loadEmailLeadContext(client, { ...identity, role: 'admin' }, LEAD);
  assert.equal(result.actor.role, 'counselor');
  assert.deepEqual(client.calls[1].params, [LEAD, ORG, USER]);
  assert.match(client.calls[1].text, /l\.owner_id\s*=\s*\$3/);
  assert.match(client.calls[1].text, /l\.team_id IS NOT NULL/);
  assert.doesNotMatch(client.calls[1].text, /lead_assignment_history/);
});
test('F09 T005: Manager uses refreshed Lead team scope including unassigned team Leads', async () => {
  const client = clientFor(user({ role: 'manager' }));
  const result = await loadEmailLeadContext(client, identity, LEAD);
  assert.equal(result.actor.teamId, TEAM);
  assert.equal(result.actor.role, 'manager');
  assert.deepEqual(client.calls[1].params, [LEAD, ORG, TEAM]);
  assert.match(client.calls[1].text, /l\.team_id=\$3/);
});
test('F09 T005: absent and inaccessible Leads share a scope-hiding 404', async () => {
  const client = clientFor(user(), null);
  await assert.rejects(loadEmailLeadContext(client, identity, LEAD), status(404));
  assert.match(client.calls[1].text, /l\.org_id=\$2/);
});
test('F09 T005: authorized archived Lead returns a domain conflict', async () => {
  await assert.rejects(loadEmailLeadContext(clientFor(user(), lead({ archived_at: new Date() })), identity, LEAD),
    status(409, 'ARCHIVED_LEAD'));
});
test('F09 T005: named projection excludes unrelated DB fields and keeps personalization private', async () => {
  const client = clientFor(user({ email: 'synthetic-sender@example.test', password_hash: 'synthetic-hash' }),
    lead({ email: 'synthetic-recipient@example.test', phone: '0900000000', dob: '2000-01-01', learning_needs: 'Synthetic private note' }));
  const result = await loadEmailLeadContext(client, identity, LEAD);
  assert.deepEqual(result, { actor: identity, lead: { id: LEAD, displayName: 'Synthetic Learner' },
    personalization: { learnerName: 'Synthetic Learner', guardianName: 'Synthetic Guardian', senderName: 'Synthetic Sender' },
    privateContacts: { emails: ['synthetic-recipient@example.test', 'synthetic-sender@example.test'], phones: ['0900000000'] } });
  assert.doesNotMatch(JSON.stringify(result), /2000-01-01|synthetic-hash|private note/);
  assert.deepEqual(result.lead, { id: LEAD, displayName: 'Synthetic Learner' });
  for (const call of client.calls) assert.doesNotMatch(call.text, /SELECT\s+(?:\w+\.)?\*/i);
});
test('F09 T005: absent guardian is represented explicitly without guessing', async () => {
  const result = await loadEmailLeadContext(clientFor(user(), lead({ guardian_name: null })), identity, LEAD);
  assert.equal(result.personalization.guardianName, null);
});
test('F09 T005: database failures propagate without returning partial context', async () => {
  const failure = new Error('Synthetic DB failure');
  const client = { async query() { throw failure; } };
  await assert.rejects(loadEmailLeadContext(client, identity, LEAD), (error) => error === failure);
});

const COURSE = '00000000-0000-4000-8000-000000000010';
const OTHER_COURSE = '00000000-0000-4000-8000-000000000011';
const APPOINTMENT = '00000000-0000-4000-8000-000000000012';
const NOW = Date.parse('2030-01-01T00:00:00Z');
const resolveLevel = async () => 'B2';
const profileLead = (extra = {}) => ({ id: LEAD, learning_needs: 'Synthetic private needs',
  availability_slots: ['weekday_evening'], interested_course_id: COURSE, ...extra });
const candidate = (extra = {}) => ({ course_id: COURSE, course_code: 'SYN', course_name: 'Synthetic Course',
  course_level: 'B2', course_status: 'open', duration_weeks: 12, tuition: 0, intake_id: 'i1', intake_code: 'SYN-I1',
  start_date: '2030-02-01', end_date: '2030-05-01', schedule: 'Mon', schedule_slots: ['weekday_evening'],
  capacity: 10, occupancy: 10, status: 'upcoming', ...extra });
const appointment = (extra = {}) => ({ id: APPOINTMENT, course_id: COURSE, appointment_type: 'trial_class',
  scheduled_at: new Date(NOW + 3600000), ends_at: new Date(NOW + 7200000), room: 'Synthetic Room', ...extra });
const draftRequest = (extra = {}) => ({ operation: 'generate', leadId: LEAD, courseId: COURSE,
  purpose: 'consultation', language: 'vi', tone: 'professional', ...extra });
function contextClient({ profile = profileLead(), interests = [], candidates = [candidate()], appointments = [], consultations = [], results = [] } = {}) {
  const calls = [];
  return { calls, async query(text, params) {
    calls.push({ text, params });
    let rows;
    if (text.includes('FROM users u JOIN auth_sessions')) rows = [user()];
    else if (text.includes('l.full_name')) rows = [lead()];
    else if (text.includes('l.learning_needs')) rows = profile ? [profile] : [];
    else if (text.includes('FROM lead_courses')) rows = interests;
    else if (text.includes('FROM trial_results')) rows = results;
    else if (text.includes('FROM class_intakes')) rows = candidates;
    else if (text.includes('FROM appointments')) rows = appointments;
    else if (text.includes('FROM activities')) rows = consultations;
    else assert.fail('Unexpected context query');
    return { rows };
  } };
}
const loadContext = (options) => loadEmailContext(contextClient(options), identity, LEAD, { resolveLevel });

test('F09 T006: shared F05 primitive retains exact ranking, metadata and legacy interest fallback', async () => {
  const candidates = [candidate(), candidate({ intake_id: 'i2', occupancy: 0 }),
    candidate({ course_id: OTHER_COURSE, course_name: 'Other', intake_id: 'i3' })];
  const client = contextClient({ candidates });
  const result = await loadCourseSuggestions(client, identity, LEAD, { resolveLevel });
  assert.deepEqual(result, { lead_id: LEAD, profile: { learning_needs: 'Synthetic private needs', course_ids: [COURSE],
    assessed_level: 'B2', availability_slots: ['weekday_evening'] },
  data: rankSuggestions({ courseIds: [COURSE], assessedLevel: 'B2', availabilitySlots: ['weekday_evening'] }, candidates) });
  assert.ok(client.calls.every(({ text }) => !/BEGIN|COMMIT|INSERT|UPDATE|DELETE/.test(text)));
});
test('F09 T006: shared F05 primitive preserves normalized interests and resolver scope', async () => {
  const client = contextClient({ interests: [{ course_id: OTHER_COURSE }] });
  let seen;
  const result = await loadCourseSuggestions(client, identity, LEAD, { resolveLevel: async (db, scope) => {
    assert.equal(db, client); seen = scope; return 'B2';
  } });
  assert.deepEqual(seen, { orgId: ORG, leadId: LEAD });
  assert.deepEqual(result.profile.course_ids, [OTHER_COURSE]);
  assert.equal(result.data[0].matches.goal, false);
});
test('F09 T006: shared F05 primitive preserves forbidden-role and absent-Lead errors', async () => {
  const denied = contextClient();
  await assert.rejects(loadCourseSuggestions(denied, { ...identity, role: 'admin' }, LEAD), status(403));
  assert.equal(denied.calls.length, 0);
  await assert.rejects(loadCourseSuggestions(contextClient({ profile: null }), identity, LEAD), status(404));
  await assert.rejects(suggestCourses({ ...identity, role: 'admin' }, LEAD), status(403));
  await assert.rejects(suggestCourses(identity, 'bad'), (error) => error.name === 'ZodError');
});
test('F09 T006: no completed F04 result remains a missing-profile issue, never an inferred level', async () => {
  const client = contextClient();
  const context = await loadEmailContext(client, identity, LEAD);
  assert.deepEqual(context.courses, []);
  assert.deepEqual(context.appointments, []);
  assert.deepEqual(context.contextIssues, ['COURSE_PROFILE_INCOMPLETE']);
  assert.ok(!client.calls.some(({ text }) => text.includes('FROM appointments')));
  assert.throws(() => selectEmailDraftContext(context, draftRequest()), status(422, 'AI_CONTEXT_UNAVAILABLE'));
});

test('F09 T006: production F04 resolver supplies the current normalized assessed level', async () => {
  const context = await loadEmailContext(contextClient({ results: [{ recommended_level: ' b2 ' }] }), identity, LEAD);
  assert.deepEqual(context.contextIssues, []);
  assert.deepEqual(context.courses.map((course) => course.id), [COURSE]);
});
test('F09 T006: all missing F05 input combinations retain 422 for F05 and safe issues for F09', async () => {
  for (let mask = 1; mask <= 7; mask += 1) {
    const profile = profileLead({ interested_course_id: mask & 1 ? null : COURSE,
      availability_slots: mask & 2 ? [] : ['weekday_evening'] });
    const options = { resolveLevel: async () => mask & 4 ? null : 'B2' };
    await assert.rejects(loadCourseSuggestions(contextClient({ profile }), identity, LEAD, options),
      status(422, 'INSUFFICIENT_LEARNING_PROFILE'));
    const context = await loadEmailContext(contextClient({ profile }), identity, LEAD, options);
    assert.deepEqual(context.contextIssues, ['COURSE_PROFILE_INCOMPLETE']);
  }
});
test('F09 T006: empty suggestions produce a distinct issue and prohibit generation', async () => {
  const context = await loadContext({ candidates: [] });
  assert.deepEqual(context.contextIssues, ['NO_SUITABLE_COURSE']);
  assert.throws(() => selectEmailDraftContext(context, draftRequest()), status(422, 'AI_CONTEXT_UNAVAILABLE'));
});
test('F09 T006: course grouping retains first-ranked order, zero tuition and full-capacity truth', async () => {
  const context = await loadContext({ candidates: [candidate(), candidate({ intake_id: 'i2' }),
    candidate({ course_id: OTHER_COURSE, course_name: 'Other', intake_id: 'i3', occupancy: 0 })] });
  assert.deepEqual(context.courses.map((course) => course.id), [COURSE, OTHER_COURSE]);
  assert.equal(context.courses[0].tuition, 0);
  assert.equal(context.courses[0].hasAvailableIntake, false);
  assert.equal(context.courses[1].hasAvailableIntake, true);
});
test('F09 T006: context options contain only public choices and never consultation/private facts', async () => {
  const context = await loadContext({ appointments: [appointment()],
    consultations: [{ type: 'note', occurred_at: new Date(NOW), summary: 'Synthetic private summary' }] });
  const options = emailContextOptions(context);
  assert.deepEqual(options.courses, [{ id: COURSE, code: 'SYN', name: 'Synthetic Course', level: 'B2' }]);
  assert.deepEqual(options.appointments, [{ id: APPOINTMENT, courseId: COURSE, type: 'trial_class',
    startAt: '2030-01-01T01:00:00.000Z', endAt: '2030-01-01T02:00:00.000Z', room: 'Synthetic Room' }]);
  assert.deepEqual(options.purposes, ['consultation', 'follow_up', 'appointment_confirmation', 'trial_reminder']);
  assert.deepEqual(options.languages, ['vi', 'en']);
  assert.deepEqual(options.tones, ['professional', 'friendly']);
  assert.doesNotMatch(JSON.stringify(options), /private|personalization|sessionId|tuition|hasAvailableIntake/);
});
test('F09 T006: appointment query binds Lead/org/suitable courses without an appointment-owner restriction', async () => {
  const client = contextClient();
  await loadEmailContext(client, identity, LEAD, { resolveLevel });
  const query = client.calls.find(({ text }) => text.includes('FROM appointments'));
  assert.deepEqual(query.params, [ORG, LEAD, [COURSE]]);
  for (const predicate of ["a.status='scheduled'", 'a.scheduled_at>clock_timestamp()', 'a.ends_at>a.scheduled_at',
    'a.course_id=ANY($3::uuid[])', 'a.lead_id=$2', 'a.org_id=$1']) assert.ok(query.text.includes(predicate));
  assert.doesNotMatch(query.text, /owner_id/);
});
test('F09 T006: consultation query permits only latest three call/meeting/note activities and bounds text', async () => {
  const client = contextClient({ consultations: [{ type: 'call', occurred_at: new Date(NOW), summary: 'a'.repeat(499) + '😀\u0000' }] });
  const context = await loadEmailContext(client, identity, LEAD, { resolveLevel });
  const query = client.calls.find(({ text }) => text.includes('FROM activities'));
  assert.deepEqual(query.params, [ORG, LEAD]);
  assert.match(query.text, /ORDER BY a\.occurred_at DESC,a\.id DESC LIMIT 3/);
  assert.match(query.text, /a\.type IN \('call','meeting','note'\)/);
  assert.match(query.text, /left\(a\.content,500\)/);
  assert.equal(context.recentConsultations[0].summary, 'a'.repeat(499));
});
test('F09 T006: consultation/follow-up need no appointment and return only the selected course', async () => {
  const context = await loadContext();
  for (const purpose of ['consultation', 'follow_up']) {
    const selected = selectEmailDraftContext(context, draftRequest({ purpose }), { now: NOW });
    assert.equal(selected.course.id, COURSE);
    assert.equal(selected.appointment, null);
    assert.equal(Object.hasOwn(selected, 'courses'), false);
  }
  assert.throws(() => selectEmailDraftContext(context, draftRequest({ appointmentId: APPOINTMENT })),
    (error) => error.name === 'ZodError');
});
test('F09 T006: confirmation accepts both appointment types; trial reminder requires a trial class', async () => {
  for (const type of ['placement_test', 'trial_class']) {
    const context = await loadContext({ appointments: [appointment({ appointment_type: type })] });
    assert.equal(selectEmailDraftContext(context, draftRequest({ purpose: 'appointment_confirmation', appointmentId: APPOINTMENT }),
      { now: NOW }).appointment.type, type);
    if (type === 'placement_test') {
      assert.throws(() => selectEmailDraftContext(context, draftRequest({ purpose: 'trial_reminder', appointmentId: APPOINTMENT }),
        { now: NOW }), status(422, 'AI_CONTEXT_UNAVAILABLE'));
    } else assert.equal(selectEmailDraftContext(context, draftRequest({ purpose: 'trial_reminder', appointmentId: APPOINTMENT }),
      { now: NOW }).appointment.timezone, 'Asia/Ho_Chi_Minh');
  }
});
test('F09 T006: expired appointment and unavailable appointment purpose prevent generation', async () => {
  const context = await loadContext({ appointments: [appointment()] });
  for (const now of [NOW + 3600000, NOW + 3600001]) {
    assert.throws(() => selectEmailDraftContext(context, draftRequest({ purpose: 'trial_reminder', appointmentId: APPOINTMENT }),
      { now }), status(422, 'AI_CONTEXT_UNAVAILABLE'));
  }
});
test('F09 T006: stale Lead/course/appointment choices return a safe context-changed error', async () => {
  const context = await loadContext({ appointments: [appointment()] });
  for (const overrides of [{ leadId: OTHER_COURSE }, { courseId: OTHER_COURSE },
    { purpose: 'trial_reminder', appointmentId: OTHER_COURSE }]) {
    assert.throws(() => selectEmailDraftContext(context, draftRequest(overrides), { now: NOW }), status(409, 'AI_CONTEXT_CHANGED'));
  }
});
test('F09 T006: database/resolver failures are not converted into empty recommendations', async () => {
  const failure = new Error('Synthetic dependency failure');
  await assert.rejects(loadEmailContext(contextClient(), identity, LEAD, { resolveLevel: async () => { throw failure; } }),
    (error) => error === failure);
  await assert.rejects(loadContext({ profile: null }), status(404));
});

test('F09 T006: invalid legacy appointment facts are excluded instead of repaired', async () => {
  const invalid = [{ appointment_type: null }, { room: null }, { room: ' ' }, { room: 'a'.repeat(121) },
    { scheduled_at: 'infinity' }, { ends_at: new Date(NOW + 3600000) }, { ends_at: new Date(NOW) }];
  for (const overrides of invalid) {
    const context = await loadContext({ appointments: [appointment(overrides)] });
    assert.deepEqual(context.appointments, []);
  }
});
test('F09 T006: an appointment for another suitable course cannot be used for the selected course', async () => {
  const context = await loadContext({ candidates: [candidate(), candidate({ course_id: OTHER_COURSE, intake_id: 'i2' })],
    appointments: [appointment({ course_id: OTHER_COURSE })] });
  assert.throws(() => selectEmailDraftContext(context, draftRequest({ purpose: 'trial_reminder', appointmentId: APPOINTMENT }),
    { now: NOW }), status(422, 'AI_CONTEXT_UNAVAILABLE'));
});
test('F09 T006: initial generation, regeneration and rewrite share the same current-context selection', async () => {
  const context = await loadContext();
  for (const operation of ['generate', 'regenerate', 'rewrite']) {
    const request = draftRequest({ operation, ...(operation === 'rewrite' ? {
      currentDraft: { subject: 'Synthetic subject', body: 'Synthetic edited body' }, feedback: 'Shorter',
    } : {}) });
    const selected = selectEmailDraftContext(context, request);
    assert.equal(selected.course.id, COURSE);
    assert.equal(Object.hasOwn(selected, 'currentDraft'), false);
    assert.equal(Object.hasOwn(selected, 'feedback'), false);
  }
});
