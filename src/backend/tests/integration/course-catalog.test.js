import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

// Reproduce the deployment timezone, where pg DATE -> JS Date -> JSON moves back one day.
process.env.TZ = 'Asia/Ho_Chi_Minh';
let fixture; let other; let http; let tokens;

test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool);
  other = await staffFixture(pool);
  http = await requestApp();
  tokens = { admin: await loginFixture(http, fixture, 'admin'), manager: await loginFixture(http, fixture, 'manager'),
    counselor: await loginFixture(http, fixture, 'counselorA'), otherManager: await loginFixture(http, other, 'manager') };
});
test.after(async () => {
  try {
    if (http) await http.close();
    if (fixture) await fixture.cleanup();
    if (other) await other.cleanup();
  } finally { await pool.end(); }
});

const courseBody = (extra = {}) => ({ code: `C-${randomUUID()}`, name: 'English B2', program: 'General English',
  curriculum: 'Synthetic curriculum', level: 'B2', duration_weeks: 12, tuition: 3000000, ...extra });
const intakeBody = (courseId, extra = {}) => ({ course_id: courseId, intake_code: `I-${randomUUID()}`,
  start_date: '2027-01-11', end_date: '2027-04-05', schedule: 'Mon 18:00-20:00',
  schedule_slots: ['weekday_evening'], capacity: 10, ...extra });
const post = (path, body, token = tokens.manager) => http.request(path, { method: 'POST', token, body });
const patch = (path, body, token = tokens.manager) => http.request(path, { method: 'PATCH', token, body });
const get = (path, token = tokens.manager) => http.request(path, { token });
async function make(path, body) {
  const result = await post(path, body);
  assert.equal(result.status, 201, JSON.stringify(result.data));
  return result.data;
}
const makeCourse = (extra) => make('/api/courses', courseBody(extra));
const makeIntake = (courseId, extra) => make('/api/class-intakes', intakeBody(courseId, extra));
const row = async (table, id) => (await pool.query(`SELECT * FROM ${table} WHERE id=$1`, [id])).rows[0];
const audits = async (id) => (await pool.query(
  'SELECT action FROM audit_logs WHERE entity_id::text=$1 ORDER BY created_at', [id])).rows.map((item) => item.action);

// Make only this entity type's audit insert fail, to observe real transaction rollback.
async function withFailingAudit(entityType, run) {
  const name = `f05_fail_${randomUUID().replaceAll('-', '')}`;
  await pool.query(`CREATE FUNCTION ${name}() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN IF NEW.entity_type='${entityType}' THEN RAISE EXCEPTION 'synthetic audit failure'; END IF; RETURN NEW; END $$`);
  await pool.query(`CREATE TRIGGER ${name} BEFORE INSERT ON audit_logs FOR EACH ROW EXECUTE FUNCTION ${name}()`);
  try { await run(); } finally {
    await pool.query(`DROP TRIGGER IF EXISTS ${name} ON audit_logs`);
    await pool.query(`DROP FUNCTION IF EXISTS ${name}()`);
  }
}

test('AC-101 create and edit return all attributes and write audit', async () => {
  const body = courseBody();
  const course = await make('/api/courses', body);
  for (const [key, value] of Object.entries(body)) assert.equal(course[key], value, key);
  assert.equal(course.status, 'open');
  const edited = await patch(`/api/courses/${course.id}`, { expected_version: 1, tuition: 0 });
  assert.equal(edited.status, 200);
  assert.equal(edited.data.tuition, 0);
  assert.equal(edited.data.version, 2);
  assert.deepEqual(await audits(course.id), ['create', 'update']);
});

test('AC-102 invalid course input returns field errors and saves nothing', async () => {
  for (const [field, value] of [['code', ' '], ['name', ''], ['program', ' '], ['curriculum', ''], ['level', 'B3'],
    ['duration_weeks', 0], ['duration_weeks', 1.5], ['tuition', -1], ['status', 'draft']]) {
    const body = courseBody({ [field]: value });
    const result = await post('/api/courses', body);
    assert.equal(result.status, 400, `${field}=${value}`);
    assert.ok(result.data.details.fieldErrors[field], field);
    assert.equal((await pool.query('SELECT 1 FROM courses WHERE code=$1', [body.code])).rowCount, 0);
  }
  assert.equal((await post('/api/courses', courseBody({ org_id: other.orgId }))).status, 400);
});

