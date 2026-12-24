import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

let fixture;
let http;
let tokens;

test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool);
  http = await requestApp();
  tokens = {
    manager: await loginFixture(http, fixture, 'manager'),
    counselorA: await loginFixture(http, fixture, 'counselorA'),
    counselorB: await loginFixture(http, fixture, 'counselorB'),
  };
});

test.after(async () => {
  try {
    if (http) await http.close();
    if (fixture) await fixture.cleanup();
  } finally {
    await pool.end();
  }
});

function phone() {
  const suffix = String(Number.parseInt(randomUUID().replaceAll('-', '').slice(0, 8), 16) % 100000000).padStart(8, '0');
  return `09${suffix}`;
}

async function createConsultingLead(courseIds, token = tokens.counselorA) {
  const created = await http.request('/api/leads', {
    method: 'POST',
    token,
    body: {
      full_name: `Student Candidate ${randomUUID().slice(0, 6)}`,
      phone: phone(),
      email: `${randomUUID()}@example.test`,
      source: 'Walk-in',
      course_ids: courseIds,
    },
  });
  assert.equal(created.status, 201);
  const contacted = await http.request(`/api/leads/${created.data.id}/stage`, {
    method: 'PATCH',
    token,
    body: { stage: 'contacted', expected_version: created.data.version },
  });
  assert.equal(contacted.status, 200);
  const consulting = await http.request(`/api/leads/${created.data.id}/stage`, {
    method: 'PATCH',
    token,
    body: { stage: 'consulting', expected_version: contacted.data.version },
  });
  assert.equal(consulting.status, 200);
  return consulting.data;
}

