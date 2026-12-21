import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { DEFAULT_STAGES } from '../modules/auth/auth.service.js';

const DEMO_ACCOUNTS = [
  { role: 'admin', email: 'admin@demo.vn', name: 'Synthetic admin' },
  { role: 'manager', email: 'manager@demo.vn', name: 'Synthetic manager' },
  { role: 'counselor', email: 'tvv@demo.vn', name: 'Synthetic counselor' },
];
const EXTRA_DEMO_COUNSELOR = { email: 'tvv2@demo.vn', name: 'Synthetic counselor 2' };

const DEMO_LEADS = [
  ['Nguyen Minh An', '+84900000001', 'minh.an@example.test', 'Facebook', 'new', 'counselor'],
  ['Tran Gia Bao', '+84900000002', 'gia.bao@example.test', 'Website', 'contacted', 'counselor'],
  ['Le Khanh Linh', '+84900000003', 'khanh.linh@example.test', 'Referral', 'consulting', 'counselorB'],
  ['Pham Duc Minh', '+84900000004', 'duc.minh@example.test', 'Phone Call', 'lost', 'counselor'],
  ['Vo Thao Nhi', '+84900000005', 'thao.nhi@example.test', 'Walk-in', 'enrolled', 'counselor'],
  ['Do Quang Huy', '+84900000006', 'quang.huy@example.test', 'Facebook', 'new', 'counselor'],
  ['Nguyen Ha My', '+84900000007', 'ha.my@example.test', 'Website', 'new', null],
];
// F05 demo catalog. Start offsets are days from the seed date.
const DEMO_COURSES = [
  ['DEMO-ENG-B2', 'English Communication B2', 'General English', 'B2', 12, 3600000, [
    ['DEMO-B2-EVE', 14, 'Mon-Wed-Fri 18:30-20:30', ['weekday_evening'], 12],
    ['DEMO-B2-WKD', 21, 'Sat-Sun 08:30-11:00', ['weekend_morning'], 3]]],
  ['DEMO-IELTS-B2', 'IELTS Foundation B2', 'IELTS', 'B2', 16, 6200000, [
    ['DEMO-IELTS-EVE', 18, 'Tue-Thu 18:30-20:30', ['weekday_evening'], 10]]],
  ['DEMO-ENG-A1', 'English Starter A1', 'General English', 'A1', 10, 2400000, [
    ['DEMO-A1-WKD', 28, 'Sat-Sun 08:30-11:00', ['weekend_morning'], 15]]],
];
const DEMO_LEAD_PROFILES = {
  'minh.an@example.test': { course: 'DEMO-IELTS-B2', slots: ['weekday_evening'] },
  'khanh.linh@example.test': { course: 'DEMO-ENG-B2', slots: ['weekday_evening', 'weekend_morning'] },
};
const DEMO_LEAD_NOTE = 'Synthetic FG3 demo seed';

async function resetLeadFixtures(client, orgId, demoUsers) {
  const demoEmails = DEMO_LEADS.map((lead) => lead[2]);
  const demoPhones = DEMO_LEADS.map((lead) => lead[1]);
  const { rows: candidates } = await client.query(
    `SELECT id,created_by,notes,lower(email) AS email,phone FROM leads WHERE org_id=$1 AND
       (lower(email)=ANY($2) OR phone=ANY($3) OR notes=$4)`,
    [orgId, demoEmails, demoPhones, DEMO_LEAD_NOTE]);
  if (!candidates.length) return;
  if (candidates.length > DEMO_LEADS.length || candidates.some((row) => row.created_by !== demoUsers.manager ||
      !DEMO_LEADS.some(([, phone, email]) => row.email === email || row.phone === phone) && row.notes !== DEMO_LEAD_NOTE)) {
    throw new Error('Refusing to reset lead rows that cannot be verified as synthetic demo fixtures');
  }
  for (const [name, phone, email] of DEMO_LEADS) {
    if (candidates.filter((row) => row.email === email || row.phone === phone).length > 1) {
      throw new Error('Refusing to reset duplicate synthetic demo lead fixtures');
    }
  }
  const ids = candidates.map((row) => row.id);
  await client.query('DELETE FROM lead_stage_history WHERE org_id=$1 AND lead_id=ANY($2::uuid[])', [orgId, ids]);
  await client.query('DELETE FROM lead_assignment_history WHERE org_id=$1 AND lead_id=ANY($2::uuid[])', [orgId, ids]);
  await client.query('DELETE FROM leads WHERE org_id=$1 AND id=ANY($2::uuid[])', [orgId, ids]);
}

