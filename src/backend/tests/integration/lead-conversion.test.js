import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

let fixture;
let otherOrg;
let http;
let tokens;

test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool);
  otherOrg = await staffFixture(pool);
  http = await requestApp();
  tokens = {};
  for (const role of ['admin', 'manager', 'counselorA', 'counselorB']) {
    tokens[role] = await loginFixture(http, fixture, role);
  }
  tokens.otherOrg = await loginFixture(http, otherOrg, 'counselorA');
});

test.after(async () => {
  try {
    if (http) await http.close();
    if (fixture) await fixture.cleanup();
    if (otherOrg) await otherOrg.cleanup();
  } finally { await pool.end(); }
});

async function createLead({ consulting = true, courseIds = [] } = {}) {
  const created = await http.request('/api/leads', {
    method: 'POST', token: tokens.counselorA,
    body: { full_name: `Ly Conversion ${randomUUID()}`, email: `${randomUUID()}@example.test`,
      source: 'Walk-in', course_ids: courseIds },
  });
  assert.equal(created.status, 201, JSON.stringify(created.data));
  let lead = created.data;
  if (consulting) for (const stage of ['contacted', 'consulting']) {
    const moved = await http.request(`/api/leads/${lead.id}/stage`, {
      method: 'PATCH', token: tokens.counselorA, body: { stage, expected_version: lead.version },
    });
    assert.equal(moved.status, 200, JSON.stringify(moved.data));
    lead = moved.data;
  }
  return lead;
}

function conversion(lead, guardian) {
  return { student: { full_name: lead.full_name, email: lead.email },
    ...(guardian === undefined ? {} : { guardian }) };
}

function convert(lead, body = conversion(lead), token = tokens.counselorA) {
  return http.request(`/api/leads/${lead.id}/convert`, { method: 'POST', token, body });
}

test('F07/UC-001: optional Guardian, persisted student link and unchanged Lead stage', async () => {
  const lead = await createLead();
  const saved = await convert(lead);
  assert.equal(saved.status, 201, JSON.stringify(saved.data));
  const studentId = saved.data.student.id;
  const detail = await http.request(`/api/leads/${lead.id}`, { token: tokens.counselorA });
  assert.equal(detail.status, 200);
  assert.equal(detail.data.converted_student_id, studentId);
  assert.equal(detail.data.status, 'consulting');
  assert.equal(detail.data.version, lead.version + 1);
  assert.equal(detail.data.authorized_actions.convert, false);
  assert.equal(detail.data.authorized_actions.register_class, true);
  const { rows: [state] } = await pool.query(`SELECT
    (SELECT count(*)::int FROM student_guardians WHERE student_id=$1) AS guardians,
    (SELECT count(*)::int FROM audit_logs WHERE org_id=$2 AND entity_id=$3 AND action='convert') AS audits`,
  [studentId, fixture.orgId, lead.id]);
  assert.deepEqual(state, { guardians: 0, audits: 1 });
});

test('F07/UC-001: normalize and reuse a Guardian without merging separate students', async () => {
  const first = await createLead();
  const second = await createLead();
  const guardian = { full_name: 'Synthetic Shared Guardian', relationship: 'Mother',
    phone: '0912345678', email: 'PARENT@EXAMPLE.TEST' };
  const one = await convert(first, conversion(first, guardian));
  const two = await convert(second, conversion(second, { ...guardian, phone: '+84912345678' }));
  assert.equal(one.status, 201, JSON.stringify(one.data));
  assert.equal(two.status, 201, JSON.stringify(two.data));
  assert.notEqual(one.data.student.id, two.data.student.id);
  const { rows } = await pool.query(`SELECT sg.guardian_id,sg.relationship,sg.is_primary,g.phone,g.email
    FROM student_guardians sg JOIN guardians g ON g.id=sg.guardian_id
    WHERE sg.student_id=ANY($1::uuid[])`, [[one.data.student.id, two.data.student.id]]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].guardian_id, rows[1].guardian_id);
  for (const row of rows) {
    assert.equal(row.phone, '+84912345678');
    assert.equal(row.email, 'parent@example.test');
    assert.equal(row.relationship, 'Mother');
    assert.equal(row.is_primary, true);
  }
});