test('F07/UC-001–003 convert lead, enroll in class intake with capacity/duplicate checks, and manager-only cancel', async () => {
  const manager = tokens.manager;
  const counselor = tokens.counselorA;

  const { rows: [course] } = await pool.query(
    `INSERT INTO courses(org_id,code,name,status) VALUES ($1,$2,'IELTS Intensive','open') RETURNING id`,
    [fixture.orgId, `C-${randomUUID().slice(0, 8)}`],
  );

  // Manager creates a class intake with capacity = 1 to test capacity boundary.
  const intakeRes = await http.request('/api/class-intakes', {
    method: 'POST',
    token: manager,
    body: {
      course_id: course.id,
      intake_code: `IELTS-${randomUUID().slice(0, 6)}`,
      start_date: '2026-12-01',
      end_date: '2027-02-01',
      schedule: 'Mon/Wed/Fri 18:30-20:30',
      schedule_slots: ['weekday_evening'],
      instructor_name: 'Ms. Lan',
      capacity: 1,
    },
  });
  assert.equal(intakeRes.status, 201, JSON.stringify(intakeRes.data));
  const intakeId = intakeRes.data.id;

  const lead1 = await createConsultingLead([course.id], counselor);
  const lead2 = await createConsultingLead([course.id], counselor);

  // Precondition: cannot enroll before converting lead to student.
  const preEnroll = await http.request(`/api/leads/${lead1.id}/registrations`, {
    method: 'POST',
    token: counselor,
    body: { class_intake_id: intakeId },
  });
  assert.equal(preEnroll.status, 409);
  assert.equal(preEnroll.data.code, 'STUDENT_CONVERSION_REQUIRED');

  // UC-001: Convert lead1 to student + primary guardian.
  const preConversionDetail = await http.request(`/api/leads/${lead1.id}`, { token: counselor });
  const convert1 = await http.request(`/api/leads/${lead1.id}/convert`, {
    method: 'POST',
    token: counselor,
    body: {
      student: { full_name: lead1.full_name, phone: lead1.phone, email: lead1.email },
      guardian: { full_name: 'Parent One', relationship: 'Mother', phone: phone() },
    },
  });
  assert.equal(convert1.status, 201, JSON.stringify(convert1.data));
  assert.equal(convert1.data.stage, 'consulting');
  const postConversionDetail = await http.request(`/api/leads/${lead1.id}`, { token: counselor });
  assert.equal(postConversionDetail.data.status, 'consulting');
  assert.deepEqual(postConversionDetail.data.stage_history, preConversionDetail.data.stage_history,
    'Lead to Student conversion must preserve stage and append no stage history');
  const student1Id = convert1.data.student.id;

  // Cannot convert the same lead twice.
  const doubleConvert = await http.request(`/api/leads/${lead1.id}/convert`, {
    method: 'POST',
    token: counselor,
    body: { student: { full_name: lead1.full_name } },
  });
  assert.equal(doubleConvert.status, 409);
  assert.equal(doubleConvert.data.code, 'LEAD_ALREADY_CONVERTED');

  // UC-002: Enroll student1 in class intake -> occupancy becomes 1, lead stage becomes enrolled.
  const enroll1 = await http.request(`/api/leads/${lead1.id}/registrations`, {
    method: 'POST',
    token: counselor,
    body: { class_intake_id: intakeId },
  });
  assert.equal(enroll1.status, 201, JSON.stringify(enroll1.data));
  assert.equal(enroll1.data.intake.occupancy, 1);
  assert.equal(enroll1.data.lead.status, 'enrolled');
  const postRegistrationDetail = await http.request(`/api/leads/${lead1.id}`, { token: counselor });
  assert.equal(postRegistrationDetail.data.status, 'enrolled');
  assert.equal(postRegistrationDetail.data.stage_history.length, preConversionDetail.data.stage_history.length + 1,
    'successful class registration is the single operation that appends the Enrolled transition');
  assert.equal(postRegistrationDetail.data.stage_history.at(-1).from_stage, 'consulting');
  assert.equal(postRegistrationDetail.data.stage_history.at(-1).to_stage, 'enrolled');
  const registrationId = enroll1.data.registration.id;

  // Duplicate active registration check.
  const dupEnroll = await http.request(`/api/leads/${lead1.id}/registrations`, {
    method: 'POST',
    token: counselor,
    body: { class_intake_id: intakeId },
  });
  assert.equal(dupEnroll.status, 409);
  assert.equal(dupEnroll.data.code, 'DUPLICATE_ACTIVE_REGISTRATION');

  // Convert lead2 and attempt to enroll in full intake (capacity 1/1) -> 409 CLASS_INTAKE_FULL.
  const convert2 = await http.request(`/api/leads/${lead2.id}/convert`, {
    method: 'POST',
    token: counselor,
    body: { student: { full_name: lead2.full_name } },
  });
  assert.equal(convert2.status, 201);
  const fullEnroll = await http.request(`/api/leads/${lead2.id}/registrations`, {
    method: 'POST',
    token: counselor,
    body: { class_intake_id: intakeId },
  });
  assert.equal(fullEnroll.status, 409);
  assert.equal(fullEnroll.data.code, 'CLASS_INTAKE_FULL');

  // List student registrations.
  const listReg = await http.request(`/api/registrations?studentId=${student1Id}`, { token: counselor });
  assert.equal(listReg.status, 200);
  assert.equal(listReg.data.data.length, 1);
  assert.equal(listReg.data.data[0].status, 'active');

  // UC-003: Counselor cannot cancel registration (403); Manager cancels and releases seat.
  const deniedCancel = await http.request(`/api/registrations/${registrationId}/cancel`, {
    method: 'PATCH',
    token: counselor,
    body: { reason: 'Student withdrew' },
  });
  assert.equal(deniedCancel.status, 403);

  const managerCancel = await http.request(`/api/registrations/${registrationId}/cancel`, {
    method: 'PATCH',
    token: manager,
    body: { reason: 'Schedule conflict', note: 'Will re-enroll in next intake' },
  });
  assert.equal(managerCancel.status, 200, JSON.stringify(managerCancel.data));
  assert.equal(managerCancel.data.registration.status, 'cancelled');
  assert.equal(managerCancel.data.intake.occupancy, 0);

  // Seat is released: lead2 can now enroll successfully.
  const enroll2 = await http.request(`/api/leads/${lead2.id}/registrations`, {
    method: 'POST',
    token: counselor,
    body: { class_intake_id: intakeId },
  });
  assert.equal(enroll2.status, 201);
  assert.equal(enroll2.data.intake.occupancy, 1);
});