async function seedCourseFixtures(client, orgId, managerId) {
  for (const [code, name, program, level, weeks, tuition, intakes] of DEMO_COURSES) {
    const { rows: [course] } = await client.query(`INSERT INTO courses(org_id,code,name,program,curriculum,level,duration_weeks,tuition)
      VALUES ($1,$2,$3,$4,'Synthetic demo curriculum',$5,$6,$7) ON CONFLICT (org_id,code) DO NOTHING RETURNING id`,
    [orgId, code, name, program, level, weeks, tuition]);
    if (!course) continue; // never change or add intakes to an existing course
    for (const [intakeCode, offset, schedule, slots, capacity] of intakes) {
      await client.query(`INSERT INTO class_intakes(org_id,course_id,intake_code,start_date,end_date,schedule,schedule_slots,capacity,created_by)
        VALUES ($1,$2,$3,current_date+$4::int,current_date+$4::int+$5::int*7,$6,$7,$8,$9) ON CONFLICT (org_id,intake_code) DO NOTHING`,
      [orgId, course.id, intakeCode, offset, weeks, schedule, slots, capacity, managerId]);
    }
  }
}

async function seedLeadFixtures(client, orgId, demoUsers) {
  const demoEmails = DEMO_LEADS.map((lead) => lead[2]);
  const demoPhones = DEMO_LEADS.map((lead) => lead[1]);
  const { rows: existingLeads } = await client.query(
    `SELECT id,full_name,phone,lower(email) AS email FROM leads WHERE org_id=$1
       AND (lower(email)=ANY($2) OR phone=ANY($3))`, [orgId, demoEmails, demoPhones]);
  const existingByEmail = new Map();
  for (const row of existingLeads) {
    const fixture = DEMO_LEADS.find(([, phone, email]) => row.email === email || row.phone === phone);
    if (!fixture || row.full_name !== fixture[0] || row.phone !== fixture[1] || row.email !== fixture[2] ||
        existingByEmail.has(fixture[2])) {
      throw new Error('Demo lead fixture contact collision; refusing to duplicate existing lead data');
    }
    existingByEmail.set(fixture[2], row);
  }
  const missingLeads = DEMO_LEADS.filter(([, , email]) => !existingByEmail.has(email));
  if (!missingLeads.length) return false;

  const { rows: [{ hasStages }] } = await client.query(
    'SELECT EXISTS(SELECT 1 FROM pipeline_stages WHERE org_id=$1) AS "hasStages"', [orgId]);
  if (!hasStages) {
    for (const [i, stage] of DEFAULT_STAGES.entries()) {
      await client.query('INSERT INTO pipeline_stages(org_id,name,position,is_won,is_lost) VALUES ($1,$2,$3,$4,$5)',
        [orgId, stage.name, i + 1, !!stage.won, !!stage.lost]);
    }
  }

  let course = (await client.query("SELECT id,name FROM courses WHERE org_id=$1 AND code='DEMO-COURSE'", [orgId])).rows[0];
  if (course && course.name !== 'Synthetic Course') throw new Error('DEMO-COURSE already belongs to non-demo data');
  if (!course) {
    course = (await client.query(
      "INSERT INTO courses(org_id,code,name,tuition,capacity) VALUES ($1,'DEMO-COURSE','Synthetic Course',1000000,20) RETURNING id", [orgId])).rows[0];
  }

  const { rows: demoCourses } = await client.query('SELECT id,code FROM courses WHERE org_id=$1 AND code=ANY($2)',
    [orgId, DEMO_COURSES.map(([code]) => code)]);

  for (const [fullName, phone, email, source, status, ownerRole] of missingLeads) {
    const profile = DEMO_LEAD_PROFILES[email];
    const interest = demoCourses.find((item) => item.code === profile?.course);
    const ownerId = ownerRole ? demoUsers[ownerRole] : null;
    const { rows: [lead] } = await client.query(
      // Demo Leads belong to the Manager's team: NULL-team Leads are quarantined by the F03 team scope.
      `INSERT INTO leads(org_id,team_id,full_name,phone,email,source,status,owner_id,interested_course_id,lost_reason,created_by,notes,availability_slots)
       VALUES ($1,(SELECT team_id FROM users WHERE org_id=$1 AND id=$10),$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
      [orgId, fullName, phone, email, source, status, ownerId, interest?.id ?? course.id,
        status === 'lost' ? 'Synthetic demo example' : null, demoUsers.manager, DEMO_LEAD_NOTE, profile?.slots ?? null]);
    if (interest) await client.query('INSERT INTO lead_courses(org_id,lead_id,course_id) VALUES ($1,$2,$3)', [orgId, lead.id, interest.id]);
    await client.query(
      `INSERT INTO lead_stage_history(org_id,lead_id,from_stage,to_stage,actor_id,reason)
       VALUES ($1,$2,NULL,$3,$4,'Synthetic demo starting stage')`,
      [orgId, lead.id, status, demoUsers.manager]);
    if (ownerId) {
      await client.query(
        `INSERT INTO lead_assignment_history(org_id,lead_id,from_owner_id,to_owner_id,actor_id,note)
         VALUES ($1,$2,NULL,$3,$4,'Synthetic demo initial assignment')`,
        [orgId, lead.id, ownerId, demoUsers.manager]);
    }
    if (email === 'minh.an@example.test') {
      await client.query(`INSERT INTO tasks(org_id,title,description,due_at,status,priority,assignee_id,lead_id,created_by)
        VALUES ($1,'Call Nguyen Minh An','Follow up about IELTS placement',now()+interval '1 day','todo','high',$2,$3,$2),
               ($1,'Prepare course options','Prepare two IELTS study options',now()+interval '2 days','doing','medium',$2,$3,$2),
               ($1,'Send introduction','Initial brochure sent',now()-interval '1 day','done','low',$2,$3,$2)`,
      [orgId, demoUsers.counselor, lead.id]);
      // F04/F05/F09 demo context: a completed placement test with a B2 result and an upcoming trial class.
      const { rows: seededAppointments } = await client.query(`INSERT INTO appointments
          (org_id,lead_id,owner_id,title,scheduled_at,ends_at,status,created_by,appointment_type,room,course_id)
        VALUES ($1,$2,$3,'IELTS trial class',now()+interval '1 day',now()+interval '1 day 90 minutes','scheduled',$3,'trial_class','Room 2A',$4),
               ($1,$2,$3,'IELTS placement test',now()-interval '1 day',now()-interval '23 hours','completed',$3,'placement_test','Room 1B',$4)
        RETURNING id,status`,
      [orgId, lead.id, demoUsers.counselor, interest?.id ?? course.id]);
      const placement = seededAppointments.find((row) => row.status === 'completed');
      await client.query(`INSERT INTO trial_results(org_id,lead_id,appointment_id,score_value,score_scale,score_max,
          recommended_level,instructor_comments,admissions_recommendation,created_by,updated_by)
        VALUES ($1,$2,$3,78,'points',100,'B2','Synthetic: confident speaking, needs academic writing practice','Recommend IELTS B2 evening class',$4,$4)`,
      [orgId, lead.id, placement.id, demoUsers.counselor]);
    }
  }
  return true;
}

export async function seedDemo(dbPool, { resetDemo = false } = {}) {
  if (!['development', 'test'].includes(env.nodeEnv) || process.env.ALLOW_DEMO_SEED !== 'true') {
    throw new Error('Demo seed requires development/test mode and ALLOW_DEMO_SEED=true');
  }
  const allowExistingOrg = process.env.ALLOW_DEMO_SEED_IN_EXISTING_ORG === 'true';
  const client = await dbPool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('nexus_crm_staff_provisioning'))");
    await client.query('LOCK TABLE organizations,users IN SHARE ROW EXCLUSIVE MODE');
    const demoEmails = [...DEMO_ACCOUNTS.map((account) => account.email), EXTRA_DEMO_COUNSELOR.email];
    const { rows: existingAccounts } = await client.query(
      'SELECT id,email,org_id,team_id,role,full_name,is_active FROM users WHERE lower(btrim(email))=ANY($1)', [demoEmails]);

    let org;
    let team;
    const demoUsers = {};
    if (existingAccounts.length) {
      const existingCoreAccounts = existingAccounts.filter((account) => DEMO_ACCOUNTS.some((expected) =>
        expected.email === account.email.trim().toLowerCase()));
      const existingExtra = existingAccounts.find((account) =>
        account.email.trim().toLowerCase() === EXTRA_DEMO_COUNSELOR.email);
      if (existingCoreAccounts.length !== DEMO_ACCOUNTS.length ||
          existingAccounts.length !== existingCoreAccounts.length + (existingExtra ? 1 : 0) ||
          new Set(existingAccounts.map((account) => account.org_id)).size !== 1) {
        throw new Error('Partial/conflicting demo accounts; refuse automatic repair');
      }
      for (const expected of DEMO_ACCOUNTS) {
        const actual = existingCoreAccounts.find((account) => account.email.trim().toLowerCase() === expected.email);
        if (!actual || actual.role !== expected.role || actual.full_name !== expected.name || !actual.is_active) {
          throw new Error('Partial/conflicting demo accounts; refuse automatic repair');
        }
        demoUsers[expected.role] = actual.id;
        if (expected.role !== 'admin') {
          if (team && team.id !== actual.team_id) throw new Error('Partial/conflicting demo accounts; refuse automatic repair');
          team = { id: actual.team_id };
        }
      }
      const { rows: [existingOrg] } = await client.query('SELECT id,name FROM organizations WHERE id=$1', [existingAccounts[0].org_id]);
      if (!existingOrg || existingOrg.name !== 'Synthetic Demo Organization' || !team?.id) {
        throw new Error('Partial/conflicting demo accounts; refuse automatic repair');
      }
      org = existingOrg;
      if (existingExtra && (existingExtra.role !== 'counselor' || existingExtra.full_name !== EXTRA_DEMO_COUNSELOR.name ||
          !existingExtra.is_active || existingExtra.team_id !== team.id)) {
        throw new Error('Partial/conflicting demo accounts; refuse automatic repair');
      }
      if (existingExtra) demoUsers.counselorB = existingExtra.id;
      else {
        const hash = await bcrypt.hash('synthetic-demo-password', 10);
        const { rows: [extraUser] } = await client.query(
          "INSERT INTO users(org_id,team_id,email,password_hash,full_name,role) VALUES ($1,$2,$3,$4,$5,'counselor') RETURNING id",
          [org.id, team.id, EXTRA_DEMO_COUNSELOR.email, hash, EXTRA_DEMO_COUNSELOR.name]);
        demoUsers.counselorB = extraUser.id;
      }
    } else {
      const { rows: organizations } = await client.query('SELECT id FROM organizations ORDER BY id');
      if (organizations.length) {
        if (!allowExistingOrg) {
          throw new Error('Existing organization; set ALLOW_DEMO_SEED_IN_EXISTING_ORG=true to add isolated demo records');
        }
        if (organizations.length !== 1) throw new Error('Multiple organizations; demo seed requires exactly one organization');
        org = organizations[0];
        const { rows: [createdTeam] } = await client.query(
          "INSERT INTO teams(org_id,name) VALUES ($1,'Synthetic Demo Team') RETURNING id", [org.id]);
        team = createdTeam;
      } else {
        const { rows: [createdOrg] } = await client.query(
          "INSERT INTO organizations(name) VALUES ('Synthetic Demo Organization') RETURNING id");
        org = createdOrg;
        const { rows: [createdTeam] } = await client.query(
          "INSERT INTO teams(org_id,name) VALUES ($1,'Synthetic Team A') RETURNING id", [org.id]);
        team = createdTeam;
      }
      const hash = await bcrypt.hash('synthetic-demo-password', 10);
      for (const account of DEMO_ACCOUNTS) {
        const { rows: [user] } = await client.query(
          'INSERT INTO users(org_id,team_id,email,password_hash,full_name,role) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
          [org.id, account.role === 'admin' ? null : team.id, account.email, hash, account.name, account.role]);
        demoUsers[account.role] = user.id;
      }
      const { rows: [extraUser] } = await client.query(
        "INSERT INTO users(org_id,team_id,email,password_hash,full_name,role) VALUES ($1,$2,$3,$4,$5,'counselor') RETURNING id",
        [org.id, team.id, EXTRA_DEMO_COUNSELOR.email, hash, EXTRA_DEMO_COUNSELOR.name]);
      demoUsers.counselorB = extraUser.id;
    }

    if (resetDemo) await resetLeadFixtures(client, org.id, demoUsers);
    await seedCourseFixtures(client, org.id, demoUsers.manager);
    const seeded = await seedLeadFixtures(client, org.id, demoUsers);
    await client.query('COMMIT');
    return seeded;
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
