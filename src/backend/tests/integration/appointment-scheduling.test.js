import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

let fixture;
let otherFixture;
let http;
let tokens;

test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  fixture = await staffFixture(pool);
  otherFixture = await staffFixture(pool);
  http = await requestApp();

  const teammateEmail = `appointment-teammate-${randomUUID()}@example.test`;
  const teammate = await pool.query(`INSERT INTO users(org_id,team_id,email,password_hash,full_name,role)
    VALUES ($1,$2,$3,$4,'Synthetic Counselor Teammate','counselor') RETURNING id`, [
    fixture.orgId, fixture.teams[0], teammateEmail,
    await bcrypt.hash(fixture.password, 10),
  ]);
  fixture.users.teammate = { id: teammate.rows[0].id, email: teammateEmail, role: 'counselor' };
  tokens = {};
  for (const role of ['admin','manager','counselorA','counselorB']) {
    tokens[role] = await loginFixture(http, fixture, role);
  }
  tokens.teammate = await loginFixture(http, fixture, 'teammate');
  tokens.otherOrg = await loginFixture(http, otherFixture, 'counselorA');
});

test.after(async () => {
  try {
    if (http) await http.close();
    if (fixture) await fixture.cleanup();
    if (otherFixture) await otherFixture.cleanup();
  } finally { await pool.end(); }
});

function times(startAt) {
  const start = new Date(startAt);
  const asVietnamOffset = (value) => new Date(value.getTime() + 7 * 60 * 60 * 1000).toISOString().replace('Z', '+07:00');
  return { start_at: asVietnamOffset(start), end_at: asVietnamOffset(new Date(start.getTime() + 60_000)) };
}

function phone() {
  return `09${String(Number.parseInt(randomUUID().replaceAll('-', '').slice(0, 8), 16) % 100000000).padStart(8, '0')}`;
}

async function createConsultingLead(name) {
  const response = await http.request('/api/leads', { method: 'POST', token: tokens.counselorA, body: {
    full_name: name, phone: phone(), email: `${randomUUID()}@example.test`,
    source: 'Walk-in', course_ids: [],
  } });
  assert.equal(response.status, 201, JSON.stringify(response.data));
  let lead = response.data;
  for (const stage of ['contacted','consulting']) {
    const result = await http.request(`/api/leads/${lead.id}/stage`, { method: 'PATCH', token: tokens.counselorA,
      body: { stage, expected_version: lead.version } });
    assert.equal(result.status, 200, JSON.stringify(result.data));
    lead = result.data;
  }
  return lead;
}

async function schedule(leadId, token, interval, ownerId) {
  return http.request(`/api/leads/${leadId}/appointments`, { method: 'POST', token, body: {
    appointment_type: 'placement_test', room: 'Synthetic Room', ...interval,
    ...(ownerId ? { owner_id: ownerId } : {}),
  } });
}

async function countsForLead(leadId) {
  const { rows: [counts] } = await pool.query(`SELECT
    (SELECT count(*)::int FROM appointments WHERE org_id=$2 AND lead_id=$1) AS appointments,
    (SELECT count(*)::int FROM tasks WHERE org_id=$2 AND lead_id=$1 AND appointment_id IS NOT NULL) AS reminders,
    (SELECT count(*)::int FROM activities WHERE org_id=$2 AND lead_id=$1 AND appointment_id IS NOT NULL) AS activities,
    (SELECT count(*)::int FROM audit_logs WHERE org_id=$2 AND entity_type='appointment' AND action='schedule'
      AND changes->>'leadId'=$1::text) AS schedule_audits`, [leadId, fixture.orgId]);
  return counts;
}

