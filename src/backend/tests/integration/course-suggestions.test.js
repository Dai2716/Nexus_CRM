import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { suggestCourses } from '../../src/modules/crm/course-suggestion.service.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

process.env.TZ = 'Asia/Ho_Chi_Minh';
let fixture; let other; let http; let tokens; let ids; let actors;
const EVENING = ['weekday_evening'];
const B2 = { resolveLevel: async () => 'B2' };

test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool); other = await staffFixture(pool);
  http = await requestApp();
  tokens = {};
  for (const role of ['admin', 'manager', 'counselorA', 'counselorB']) tokens[role] = await loginFixture(http, fixture, role);
  const actor = (role, team) => ({ id: fixture.users[role].id, role: fixture.users[role].role, orgId: fixture.orgId, teamId: team });
  actors = { admin: actor('admin', null), manager: actor('manager', fixture.teams[0]),
    counselorA: actor('counselorA', fixture.teams[0]), counselorB: actor('counselorB', fixture.teams[1]) };
  const course = async (f, code, extra = {}) => (await pool.query(`INSERT INTO courses(org_id,code,name,program,curriculum,level,duration_weeks,tuition,status)
    VALUES ($1,$2,$3,'Program','Text 100%',$4,12,1000,$5) RETURNING id`,
  [f.orgId, code, extra.name ?? code, extra.level === undefined ? 'B2' : extra.level, extra.status ?? 'open'])).rows[0].id;
  const intake = (f, courseId, code, extra = {}) => pool.query(`INSERT INTO class_intakes(org_id,course_id,intake_code,start_date,end_date,schedule,
      schedule_slots,capacity,occupancy,status,created_by) VALUES ($1,$2,$3,$4,'2027-12-01','Mon',$5,10,$6,$7,$8)`,
  [f.orgId, courseId, code, extra.start ?? '2027-01-11', extra.slots === undefined ? EVENING : extra.slots, extra.occupancy ?? 0,
    extra.status ?? 'upcoming', f.users.manager.id]);
  ids = { ielts: await course(fixture, 'IELTS'), talk: await course(fixture, 'TALK'), a1: await course(fixture, 'START', { level: 'A1' }),
    none: await course(fixture, 'EMPTY'), hidden: await course(fixture, 'HIDDEN', { status: 'closed' }),
    draft: await course(fixture, 'DRAFT', { status: 'draft' }), legacy: await course(fixture, 'LEGACY', { level: null }) };
  await intake(fixture, ids.ielts, 'I-EVE');
  await intake(fixture, ids.ielts, 'I-FULL', { occupancy: 10 });
  await intake(fixture, ids.ielts, 'I-ACTIVE', { status: 'active', start: '2026-11-01', occupancy: 7 });
  await intake(fixture, ids.ielts, 'I-CLOSED', { status: 'closed' });
  await intake(fixture, ids.ielts, 'I-NOSLOT', { slots: null });
  await intake(fixture, ids.talk, 'T-EVE', { start: '2027-02-01', occupancy: 6 });
  await intake(fixture, ids.a1, 'A-WKD', { slots: ['weekend_morning'] });
  await intake(fixture, ids.hidden, 'H'); await intake(fixture, ids.legacy, 'L'); await intake(fixture, ids.draft, 'D');
  await intake(other, await course(other, 'FOREIGN'), 'FOREIGN');
});
test.after(async () => {
  try {
    if (http) await http.close();
    if (fixture) await fixture.cleanup();
    if (other) await other.cleanup();
  } finally { await pool.end(); }
});

const call = (path, role = 'counselorA', options = {}) => http.request(path, { token: tokens[role], ...options });
const phone = () => `09${String(Number.parseInt(randomUUID().replaceAll('-', '').slice(0, 8), 16) % 1e8).padStart(8, '0')}`;
const createLead = (extra = {}) => call('/api/leads', 'counselorA', { method: 'POST',
  body: { full_name: 'Synthetic Lead', phone: phone(), source: 'Website', ...extra } });
async function lead(extra = { course_ids: [ids.ielts], availability_slots: EVENING }) {
  const result = await createLead(extra);
  assert.equal(result.status, 201, JSON.stringify(result.data));
  return result.data;
}
const update = (item, body, version = item.version) => call(`/api/leads/${item.id}`, 'counselorA', { method: 'PATCH', body: { expected_version: version, ...body } });
const search = async (query = '', role) => {
  const result = await call(`/api/courses/search${query}`, role);
  assert.equal(result.status, 200, JSON.stringify(result.data));
  return result.data.data;
};
const names = (list) => list.map((item) => item.code);
const intakeCodes = (list) => list.flatMap((item) => item.intakes.map((intake) => intake.intake_code)).sort();

