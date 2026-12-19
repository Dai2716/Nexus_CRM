// Disposable synthetic UI fixture. Requires the isolated *_test database guard;
// never connect this script to the development/shared database.
import { writeFile } from 'node:fs/promises';
import { pool } from '../src/db/pool.js';
import { createApp } from '../src/app.js';
import { createAIProvider } from '../src/modules/ai/ai-provider.js';
import { HttpError } from '../src/utils/errors.js';
import { runMigrations } from '../src/db/migration-runner.js';
import { assertTestDatabase } from '../tests/helpers/guard.js';
import { staffFixture } from '../tests/helpers/fixtures.js';

await assertTestDatabase(pool);
await runMigrations(pool);
const fixture = await staffFixture(pool);
const mock = createAIProvider({ aiMode: 'mock', nodeEnv: 'test' });
const faults = process.argv.includes('--faults');
let calls = 0;
const provider = {
  mode: 'mock', assertAvailable: () => mock.assertAvailable(),
  async generateDraft(params, options) {
    calls += 1;
    if (faults && calls === 2) {
      options.onDispatch();
      await new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, 7000);
        options.signal.addEventListener('abort', () => { clearTimeout(timer); reject(new HttpError(503, 'AI unavailable', { code: 'AI_UNAVAILABLE' })); }, { once: true });
      });
    }
    if (faults && [3, 4].includes(calls)) {
      options.onDispatch();
      throw new HttpError(503, 'Synthetic controlled failure', { code: calls === 3 ? 'AI_UNAVAILABLE' : 'AI_INVALID_RESPONSE' });
    }
    return mock.generateDraft(params, options);
  },
};
const server = createApp({ aiProvider: provider }).listen(4000, '127.0.0.1');
await new Promise((resolve) => server.once('listening', resolve));
const request = async (path, { method = 'GET', token, body } = {}) => {
  const result = await fetch('http://127.0.0.1:4000/api' + path, { method,
    headers: { Origin: 'http://localhost:5173', 'X-CSRF-Protection': '1', ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await result.json();
  if (!result.ok) throw new Error(`Synthetic fixture request failed: ${result.status} ${data.code}`);
  return data;
};
const token = (await request('/auth/login', { method: 'POST', body: { email: fixture.users.counselorA.email, password: fixture.password } })).accessToken;
const courseId = (await pool.query(`INSERT INTO courses(org_id,code,name,program,curriculum,level,duration_weeks,tuition,status)
  VALUES ($1,'SYN-B2','Synthetic B2 Course','Program','Curriculum','B2',12,1000000,'open') RETURNING id`, [fixture.orgId])).rows[0].id;
await pool.query(`INSERT INTO class_intakes(org_id,course_id,intake_code,start_date,end_date,schedule,schedule_slots,capacity,status,created_by)
  VALUES ($1,$2,'SYN-I',current_date+30,current_date+120,'Mon',ARRAY['weekday_evening'],10,'upcoming',$3)`,
[fixture.orgId, courseId, fixture.users.manager.id]);
const createLead = async (name, phone, complete = true) => {
  const lead = await request('/leads', { method: 'POST', token, body: { full_name: name, phone,
    guardian_name: 'Synthetic Guardian', source: 'Walk-in', course_ids: [courseId], availability_slots: ['weekday_evening'] } });
  if (complete) {
    const start = new Date(Date.now() - 7200000); const end = new Date(start.getTime() + 3600000);
    const appointment = (await pool.query(`INSERT INTO appointments(org_id,lead_id,course_id,owner_id,created_by,title,
      scheduled_at,ends_at,room,appointment_type,status)
      VALUES ($1,$2,$3,$4,$4,'Synthetic assessment',$5,$6,'Synthetic Room','placement_test','scheduled') RETURNING id`,
    [fixture.orgId, lead.id, courseId, fixture.users.counselorA.id, start, end])).rows[0];
    await request(`/leads/${lead.id}/appointments/${appointment.id}/result`, { method: 'POST', token,
      body: { score_value: 80, score_max: 100, recommended_level: 'B2' } });
    const future = new Date(Date.now() + 86400000);
    await pool.query(`INSERT INTO appointments(org_id,lead_id,course_id,owner_id,created_by,title,scheduled_at,ends_at,room,appointment_type,status)
      VALUES ($1,$2,$3,$4,$4,'Synthetic trial',$5,$6,'Synthetic Room','trial_class','scheduled')`,
    [fixture.orgId, lead.id, courseId, fixture.users.counselorA.id, future, new Date(future.getTime() + 3600000)]);
  }
  return lead.id;
};
const leadId = await createLead('Synthetic Learner', '0900000001');
const otherLeadId = await createLead('Another Synthetic Learner', '0900000002');
const incompleteLeadId = await createLead('Incomplete Synthetic Learner', '0900000003', false);
await writeFile(new URL('../f09-ui-runtime.log', import.meta.url), JSON.stringify({ orgId: fixture.orgId,
  email: fixture.users.counselorA.email, managerEmail: fixture.users.manager.email, adminEmail: fixture.users.admin.email,
  otherCounselorEmail: fixture.users.counselorB.email, password: fixture.password, leadId, otherLeadId, incompleteLeadId, courseId }));
console.log('Synthetic F09 UI fixture ready on port 4000; manifest is in ignored f09-ui-runtime.log.');
let stopping = false;
const shutdown = async () => {
  if (stopping) return; stopping = true;
  server.closeAllConnections(); await new Promise((resolve) => server.close(resolve));
  try { await fixture.cleanup(); } finally { await pool.end(); }
};
process.once('SIGINT', () => shutdown().then(() => process.exit(0)));
process.once('SIGTERM', () => shutdown().then(() => process.exit(0)));