test('AC-103 duplicate code is rejected on create and edit, but codes are per organization', async () => {
  const first = await makeCourse(); const second = await makeCourse();
  const duplicate = await post('/api/courses', courseBody({ code: first.code }));
  assert.deepEqual([duplicate.status, duplicate.data.code], [409, 'DUPLICATE_COURSE_CODE']);
  const edited = await patch(`/api/courses/${second.id}`, { expected_version: 1, code: first.code });
  assert.deepEqual([edited.status, edited.data.code], [409, 'DUPLICATE_COURSE_CODE']);
  assert.equal((await post('/api/courses', courseBody({ code: first.code }), tokens.otherManager)).status, 201);
});

test('AC-104 stale and concurrent edits cannot overwrite each other', async () => {
  const course = await makeCourse();
  const results = await Promise.all(['One', 'Two'].map((name) =>
    patch(`/api/courses/${course.id}`, { expected_version: 1, name })));
  assert.deepEqual(results.map((item) => item.status).sort(), [200, 409]);
  assert.equal(results.find((item) => item.status === 409).data.code, 'STALE_COURSE_VERSION');
  assert.equal((await row('courses', course.id)).version, 2);
});

test('AC-105 hiding needs confirmation only with current intakes and preserves them', async () => {
  const empty = await makeCourse();
  assert.equal((await patch(`/api/courses/${empty.id}`, { expected_version: 1, status: 'closed' })).status, 200);
  const course = await makeCourse(); const intake = await makeIntake(course.id);
  const refused = await patch(`/api/courses/${course.id}`, { expected_version: 1, status: 'closed' });
  assert.deepEqual([refused.status, refused.data.code], [409, 'HIDE_CONFIRMATION_REQUIRED']);
  assert.deepEqual(refused.data.details, { affected_intakes: 1 });
  assert.equal((await row('courses', course.id)).status, 'open');
  const before = await row('class_intakes', intake.id);
  assert.equal((await patch(`/api/courses/${course.id}`, { expected_version: 1, status: 'closed', confirm_hide: true })).status, 200);
  assert.deepEqual(await row('class_intakes', intake.id), before);
});

test('AC-106 only Managers write, nobody deletes, and other organizations are isolated', async () => {
  const course = await makeCourse();
  for (const token of [tokens.admin, tokens.counselor]) {
    assert.equal((await post('/api/courses', courseBody(), token)).status, 403);
    assert.equal((await patch(`/api/courses/${course.id}`, { expected_version: 1, name: 'X' }, token)).status, 403);
    assert.equal((await get(`/api/courses/${course.id}`, token)).status, 200);
  }
  for (const token of [tokens.admin, tokens.manager, tokens.counselor]) {
    assert.equal((await http.request(`/api/courses/${course.id}`, { method: 'DELETE', token })).status, 405);
  }
  assert.equal((await get(`/api/courses/${course.id}`, tokens.otherManager)).status, 404);
  assert.equal((await patch(`/api/courses/${course.id}`, { expected_version: 1, name: 'X' }, tokens.otherManager)).status, 404);
  assert.equal((await row('courses', course.id)).name, course.name);
  assert.equal((await http.request('/api/courses')).status, 401);
});

test('catalog list filters, paginates, treats wildcards literally and hides closed courses from readers', async () => {
  const marker = `m${randomUUID().slice(0, 8)}`;
  for (const status of ['open', 'open', 'closed']) await makeCourse({ name: `${marker} 100%`, status });
  const page = await get(`/api/courses?q=${marker}&limit=2`);
  assert.deepEqual([page.data.total, page.data.data.length, page.data.limit], [3, 2, 2]);
  assert.equal((await get(`/api/courses?q=${marker}&limit=2&page=2`)).data.data.length, 1);
  for (const token of [tokens.admin, tokens.counselor]) assert.equal((await get(`/api/courses?q=${marker}`, token)).data.total, 2);
  const closed = (await get(`/api/courses?q=${marker}&status=closed`)).data.data;
  assert.equal(closed.length, 1);
  assert.equal((await get(`/api/courses/${closed[0].id}`, tokens.counselor)).status, 404);
  assert.equal((await get(`/api/courses?q=${encodeURIComponent(`${marker}%100`)}`)).data.total, 0);
  for (const bad of ['limit=101', 'page=0', 'status=x', 'unknown=1']) assert.equal((await get(`/api/courses?${bad}`)).status, 400, bad);
  assert.equal((await get('/api/courses/not-a-uuid')).status, 400);
});