test('T060 NULL-team registrations are hidden and cannot be created or cancelled', async () => {
  const { rows: [course] } = await pool.query(`INSERT INTO courses(org_id,code,name,status)
    VALUES ($1,$2,'Synthetic T060 enrollment course','open') RETURNING id`, [fixture.orgId, `T060-${randomUUID()}`]);
  const intake = await http.request('/api/class-intakes', { method: 'POST', token: tokens.manager, body: {
    course_id: course.id, intake_code: `T060-${randomUUID()}`, start_date: '2026-12-01', end_date: '2027-02-01',
    schedule: 'Mon 18:00', schedule_slots: ['weekday_evening'], capacity: 3,
  } });
  assert.equal(intake.status, 201, JSON.stringify(intake.data));

  const existingLead = await createConsultingLead([course.id]);
  const converted = await http.request(`/api/leads/${existingLead.id}/convert`, { method: 'POST', token: tokens.counselorA,
    body: { student: { full_name: existingLead.full_name, phone: existingLead.phone, email: existingLead.email } } });
  assert.equal(converted.status, 201, JSON.stringify(converted.data));
  const registration = await http.request(`/api/leads/${existingLead.id}/registrations`, { method: 'POST', token: tokens.counselorA,
    body: { class_intake_id: intake.data.id } });
  assert.equal(registration.status, 201, JSON.stringify(registration.data));
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, existingLead.id]);

  const beforeCancel = await pool.query(`SELECT ci.occupancy,
    (SELECT count(*)::int FROM audit_logs WHERE org_id=$1 AND entity_type='registration' AND entity_id=$2::text) AS audits
    FROM class_intakes ci WHERE ci.org_id=$1 AND ci.id=$3`, [fixture.orgId, registration.data.registration.id, intake.data.id]);
  const visible = await http.request(`/api/registrations?studentId=${converted.data.student.id}`, { token: tokens.counselorA });
  assert.equal(visible.status, 200, JSON.stringify(visible.data));
  assert.deepEqual(visible.data.data, []);
  const deniedCancel = await http.request(`/api/registrations/${registration.data.registration.id}/cancel`, {
    method: 'PATCH', token: tokens.manager, body: { reason: 'Must not cancel NULL-team registration' },
  });
  assert.equal(deniedCancel.status, 404);
  const afterCancel = await pool.query(`SELECT ci.occupancy,
    (SELECT count(*)::int FROM audit_logs WHERE org_id=$1 AND entity_type='registration' AND entity_id=$2::text) AS audits
    FROM class_intakes ci WHERE ci.org_id=$1 AND ci.id=$3`, [fixture.orgId, registration.data.registration.id, intake.data.id]);
  assert.deepEqual(afterCancel.rows[0], beforeCancel.rows[0]);

  const newLead = await createConsultingLead([course.id]);
  const newStudent = await http.request(`/api/leads/${newLead.id}/convert`, { method: 'POST', token: tokens.counselorA,
    body: { student: { full_name: newLead.full_name, phone: newLead.phone, email: newLead.email } } });
  assert.equal(newStudent.status, 201, JSON.stringify(newStudent.data));
  await pool.query('UPDATE leads SET team_id=NULL WHERE org_id=$1 AND id=$2', [fixture.orgId, newLead.id]);
  const deniedEnroll = await http.request(`/api/leads/${newLead.id}/registrations`, { method: 'POST', token: tokens.counselorA,
    body: { class_intake_id: intake.data.id } });
  assert.equal(deniedEnroll.status, 404);
  const state = await pool.query(`SELECT ci.occupancy,
    (SELECT count(*)::int FROM registrations WHERE org_id=$1 AND lead_id=$2) AS registrations,
    (SELECT count(*)::int FROM audit_logs WHERE org_id=$1 AND changes->>'leadId'=$2::text) AS audits
    FROM class_intakes ci WHERE ci.org_id=$1 AND ci.id=$3`, [fixture.orgId, newLead.id, intake.data.id]);
  assert.deepEqual(state.rows[0], { occupancy: 1, registrations: 0, audits: 0 });
});