test('F06/UC-003 scheduling enforces staff scope, conflicts, interval, reminder, timeline and audit', async () => {
  const lead = await createConsultingLead('T052 Synthetic Appointment Lead');
  const otherLead = await createConsultingLead('T052 Synthetic Second Lead');
  const selfLead = await createConsultingLead('T052 Synthetic Self Assignment');
  const start = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  start.setUTCSeconds(0, 0);
  const firstInterval = times(start);

  // Counselor can explicitly choose an active teammate; ownership is server-validated and task assignee follows.
  const first = await schedule(lead.id, tokens.counselorA, firstInterval, fixture.users.teammate.id);
  assert.equal(first.status, 201, JSON.stringify(first.data));
  assert.equal(first.data.owner_id, fixture.users.teammate.id);
  assert.equal(Date.parse(first.data.scheduled_at), Date.parse(firstInterval.start_at));
  assert.equal(Date.parse(first.data.reminder_task.due_at), Date.parse(firstInterval.start_at));
  const persistedLinks = await pool.query(`SELECT t.assignee_id,t.due_at,act.appointment_id
    FROM tasks t JOIN activities act ON act.org_id=t.org_id AND act.appointment_id=t.appointment_id
    WHERE t.org_id=$1 AND t.appointment_id=$2`, [fixture.orgId, first.data.id]);
  assert.equal(persistedLinks.rows.length, 1);
  assert.equal(persistedLinks.rows[0].assignee_id, fixture.users.teammate.id);
  assert.equal(Date.parse(persistedLinks.rows[0].due_at), Date.parse(firstInterval.start_at));
  assert.equal(persistedLinks.rows[0].appointment_id, first.data.id);
  const detail = await http.request(`/api/leads/${lead.id}`, { token: tokens.counselorA });
  assert.equal(detail.status, 200);
  assert.equal(detail.data.appointments.length, 1);
  assert.ok(detail.data.appointments[0].reminder_task_id);
  const scheduleAudit = await pool.query(`SELECT count(*)::int AS count FROM audit_logs
    WHERE org_id=$1 AND entity_type='appointment' AND entity_id=$2 AND action='schedule'`, [fixture.orgId, first.data.id]);
  assert.equal(scheduleAudit.rows[0].count, 1);
  const peerCalendar = await http.request('/api/appointments', { token: tokens.teammate });
  assert.equal(peerCalendar.data.data.some((appointment) => appointment.id === first.data.id), true);
  const counselorCalendar = await http.request('/api/appointments', { token: tokens.counselorA });
  assert.equal(counselorCalendar.data.data.some((appointment) => appointment.id === first.data.id), false);
  const managerCalendar = await http.request('/api/appointments', { token: tokens.manager });
  assert.equal(managerCalendar.data.data.some((appointment) => appointment.id === first.data.id), true);

  // Adjacent intervals are allowed; any positive staff or student overlap is rejected.
  const adjacentStart = new Date(firstInterval.end_at);
  const adjacent = await schedule(otherLead.id, tokens.counselorA, times(adjacentStart), fixture.users.teammate.id);
  assert.equal(adjacent.status, 201, JSON.stringify(adjacent.data));
  const beforeStaffConflict = await countsForLead(otherLead.id);
  const staffConflict = await schedule(otherLead.id, tokens.counselorA, times(new Date(firstInterval.start_at).getTime() + 30_000), fixture.users.teammate.id);
  assert.equal(staffConflict.status, 409);
  assert.equal(staffConflict.data.code, 'APPOINTMENT_TIME_CONFLICT');
  assert.equal(staffConflict.data.message, 'Appointment overlaps another scheduled appointment');
  assert.equal(Date.parse(staffConflict.data.details.conflictingAppointment.start_at), Date.parse(firstInterval.start_at));
  assert.ok(staffConflict.data.details.conflictingAppointment.end_at);
  assert.equal(staffConflict.data.details.conflictingAppointment.staff_name, 'Synthetic Counselor Teammate');
  assert.deepEqual(await countsForLead(otherLead.id), beforeStaffConflict);
  const studentConflict = await schedule(lead.id, tokens.counselorA, times(firstInterval.start_at), fixture.users.counselorA.id);
  assert.equal(studentConflict.status, 409);
  assert.equal(studentConflict.data.code, 'APPOINTMENT_TIME_CONFLICT');

  const invalidInterval = { start_at: firstInterval.start_at, end_at: firstInterval.start_at };
  const invalid = await schedule(otherLead.id, tokens.counselorA, invalidInterval, fixture.users.counselorA.id);
  assert.equal(invalid.status, 400);
  assert.deepEqual(await countsForLead(otherLead.id), beforeStaffConflict);

  // Manager must choose a Counselor; same-team is allowed, cross-team/inactive/foreign scope is denied.
  const managerMissingStaff = await schedule(otherLead.id, tokens.manager, times(new Date(adjacent.data.ends_at)), undefined);
  assert.equal(managerMissingStaff.status, 400);
  const managerSelectedStaff = await schedule(otherLead.id, tokens.manager, times(new Date(adjacent.data.ends_at)), fixture.users.teammate.id);
  assert.equal(managerSelectedStaff.status, 201, JSON.stringify(managerSelectedStaff.data));
  const counselorSelf = await schedule(selfLead.id, tokens.counselorA, times(new Date(managerSelectedStaff.data.ends_at)), fixture.users.counselorA.id);
  assert.equal(counselorSelf.status, 201, JSON.stringify(counselorSelf.data));
  assert.equal(counselorSelf.data.owner_id, fixture.users.counselorA.id);
  assert.equal((await schedule(otherLead.id, tokens.counselorA, times(new Date(managerSelectedStaff.data.ends_at)), fixture.users.counselorB.id)).status, 403);
  assert.equal((await schedule(otherLead.id, tokens.counselorA, times(new Date(managerSelectedStaff.data.ends_at)), fixture.users.inactiveCounselor.id)).status, 403);
  assert.equal((await schedule(lead.id, tokens.otherOrg, times(new Date(managerSelectedStaff.data.ends_at)), fixture.users.counselorA.id)).status, 404);
  assert.equal((await schedule(lead.id, tokens.admin, times(new Date(managerSelectedStaff.data.ends_at)), fixture.users.counselorA.id)).status, 403);

  const newLead = await http.request('/api/leads', { method: 'POST', token: tokens.counselorA, body: {
    full_name: 'T052 Synthetic Invalid Stage', phone: phone(),
    email: `${randomUUID()}@example.test`, source: 'Walk-in', course_ids: [],
  } });
  assert.equal((await schedule(newLead.data.id, tokens.counselorA, times(new Date(managerSelectedStaff.data.ends_at)), fixture.users.counselorA.id)).status, 409);
  assert.deepEqual(await countsForLead(newLead.data.id), { appointments: 0, reminders: 0, activities: 0, schedule_audits: 0 });
});