test('AC-107 audit failure rolls back course create and edit', async () => {
  const course = await makeCourse(); const body = courseBody();
  await withFailingAudit('course', async () => {
    assert.equal((await post('/api/courses', body)).status, 500);
    assert.equal((await patch(`/api/courses/${course.id}`, { expected_version: 1, name: 'Changed' })).status, 500);
  });
  assert.equal((await pool.query('SELECT 1 FROM courses WHERE code=$1', [body.code])).rowCount, 0);
  const saved = await row('courses', course.id);
  assert.deepEqual([saved.name, saved.version], [course.name, 1]);
});

test('AC-201 create intake keeps exact dates, normalizes slots and writes audit', async () => {
  assert.equal(new Date(2027, 0, 11).toISOString().slice(0, 10), '2027-01-10', 'test must run in a UTC+ timezone');
  const course = await makeCourse();
  const intake = await makeIntake(course.id, { schedule_slots: ['weekend_morning', 'weekday_evening'] });
  assert.deepEqual([intake.start_date, intake.end_date, intake.status, intake.occupancy], ['2027-01-11', '2027-04-05', 'upcoming', 0]);
  assert.deepEqual(intake.schedule_slots, ['weekday_evening', 'weekend_morning']);
  assert.deepEqual(await audits(intake.id), ['create']);
  const [listed] = (await get(`/api/class-intakes?courseId=${course.id}`)).data.data;
  assert.deepEqual([listed.start_date, listed.end_date], ['2027-01-11', '2027-04-05']);
  const duplicate = await post('/api/class-intakes', intakeBody(course.id, { intake_code: intake.intake_code }));
  assert.deepEqual([duplicate.status, duplicate.data.code], [409, 'DUPLICATE_INTAKE_CODE']);
});

test('AC-202 invalid intake input is rejected on create and edit', async () => {
  const course = await makeCourse(); const intake = await makeIntake(course.id);
  for (const extra of [{ end_date: '2027-01-11' }, { end_date: '2027-01-10' }, { start_date: '2027-02-30' }, { start_date: '' },
    { capacity: 0 }, { schedule: ' ' }, { schedule_slots: [] }, { schedule_slots: undefined },
    { schedule_slots: ['midnight'] }, { schedule_slots: ['weekday_evening', 'weekday_evening'] }]) {
    assert.equal((await post('/api/class-intakes', intakeBody(course.id, extra))).status, 400, JSON.stringify(extra));
  }
  for (const extra of [{ end_date: '2027-01-11' }, { start_date: '2027-04-05' }, { capacity: 0 }, { schedule_slots: [] }, {}]) {
    assert.equal((await patch(`/api/class-intakes/${intake.id}`, { expected_version: 1, ...extra })).status, 400, JSON.stringify(extra));
  }
  assert.equal((await row('class_intakes', intake.id)).version, 1);
  // One day after the start is the earliest valid end; this fails if stored dates shift by timezone.
  const edge = await patch(`/api/class-intakes/${intake.id}`, { expected_version: 1, end_date: '2027-01-12' });
  assert.deepEqual([edge.status, edge.data.start_date, edge.data.end_date], [200, '2027-01-11', '2027-01-12']);
});

test('AC-203 hidden, missing and foreign courses cannot receive intakes', async () => {
  const hidden = await makeCourse({ status: 'closed' });
  const foreign = (await post('/api/courses', courseBody(), tokens.otherManager)).data;
  for (const id of [hidden.id, randomUUID(), foreign.id]) assert.equal((await post('/api/class-intakes', intakeBody(id))).status, 400);
});

test('AC-105/AC-203 concurrent hide and intake creation never hides unseen intakes', async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const course = await makeCourse();
    const [hide, create] = await Promise.all([patch(`/api/courses/${course.id}`, { expected_version: 1, status: 'closed' }),
      post('/api/class-intakes', intakeBody(course.id))]);
    assert.deepEqual([[200, 400], [409, 201]].find(([a]) => a === hide.status), [hide.status, create.status]);
  }
});