test('F07/UC-001: reject invalid input, ineligible stage and unauthorized conversion', async () => {
  const lead = await createLead();
  const before = await pool.query('SELECT count(*)::int AS students FROM students WHERE org_id=$1', [fixture.orgId]);
  for (const body of [
    { student: { full_name: ' ' } },
    { student: { full_name: lead.full_name, phone: '123' } },
    conversion(lead, { phone: '0912345678' }),
    conversion(lead, { full_name: 'Synthetic Guardian', phone: '123' }),
  ]) assert.equal((await convert(lead, body)).status, 400);
  assert.equal((await convert(lead, conversion(lead), tokens.admin)).status, 403);
  assert.equal((await convert(lead, conversion(lead), tokens.counselorB)).status, 404);
  assert.equal((await convert(lead, conversion(lead), tokens.otherOrg)).status, 404);
  const newLead = await createLead({ consulting: false });
  assert.equal((await convert(newLead)).status, 409);
  const { rows: [count] } = await pool.query('SELECT count(*)::int AS students FROM students WHERE org_id=$1', [fixture.orgId]);
  const { rows: [state] } = await pool.query('SELECT converted_student_id,version FROM leads WHERE id=$1', [lead.id]);
  assert.equal(state.converted_student_id, null);
  assert.equal(state.version, lead.version);
  assert.equal(count.students, before.rows[0].students);
});

test('F07/UC-001: concurrent conversion creates exactly one student and one audit', async () => {
  const lead = await createLead();
  const before = await pool.query('SELECT count(*)::int AS count FROM students WHERE org_id=$1', [fixture.orgId]);
  const responses = await Promise.all([convert(lead), convert(lead)]);
  assert.deepEqual(responses.map((response) => response.status).sort(), [201, 409]);
  const after = await pool.query('SELECT count(*)::int AS count FROM students WHERE org_id=$1', [fixture.orgId]);
  assert.equal(after.rows[0].count, before.rows[0].count + 1);
  const audits = await pool.query("SELECT count(*)::int AS count FROM audit_logs WHERE org_id=$1 AND entity_id=$2 AND action='convert'",
    [fixture.orgId, lead.id]);
  assert.equal(audits.rows[0].count, 1);
});

test('F07/UC-001: an audit failure rolls back Student, Guardian and Lead updates', async () => {
  const lead = await createLead();
  const suffix = randomUUID().replaceAll('-', '');
  const name = `test_conversion_audit_${suffix}`;
  const guardianName = `Rollback Guardian ${suffix}`;
  try {
    await pool.query(`CREATE FUNCTION ${name}() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.action='convert' AND NEW.entity_id='${lead.id}' THEN
          RAISE EXCEPTION 'synthetic conversion audit failure';
        END IF;
        RETURN NEW;
      END; $$`);
    await pool.query(`CREATE TRIGGER ${name} BEFORE INSERT ON audit_logs FOR EACH ROW EXECUTE FUNCTION ${name}()`);
    const failed = await convert(lead, conversion(lead, { full_name: guardianName, phone: '0912345680' }));
    assert.equal(failed.status, 500);
    const { rows: [state] } = await pool.query(`SELECT
      (SELECT count(*)::int FROM students WHERE org_id=$1 AND full_name=$2) AS students,
      (SELECT count(*)::int FROM guardians WHERE org_id=$1 AND full_name=$3) AS guardians,
      (SELECT converted_student_id FROM leads WHERE id=$4) AS student_id,
      (SELECT version FROM leads WHERE id=$4) AS version`, [fixture.orgId, lead.full_name, guardianName, lead.id]);
    assert.deepEqual(state, { students: 0, guardians: 0, student_id: null, version: lead.version });
  } finally {
    await pool.query(`DROP TRIGGER IF EXISTS ${name} ON audit_logs`);
    await pool.query(`DROP FUNCTION IF EXISTS ${name}()`);
  }
});

test('F07/UC-001: conversion result works with the existing class enrollment API', async () => {
  const { rows: [course] } = await pool.query(`INSERT INTO courses(org_id,code,name,status)
    VALUES ($1,$2,'Synthetic Conversion Course','open') RETURNING id`, [fixture.orgId, randomUUID()]);
  const intake = await http.request('/api/class-intakes', { method: 'POST', token: tokens.manager,
    body: { course_id: course.id, intake_code: randomUUID(), start_date: '2026-12-01',
      end_date: '2027-02-01', schedule: 'Mon 18:00', schedule_slots: ['weekday_evening'], capacity: 2 } });
  assert.equal(intake.status, 201, JSON.stringify(intake.data));
  const lead = await createLead({ courseIds: [course.id] });
  const student = await convert(lead, conversion(lead), tokens.manager);
  assert.equal(student.status, 201, JSON.stringify(student.data));
  const enrollment = await http.request(`/api/leads/${lead.id}/registrations`, {
    method: 'POST', token: tokens.counselorA, body: { class_intake_id: intake.data.id },
  });
  assert.equal(enrollment.status, 201, JSON.stringify(enrollment.data));
  assert.equal(enrollment.data.registration.student_id, student.data.student.id);
  assert.equal(enrollment.data.lead.status, 'enrolled');
  assert.equal(enrollment.data.intake.occupancy, 1);
});
