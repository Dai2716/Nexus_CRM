import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

process.env.TZ = 'Asia/Ho_Chi_Minh';
let fixture; let other; let http; let tokens; let course;

test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool); other = await staffFixture(pool);
  http = await requestApp();
  tokens = {};
  for (const role of ['admin', 'manager', 'counselorA', 'counselorB']) tokens[role] = await loginFixture(http, fixture, role);
  tokens.foreign = await loginFixture(http, other, 'manager');
  course = (await pool.query("INSERT INTO courses(org_id,code,name) VALUES ($1,'F07','F07 course') RETURNING id", [fixture.orgId])).rows[0].id;
});
test.after(async () => {
  try {
    if (http) await http.close();
    if (fixture) await fixture.cleanup();
    if (other) await other.cleanup();
  } finally { await pool.end(); }
});

const call = (method, path, body, role = 'counselorA') => http.request(path, { method, token: tokens[role], ...(body ? { body } : {}) });
const good = (result, status = 201) => { assert.equal(result.status, status, JSON.stringify(result.data)); return result.data; };
const one = async (sql, params) => (await pool.query(sql, params)).rows[0];
async function newLead(extra = {}, role = 'counselorA') {
  let lead = good(await call('POST', '/api/leads', { full_name: 'Synthetic F07', email: `${randomUUID()}@example.test`, source: 'Website', course_ids: [course], ...extra }, role));
  for (const stage of ['contacted', 'consulting']) lead = good(await call('PATCH', `/api/leads/${lead.id}/stage`, { stage, expected_version: lead.version }, role), 200);
  return lead;
}
async function convert(lead, body = {}, role = 'counselorA') {
  return good(await call('POST', `/api/leads/${lead.id}/convert`, { student: { full_name: lead.full_name }, ...body }, role)).student;
}
async function converted(role) { const lead = await newLead({}, role); return { lead, student: await convert(lead, {}, role) }; }
const intake = async (extra = {}) => good(await call('POST', '/api/class-intakes', { course_id: course, intake_code: randomUUID(), start_date: '2027-01-11',
  end_date: '2027-04-05', schedule: 'Mon', schedule_slots: ['weekday_evening'], capacity: 5, ...extra }, 'manager'));
const enroll = (lead, target, role) => call('POST', `/api/leads/${lead.id}/registrations`, { class_intake_id: target.id }, role);
const cancel = (id, body = { reason: 'Synthetic reason' }, role = 'manager') => call('PATCH', `/api/registrations/${id}/cancel`, body, role);
const seats = async (id) => {
  const row = await one(`SELECT occupancy,(SELECT count(*)::int FROM registrations WHERE class_intake_id=$1 AND status='active') active
    FROM class_intakes WHERE id=$1`, [id]);
  assert.equal(row.occupancy, row.active, 'occupancy equals active registrations');
  return row.occupancy;
};
async function failing(table, run) {
  const name = `f07_fail_${randomUUID().replaceAll('-', '')}`;
  await pool.query(`CREATE FUNCTION ${name}() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic failure'; END $$`);
  await pool.query(`CREATE TRIGGER ${name} BEFORE INSERT ON ${table} FOR EACH ROW EXECUTE FUNCTION ${name}()`);
  try { await run(); } finally {
    await pool.query(`DROP TRIGGER ${name} ON ${table}`);
    await pool.query(`DROP FUNCTION ${name}()`);
  }
}