test('AC-204 capacity can equal but not go below occupancy', async () => {
  const course = await makeCourse(); const intake = await makeIntake(course.id);
  await pool.query('UPDATE class_intakes SET occupancy=3 WHERE id=$1', [intake.id]);
  const low = await patch(`/api/class-intakes/${intake.id}`, { expected_version: 1, capacity: 2 });
  assert.deepEqual([low.status, low.data.code], [409, 'CAPACITY_BELOW_OCCUPANCY']);
  assert.deepEqual(low.data.details, { occupancy: 3, capacity: 2 });
  assert.equal((await row('class_intakes', intake.id)).capacity, 10);
  const cancel = await patch(`/api/class-intakes/${intake.id}`, { expected_version: 1, status: 'cancelled' });
  assert.deepEqual([cancel.status, cancel.data.code], [409, 'ACTIVE_REGISTRATIONS_EXIST']);
  assert.equal((await patch(`/api/class-intakes/${intake.id}`, { expected_version: 1, capacity: 3 })).status, 200);
});

test('AC-205 concurrent intake edits return an intake-specific stale error', async () => {
  const intake = await makeIntake((await makeCourse()).id);
  const results = await Promise.all([11, 12].map((capacity) => patch(`/api/class-intakes/${intake.id}`, { expected_version: 1, capacity })));
  assert.deepEqual(results.map((item) => item.status).sort(), [200, 409]);
  assert.equal(results.find((item) => item.status === 409).data.code, 'STALE_INTAKE_VERSION');
});

test('AC-206 Managers list every status; Counselors see current intakes only', async () => {
  const course = await makeCourse();
  for (const status of ['upcoming', 'active', 'closed', 'cancelled']) {
    const intake = await makeIntake(course.id);
    if (status !== 'upcoming') assert.equal((await patch(`/api/class-intakes/${intake.id}`, { expected_version: 1, status })).status, 200);
  }
  const list = async (query, token) => (await get(`/api/class-intakes?courseId=${course.id}${query}`, token)).data.data.map((item) => item.status).sort();
  assert.deepEqual(await list('&status=all'), ['active', 'cancelled', 'closed', 'upcoming']);
  assert.deepEqual(await list('&status=closed'), ['closed']);
  assert.deepEqual(await list(''), ['active', 'upcoming']);
  assert.deepEqual(await list('', tokens.counselor), ['active', 'upcoming']);
  assert.equal((await get('/api/class-intakes?status=all', tokens.counselor)).status, 403);
  assert.equal((await get('/api/class-intakes?status=x')).status, 400);
});

test('AC-207 non-Managers cannot write intakes, nobody deletes, organizations are isolated', async () => {
  const course = await makeCourse(); const intake = await makeIntake(course.id);
  for (const token of [tokens.admin, tokens.counselor]) {
    assert.equal((await post('/api/class-intakes', intakeBody(course.id), token)).status, 403);
    assert.equal((await patch(`/api/class-intakes/${intake.id}`, { expected_version: 1, capacity: 5 }, token)).status, 403);
  }
  assert.equal((await http.request(`/api/class-intakes/${intake.id}`, { method: 'DELETE', token: tokens.manager })).status, 405);
  assert.equal((await patch(`/api/class-intakes/${intake.id}`, { expected_version: 1, capacity: 5 }, tokens.otherManager)).status, 404);
  assert.equal((await row('class_intakes', intake.id)).capacity, 10);
});

test('AC-208 audit failure rolls back intake create and edit', async () => {
  const course = await makeCourse(); const intake = await makeIntake(course.id); const body = intakeBody(course.id);
  await withFailingAudit('class_intake', async () => {
    assert.equal((await post('/api/class-intakes', body)).status, 500);
    assert.equal((await patch(`/api/class-intakes/${intake.id}`, { expected_version: 1, capacity: 5 })).status, 500);
  });
  assert.equal((await pool.query('SELECT 1 FROM class_intakes WHERE intake_code=$1', [body.intake_code])).rowCount, 0);
  const saved = await row('class_intakes', intake.id);
  assert.deepEqual([saved.capacity, saved.version], [10, 1]);
});