test('F06/UC-003 rolls back all records when each transactional write fails', async () => {
  const lead = await createConsultingLead('T052 Synthetic Rollback Lead');
  await pool.query(`CREATE FUNCTION public.t052_reject_appointment_write() RETURNS trigger
    LANGUAGE plpgsql AS $$ BEGIN
      IF TG_TABLE_NAME = 'audit_logs' THEN
        IF NEW.entity_type = 'appointment' AND NEW.action = 'schedule' THEN RAISE EXCEPTION 'T052 injected audit failure'; END IF;
      ELSIF NEW.lead_id = TG_ARGV[0]::uuid THEN
        RAISE EXCEPTION 'T052 injected % failure', TG_TABLE_NAME;
      END IF;
      RETURN NEW;
    END $$`);
  const cases = [
    ['appointments','appointment'], ['tasks','reminder'], ['activities','timeline'], ['audit_logs','audit'],
  ];
  try {
    for (const [table, label] of cases) {
      await pool.query(`CREATE TRIGGER t052_inject_failure BEFORE INSERT ON ${table}
        FOR EACH ROW EXECUTE FUNCTION public.t052_reject_appointment_write('${lead.id}')`);
      try {
        const failed = await schedule(lead.id, tokens.counselorA, times(new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)), fixture.users.counselorA.id);
        assert.equal(failed.status, 500, `${label} failure should return 500: ${JSON.stringify(failed.data)}`);
        assert.deepEqual(await countsForLead(lead.id), { appointments: 0, reminders: 0, activities: 0, schedule_audits: 0 });
      } finally { await pool.query(`DROP TRIGGER IF EXISTS t052_inject_failure ON ${table}`); }
    }
  } finally { await pool.query('DROP FUNCTION IF EXISTS public.t052_reject_appointment_write()'); }
});