test('AC-301/AC-304 default search lists all active courses, including those without intakes', async () => {
  for (const role of ['manager', 'counselorB']) assert.deepEqual(names(await search('', role)), ['EMPTY', 'IELTS', 'LEGACY', 'START', 'TALK']);
  assert.deepEqual((await search('?q=EMPTY'))[0].intakes, []);
  assert.equal((await call('/api/courses/search', 'admin')).status, 403);
  assert.equal((await http.request('/api/courses/search')).status, 401);
});
test('AC-301 filters work alone and combine with AND', async () => {
  assert.deepEqual(names(await search('?q=ielts')), ['IELTS']);
  assert.equal((await search(`?q=${encodeURIComponent('100%')}`)).length, 5);
  assert.deepEqual(await search(`?q=${encodeURIComponent('1%0')}`), []);
  assert.deepEqual(names(await search('?level=A1')), ['START']);
  assert.deepEqual(intakeCodes(await search('?slot=weekend_morning')), ['A-WKD']);
  assert.deepEqual(intakeCodes(await search('?start_from=2027-02-01&start_to=2027-02-01')), ['T-EVE']);
  assert.deepEqual(intakeCodes(await search('?level=B2&slot=weekday_evening&start_from=2027-01-12')), ['T-EVE']);
  assert.deepEqual(await search('?level=A1&slot=weekday_evening'), []);
  for (const bad of ['level=B3', 'slot=x', 'start_from=2027-02-30', 'start_from=2027-02-02&start_to=2027-02-01', 'x=1']) {
    assert.equal((await call(`/api/courses/search?${bad}`)).status, 400, bad);
  }
});
test('AC-302/AC-303 intakes show exact dates, seats and labels; closed intakes are absent', async () => {
  const [course] = await search('?q=IELTS');
  const summary = Object.fromEntries(course.intakes.map((item) => [item.intake_code, [item.start_date, item.remaining_seats, item.availability]]));
  assert.deepEqual(summary, { 'I-ACTIVE': ['2026-11-01', 3, 'Limited'], 'I-EVE': ['2027-01-11', 10, 'Available'],
    'I-FULL': ['2027-01-11', 0, 'Full'], 'I-NOSLOT': ['2027-01-11', 10, 'Available'] });
  assert.equal((await search('?q=TALK'))[0].intakes[0].availability, 'Available');
});
test('AC-306 search reads current seats and changes nothing', async () => {
  const snapshot = async () => (await pool.query("SELECT to_jsonb(ci) value FROM class_intakes ci WHERE intake_code='T-EVE' AND org_id=$1", [fixture.orgId])).rows;
  const before = await snapshot(); await search(); assert.deepEqual(await snapshot(), before);
  await pool.query("UPDATE class_intakes SET occupancy=10 WHERE intake_code='T-EVE' AND org_id=$1", [fixture.orgId]);
  assert.equal((await search('?q=TALK'))[0].intakes[0].availability, 'Full');
  await pool.query("UPDATE class_intakes SET occupancy=6 WHERE intake_code='T-EVE' AND org_id=$1", [fixture.orgId]);
});
test('AC-501 availability is saved, changed, cleared and shown on Lead Details', async () => {
  const item = await lead({ availability_slots: ['weekend_morning', 'weekday_evening'] });
  assert.deepEqual(item.availability_slots, ['weekday_evening', 'weekend_morning']);
  assert.deepEqual((await call(`/api/leads/${item.id}`)).data.availability_slots, ['weekday_evening', 'weekend_morning']);
  const same = await update(item, { availability_slots: ['weekend_morning', 'weekday_evening'] });
  assert.deepEqual([same.status, same.data.version], [200, item.version], 'same slots are not a change');
  const changed = await update(item, { availability_slots: ['weekend_evening'] });
  assert.deepEqual(changed.data.availability_slots, ['weekend_evening']);
  const cleared = await update(item, { availability_slots: [] }, changed.data.version);
  assert.equal(cleared.data.availability_slots, null);
});
test('AC-502 invalid availability is rejected on create and edit', async () => {
  const item = await lead();
  for (const bad of [['x'], ['weekday_evening', 'weekday_evening'], 'weekday_evening', [null]]) {
    const created = await createLead({ availability_slots: bad });
    assert.equal(created.status, 400);
    assert.ok(created.data.details.fieldErrors.availability_slots || Object.keys(created.data.details.fieldErrors).some((key) => key.startsWith('availability_slots')));
    assert.equal((await update(item, { availability_slots: bad })).status, 400);
  }
});
test('AC-503 omitted availability is unchanged on edit and empty on create', async () => {
  assert.equal((await lead({})).availability_slots, null);
  const item = await lead();
  const edited = await update(item, { notes: 'Changed' });
  assert.deepEqual([edited.status, edited.data.availability_slots], [200, EVENING]);
});
test('AC-402 every missing input is identified over HTTP', async () => {
  const expectMissing = async (extra, missing) => {
    const result = await call(`/api/leads/${(await lead(extra)).id}/course-suggestions`);
    assert.deepEqual([result.status, result.data.code], [422, 'INSUFFICIENT_LEARNING_PROFILE']);
    assert.deepEqual(result.data.details, { missing });
  };
  await expectMissing({}, ['course_interest', 'assessed_level', 'availability_slots']);
  await expectMissing({ course_ids: [ids.ielts] }, ['assessed_level', 'availability_slots']);
  await expectMissing({ availability_slots: EVENING }, ['course_interest', 'assessed_level']);
  await expectMissing(undefined, ['assessed_level']); // no completed F04 result
});
test('AC-402 each single missing input, and an unknown level, blocks suggestions', async () => {
  const missing = async (extra, resolveLevel) => {
    try { await suggestCourses(actors.counselorA, (await lead(extra)).id, { resolveLevel }); } catch (error) { return [error.status, error.details.missing]; }
    return null;
  };
  assert.deepEqual(await missing({ availability_slots: EVENING }, B2.resolveLevel), [422, ['course_interest']]);
  assert.deepEqual(await missing({ course_ids: [ids.ielts] }, B2.resolveLevel), [422, ['availability_slots']]);
  assert.deepEqual(await missing(undefined, async () => null), [422, ['assessed_level']]);
  assert.deepEqual(await missing(undefined, async () => 'IELTS 6.5'), [422, ['assessed_level']]);
});
test('AC-403 to AC-407 database candidates are filtered, scored, explained and ordered', async () => {
  const item = await lead({ course_ids: [ids.ielts], availability_slots: EVENING, learning_needs: 'Work English' });
  const result = await suggestCourses(actors.counselorA, item.id, B2);
  assert.deepEqual(result.data.map((row) => [row.intake_code, row.score, row.availability, row.requires_interest]),
    [['I-EVE', 3, 'Available', false], ['I-FULL', 3, 'Full', false], ['T-EVE', 2, 'Available', true]]);
  assert.deepEqual(result.data[2].matches, { goal: false, level: true, schedule: true });
  assert.equal(result.data[0].start_date, '2027-01-11');
  assert.deepEqual(result.profile, { learning_needs: 'Work English', course_ids: [ids.ielts], assessed_level: 'B2', availability_slots: EVENING });
  assert.deepEqual(await suggestCourses(actors.counselorA, item.id, B2), result);
});
test('AC-408 a complete profile without matches returns an empty list', async () => {
  const item = await lead({ course_ids: [ids.none], availability_slots: ['weekday_morning'] });
  assert.deepEqual((await suggestCourses(actors.counselorA, item.id, { resolveLevel: async () => 'C2' })).data, []);
});
test('legacy single-course interest is used when no normalized interest exists', async () => {
  const item = await lead({ availability_slots: EVENING });
  await pool.query('UPDATE leads SET interested_course_id=$1 WHERE id=$2', [ids.ielts, item.id]);
  assert.equal((await suggestCourses(actors.counselorA, item.id, B2)).data[0].matches.goal, true);
});
test('AC-401 scope: owner and team Manager allowed; others and archived Leads are refused', async () => {
  const item = await lead();
  for (const key of ['counselorA', 'manager']) assert.equal((await suggestCourses(actors[key], item.id, B2)).data.length, 3);
  await assert.rejects(suggestCourses(actors.counselorB, item.id, B2), { status: 404 });
  await assert.rejects(suggestCourses(actors.admin, item.id, B2), { status: 403 });
  await assert.rejects(suggestCourses({ ...actors.manager, teamId: fixture.teams[1], id: randomUUID() }, item.id, B2), { status: 404 });
  await assert.rejects(suggestCourses({ ...actors.manager, orgId: other.orgId }, item.id, B2), { status: 404 });
  const path = `/api/leads/${item.id}/course-suggestions`;
  assert.equal((await call(path, 'counselorB')).status, 404);
  assert.equal((await call(path, 'admin')).status, 403);
  assert.equal((await http.request(path)).status, 401);
  assert.equal((await call('/api/leads/not-a-uuid/course-suggestions')).status, 400);
  await pool.query('UPDATE leads SET owner_id=$1 WHERE id=$2', [fixture.users.counselorB.id, item.id]);
  await assert.rejects(suggestCourses(actors.counselorA, item.id, B2), { status: 404 }, 'former owner loses access');
  await pool.query('UPDATE leads SET owner_id=$1,archived_at=now(),archived_by=$2 WHERE id=$3',
    [fixture.users.counselorA.id, fixture.users.manager.id, item.id]);
  await assert.rejects(suggestCourses(actors.counselorA, item.id, B2), { status: 404 });
});
test('AC-401 scope follows the Lead team: a Lead without a team is refused', async () => {
  const item = await lead();
  await pool.query('UPDATE leads SET team_id=NULL WHERE id=$1', [item.id]);
  for (const key of ['counselorA', 'manager']) await assert.rejects(suggestCourses(actors[key], item.id, B2), { status: 404 });
});
test('T021 suggestions use the latest completed F04 result and accept only a CEFR level', async () => {
  const item = await lead();
  const path = `/api/leads/${item.id}/course-suggestions`;
  let hoursAgo = 100;
  const appointment = async (status = 'scheduled', type = 'placement_test') => (await pool.query(`INSERT INTO appointments
      (org_id,lead_id,owner_id,title,scheduled_at,ends_at,status,created_by,appointment_type)
    VALUES ($1,$2,$3,'Synthetic assessment',now()-make_interval(hours=>$4::int),now()-make_interval(hours=>$4::int-1),$5,$3,$6) RETURNING id`,
  [fixture.orgId, item.id, fixture.users.counselorA.id, hoursAgo -= 10, status, type])).rows[0].id;
  const result = (appointmentId, level) => pool.query(`INSERT INTO trial_results
      (org_id,lead_id,appointment_id,score_value,recommended_level,created_by,updated_by) VALUES ($1,$2,$3,50,$4,$5,$5)`,
  [fixture.orgId, item.id, appointmentId, level, fixture.users.counselorA.id]);
  const expectLevel = async (level) => {
    const response = await call(path);
    if (level === null) {
      assert.deepEqual([response.status, response.data.details], [422, { missing: ['assessed_level'] }]);
      return;
    }
    assert.equal(response.status, 200, JSON.stringify(response.data));
    assert.equal(response.data.profile.assessed_level, level);
    assert.deepEqual(response.data.data.map((row) => [row.intake_code, row.score, row.matches.level]).slice(0, 2),
      level === 'B2' ? [['I-EVE', 3, true], ['I-FULL', 3, true]] : [['I-EVE', 2, false], ['I-FULL', 2, false]]);
  };

  await expectLevel(null);
  const recorded = await call(`/api/leads/${item.id}/appointments/${await appointment()}/result`, 'counselorA',
    { method: 'POST', body: { score_value: 80, recommended_level: ' b2 ' } });
  assert.equal(recorded.status, 201, JSON.stringify(recorded.data));
  await expectLevel('B2');
  await appointment(); // a later scheduled appointment without a result changes nothing
  await result(await appointment('cancelled'), 'A1');
  await expectLevel('B2');
  await result(await appointment('completed', 'trial_class'), 'C1');
  await expectLevel('C1');
  await result(await appointment('completed'), 'IELTS 6.5');
  await expectLevel(null); // the latest result is not CEFR; the older C1 is not reused
});
test('AC-409 suggestions change no row in any affected table', async () => {
  const item = await lead();
  const snapshot = async () => {
    const result = {};
    for (const table of ['leads', 'lead_courses', 'courses', 'class_intakes', 'registrations', 'lead_stage_history', 'audit_logs', 'activities']) {
      result[table] = (await pool.query(`SELECT to_jsonb(t) value FROM ${table} t WHERE org_id=$1 ORDER BY to_jsonb(t)::text`, [fixture.orgId])).rows;
    }
    return result;
  };
  const before = await snapshot();
  await suggestCourses(actors.counselorA, item.id, B2);
  assert.deepEqual(await snapshot(), before);
  await assert.rejects(suggestCourses(actors.counselorA, item.id, { resolveLevel: (client) => client.query("UPDATE leads SET notes='x'") }), { code: '25006' });
});
test('AC-407 a suggestion needing an interest can be enrolled after the interest is added', async () => {
  const item = await lead();
  const target = (await suggestCourses(actors.counselorA, item.id, B2)).data.find((row) => row.requires_interest);
  let current = item;
  for (const stage of ['contacted', 'consulting']) current = (await call(`/api/leads/${item.id}/stage`, 'counselorA', { method: 'PATCH', body: { stage, expected_version: current.version } })).data;
  assert.equal((await call(`/api/leads/${item.id}/convert`, 'counselorA', { method: 'POST', body: { student: { full_name: 'Synthetic' } } })).status, 201);
  const enroll = () => call(`/api/leads/${item.id}/registrations`, 'counselorA', { method: 'POST', body: { class_intake_id: target.intake_id } });
  assert.equal((await enroll()).status, 400);
  current = (await call(`/api/leads/${item.id}`)).data;
  assert.equal((await update(current, { course_ids: [ids.ielts, target.course_id] })).status, 200);
  assert.equal((await enroll()).status, 201);
});