test('F07/UC-002 concurrent requests for the last seat enroll exactly one student', async () => {
  const target = await intake({ capacity: 1 }); const items = [];
  for (let index = 0; index < 4; index += 1) items.push(await converted());
  const results = await Promise.all(items.map(({ lead }) => enroll(lead, target)));
  assert.deepEqual(results.map((item) => item.status).sort(), [201, 409, 409, 409]);
  for (const item of results.filter((result) => result.status === 409)) assert.equal(item.data.code, 'CLASS_INTAKE_FULL');
  assert.equal(await seats(target.id), 1);
});
test('F07/UC-002 concurrent duplicate enrollment creates one registration', async () => {
  const target = await intake(); const { lead } = await converted();
  const results = await Promise.all([enroll(lead, target), enroll(lead, target)]);
  assert.deepEqual(results.map((item) => item.status).sort(), [201, 409]);
  assert.equal(results.find((item) => item.status === 409).data.code, 'DUPLICATE_ACTIVE_REGISTRATION');
  assert.equal(await seats(target.id), 1);
});
test('F07/UC-002 6.1 a full class reports its capacity details', async () => {
  const target = await intake({ capacity: 1 }); const first = await converted(); const second = await converted();
  good(await enroll(first.lead, target));
  assert.deepEqual((await enroll(second.lead, target)).data.details, { capacity: 1, occupancy: 1 });
});
test('F07/UC-002 6.3 closed/cancelled intakes, inactive Students and Lost Leads are refused', async () => {
  for (const status of ['closed', 'cancelled']) {
    const target = await intake(); good(await call('PATCH', `/api/class-intakes/${target.id}`, { expected_version: 1, status }, 'manager'), 200);
    const { lead } = await converted(); assert.equal((await enroll(lead, target)).data.code, 'CLASS_INTAKE_UNAVAILABLE');
  }
  const target = await intake(); const inactive = await converted();
  await pool.query("UPDATE students SET status='paused' WHERE id=$1", [inactive.student.id]);
  assert.equal((await enroll(inactive.lead, target)).data.code, 'STUDENT_NOT_ACTIVE');
  const lost = await converted(); await pool.query("UPDATE leads SET status='lost' WHERE id=$1", [lost.lead.id]);
  assert.equal((await enroll(lost.lead, target)).status, 409);
  assert.equal(await seats(target.id), 0);
});
test('F07/UC-002 an Enrolled Lead can join a second intake without repeated stage history', async () => {
  const { lead } = await converted(); good(await enroll(lead, await intake())); good(await enroll(lead, await intake()));
  assert.equal((await one("SELECT count(*)::int n FROM lead_stage_history WHERE lead_id=$1 AND to_stage='enrolled'", [lead.id])).n, 1);
});
test('F07/UC-002 hiding a course does not block its existing intake', async () => {
  const target = await intake(); const { lead } = await converted();
  await pool.query("UPDATE courses SET status='closed' WHERE id=$1", [course]);
  try { good(await enroll(lead, target)); } finally { await pool.query("UPDATE courses SET status='open' WHERE id=$1", [course]); }
});
test('F07/UC-002 6.4 history or audit failure rolls back every enrollment write', async () => {
  const target = await intake(); const { lead } = await converted();
  const before = await one('SELECT status,version FROM leads WHERE id=$1', [lead.id]);
  for (const table of ['audit_logs', 'lead_stage_history']) await failing(table, async () => assert.equal((await enroll(lead, target)).status, 500));
  assert.deepEqual(await one('SELECT status,version FROM leads WHERE id=$1', [lead.id]), before);
  assert.equal(await seats(target.id), 0);
});
test('F07/UC-002 enrollment enforces Lead scope', async () => {
  const target = await intake(); const { lead } = await converted();
  assert.equal((await enroll(lead, target, 'counselorB')).status, 404);
  assert.equal((await enroll(lead, target, 'foreign')).status, 404);
  assert.equal((await enroll(lead, target, 'admin')).status, 403);
  good(await enroll(lead, target, 'manager'));
});
test('F07/UC-003 concurrent cancellation releases exactly one seat', async () => {
  const target = await intake(); const a = await converted(); const b = await converted();
  const { registration } = good(await enroll(a.lead, target)); good(await enroll(b.lead, target));
  const results = await Promise.all([cancel(registration.id), cancel(registration.id)]);
  assert.deepEqual(results.map((item) => item.status).sort(), [200, 409]);
  assert.equal(results.find((item) => item.status === 409).data.code, 'REGISTRATION_ALREADY_CANCELLED');
  assert.equal(await seats(target.id), 1);
  assert.equal((await one('SELECT status FROM leads WHERE id=$1', [a.lead.id])).status, 'enrolled');
});
test('F07/UC-003 cancel, concurrent enroll and re-enroll keep seats consistent', async () => {
  const target = await intake({ capacity: 1 }); const a = await converted(); const b = await converted();
  const { registration } = good(await enroll(a.lead, target));
  const [cancelled, competing] = await Promise.all([cancel(registration.id), enroll(b.lead, target)]);
  assert.equal(cancelled.status, 200); assert.ok([201, 409].includes(competing.status));
  const count = await seats(target.id); assert.equal(count, competing.status === 201 ? 1 : 0);
  if (!count) good(await enroll(a.lead, target));
});
test('F07/UC-003 reason, scope and audit rollback', async () => {
  const target = await intake(); const { lead } = await converted(); const { registration } = good(await enroll(lead, target));
  for (const body of [{}, { reason: '' }, { reason: '   ' }]) assert.equal((await cancel(registration.id, body)).status, 400);
  assert.equal((await cancel(registration.id, undefined, 'foreign')).status, 404);
  for (const role of ['counselorA', 'admin']) assert.equal((await cancel(registration.id, undefined, role)).status, 403);
  await failing('audit_logs', async () => assert.equal((await cancel(registration.id)).status, 500));
  assert.equal(await seats(target.id), 1);
  good(await cancel(registration.id, { reason: ' Moved ', note: 'Synthetic note' }), 200);
  const saved = await one('SELECT * FROM registrations WHERE id=$1', [registration.id]);
  assert.deepEqual([saved.status, saved.cancellation_reason, saved.cancelled_by], ['cancelled', 'Moved', fixture.users.manager.id]);
  assert.equal((await one("SELECT changes FROM audit_logs WHERE entity_id=$1 AND action='cancel'", [registration.id])).changes.note, 'Synthetic note');
});
test('DATE enrollment and registration dates do not shift in UTC+7', async () => {
  const target = await intake(); const { lead, student } = await converted();
  const result = good(await enroll(lead, target));
  assert.equal(result.intake.start_date, '2027-01-11');
  const [listed] = good(await call('GET', `/api/registrations?studentId=${student.id}`), 200).data;
  assert.deepEqual([listed.start_date, listed.end_date], ['2027-01-11', '2027-04-05']);
  const cancelled = good(await cancel(result.registration.id), 200);
  assert.equal(cancelled.intake.start_date, '2027-01-11');
});
test('DATE Lead and Student dates of birth do not shift in UTC+7', async () => {
  const lead = await newLead({ dob: '2010-05-20' });
  const detail = good(await call('GET', `/api/leads/${lead.id}`), 200);
  assert.equal(String(detail.dob).slice(0, 10), '2010-05-20');
  // The conversion form sends back exactly the prefilled value.
  const student = await convert(lead, { student: { full_name: 'Synthetic', dob: String(detail.dob).slice(0, 10) } });
  assert.equal((await one('SELECT dob::text dob FROM students WHERE id=$1', [student.id])).dob, '2010-05-20');
  assert.equal(good(await call('GET', `/api/students/${student.id}`), 200).dob, '2010-05-20');
});
test('SCOPE Guardians of out-of-scope Students are not disclosed or changed', async () => {
  const lead = await newLead(); const name = `Guardian ${randomUUID()}`;
  const student = await convert(lead, { guardian: { full_name: name, email: 'private@example.test' } });
  const { guardian_id: id } = await one('SELECT guardian_id FROM student_guardians WHERE student_id=$1', [student.id]);
  const list = async (role) => good(await call('GET', `/api/guardians?q=${encodeURIComponent(name)}`, undefined, role), 200);
  for (const role of ['counselorA', 'manager', 'admin']) assert.equal((await list(role)).total, 1, role);
  assert.equal((await list('counselorB')).total, 0);
  assert.equal((await call('GET', `/api/guardians/${id}`, undefined, 'counselorB')).status, 404);
  assert.equal((await call('PATCH', `/api/guardians/${id}`, { full_name: 'Changed' }, 'counselorB')).status, 404);
  const mine = await converted('counselorB');
  assert.equal((await call('POST', `/api/students/${mine.student.id}/guardians`, { guardianId: id }, 'counselorB')).status, 404);
  assert.equal((await one('SELECT full_name FROM guardians WHERE id=$1', [id])).full_name, name);
  good(await call('PATCH', `/api/guardians/${id}`, { note: 'ok' }), 200);
});
test('SCOPE a Student cannot be assigned to an owner outside the actor scope', async () => {
  const { student } = await converted();
  for (const [role, owner] of [['counselorA', fixture.users.counselorB.id], ['manager', fixture.users.counselorB.id], ['counselorA', other.users.counselorA.id]]) {
    assert.equal((await call('PATCH', `/api/students/${student.id}`, { owner_id: owner }, role)).status, 403, `patch ${role}`);
    assert.equal((await call('POST', '/api/students', { full_name: 'Synthetic', owner_id: owner }, role)).status, 403, `post ${role}`);
  }
  assert.equal((await one('SELECT owner_id FROM students WHERE id=$1', [student.id])).owner_id, fixture.users.counselorA.id);
  good(await call('PATCH', `/api/students/${student.id}`, { owner_id: fixture.users.counselorA.id, school: 'S' }), 200);
});
test('HISTORY a converted or registered Student cannot be hard-deleted', async () => {
  const { lead, student } = await converted();
  const result = await call('DELETE', `/api/students/${student.id}`, undefined, 'manager');
  assert.deepEqual([result.status, result.data?.code], [409, 'STUDENT_HISTORY_EXISTS']);
  assert.equal((await one('SELECT converted_student_id id FROM leads WHERE id=$1', [lead.id])).id, student.id);
});
test('HISTORY a Guardian linked to a Student cannot be deleted; an unlinked one can', async () => {
  const student = await convert(await newLead(), { guardian: { full_name: 'Synthetic linked Guardian' } });
  const { guardian_id: id } = await one('SELECT guardian_id FROM student_guardians WHERE student_id=$1', [student.id]);
  const result = await call('DELETE', `/api/guardians/${id}`, undefined, 'manager');
  assert.deepEqual([result.status, result.data?.code], [409, 'GUARDIAN_LINKED']);
  const unlinked = good(await call('POST', '/api/guardians', { full_name: 'Synthetic unlinked Guardian' }));
  assert.equal((await call('DELETE', `/api/guardians/${unlinked.id}`, undefined, 'manager')).status, 204);
  const free = good(await call('POST', '/api/students', { full_name: 'Synthetic unconverted Student' }));
  assert.equal((await call('DELETE', `/api/students/${free.id}`, undefined, 'manager')).status, 204);
});
