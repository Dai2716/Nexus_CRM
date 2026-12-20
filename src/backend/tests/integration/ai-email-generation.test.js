import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { createAIProvider, withAIDeadline } from '../../src/modules/ai/ai-provider.js';
import { withAITransaction } from '../../src/modules/ai/ai-transaction.js';
import { pruneExpiredAIQuota, startAIQuotaMaintenance } from '../../src/modules/ai/ai-quota.service.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

test.before(async () => { await assertTestDatabase(pool); await runMigrations(pool); });
test.after(() => pool.end());
const url = '/api/ai/email-drafts/generate';
const textMessage = (value) => ({ type: 'message', role: 'assistant', stop_reason: 'end_turn',
  content: [{ type: 'text', text: JSON.stringify(value) }] });
function controlledProvider(work) {
  const calls = [];
  const provider = createAIProvider({ aiMode: 'live', nodeEnv: 'test', anthropicKey: 'synthetic-key', aiModel: 'synthetic-model' }, {
    createClient: () => ({ messages: { create: async (params, options) => {
      calls.push(params);
      if (work) return work(params, options);
      const input = JSON.parse(params.messages[0].content);
      return textMessage({ subject: input.options.language === 'vi' ? 'Thông tin khóa học' : 'Course information',
        body: input.options.language === 'vi'
          ? 'Kính gửi [[RECIPIENT_NAME]],\nThông tin [[COURSE_NAME]].\n[[APPOINTMENT_DETAILS]]\n[[SENDER_NAME]]'
          : 'Dear [[RECIPIENT_NAME]],\nInformation for [[COURSE_NAME]].\n[[APPOINTMENT_DETAILS]]\n[[SENDER_NAME]]' });
    } } }),
  });
  return { provider, calls };
}
async function withCase(run, options = {}) {
  const f = await staffFixture(pool);
  const controlled = options.controlled ?? controlledProvider();
  const http = await requestApp({ aiProvider: controlled.provider, aiTimeoutMs: options.timeout });
  try {
    const token = await loginFixture(http, f);
    const leadId = (await pool.query(`INSERT INTO leads(org_id,team_id,owner_id,full_name,guardian_name,email,phone,availability_slots)
      VALUES ($1,$2,$3,'Synthetic Learner','Private Guardian','private@example.test','0900000000',ARRAY['weekday_evening']) RETURNING id`,
    [f.orgId, f.teams[0], f.users.counselorA.id])).rows[0].id;
    const courseId = (await pool.query(`INSERT INTO courses(org_id,code,name,program,curriculum,level,duration_weeks,tuition,status)
      VALUES ($1,'SYN-B2','Synthetic Course','Program','Curriculum','B2',12,1000000,'open') RETURNING id`, [f.orgId])).rows[0].id;
    await pool.query(`UPDATE leads SET interested_course_id=$1 WHERE id=$2 AND org_id=$3`, [courseId, leadId, f.orgId]);
    await pool.query(`INSERT INTO class_intakes(org_id,course_id,intake_code,start_date,end_date,schedule,schedule_slots,capacity,status,created_by)
      VALUES ($1,$2,'SYN-I',current_date+30,current_date+120,'Mon',ARRAY['weekday_evening'],10,'upcoming',$3)`,
    [f.orgId, courseId, f.users.manager.id]);
    const appointment = async (offset = -7200000) => {
      const start = new Date(Date.now() + offset);
      return (await pool.query(`INSERT INTO appointments(org_id,lead_id,course_id,owner_id,created_by,title,
        scheduled_at,ends_at,room,appointment_type,status)
        VALUES ($1,$2,$3,$4,$4,'Synthetic appointment',$5,$6,'Synthetic Room','trial_class','scheduled') RETURNING id`,
      [f.orgId, leadId, courseId, f.users.counselorA.id, start, new Date(start.getTime() + 3600000)])).rows[0].id;
    };
    const assessment = await http.request(`/api/leads/${leadId}/appointments/${await appointment()}/result`, {
      method: 'POST', token, body: { score_value: 80, score_max: 100, recommended_level: 'B2' },
    });
    assert.equal(assessment.status, 201, JSON.stringify(assessment.data));
    const input = { operation: 'generate', leadId, courseId, purpose: 'consultation', language: 'vi', tone: 'friendly' };
    const send = (body = input, actorToken = token, application = http) => application.request(url, { method: 'POST', token: actorToken, body });
    const count = async () => (await pool.query('SELECT count(*)::int AS count FROM ai_generation_attempts WHERE org_id=$1', [f.orgId])).rows[0].count;
    await run({ f, http, token, input, send, count, appointment, ...controlled });
  } finally { await http.close(); await f.cleanup(); }
}

test('F09 POST: all purposes/languages with both tones use verified context and preserve business/history records', async () => withCase(async ({ f, input, send, count, appointment, calls }) => {
  const appointmentId = await appointment(86400000);
  await pool.query(`INSERT INTO email_drafts(org_id,lead_id,purpose,subject,body,created_by)
    VALUES ($1,$2,'consultation','Historical subject sentinel','Historical body sentinel',$3)`, [f.orgId, input.leadId, f.users.counselorA.id]);
  const snapshot = async () => {
    const result = {};
    for (const table of ['leads', 'courses', 'class_intakes', 'appointments', 'trial_results', 'activities', 'tasks', 'email_drafts', 'audit_logs']) {
      result[table] = (await pool.query(`SELECT to_jsonb(t) AS value FROM ${table} t WHERE org_id=$1 ORDER BY to_jsonb(t)::text`, [f.orgId])).rows;
    }
    return result;
  };
  const before = await snapshot();
  for (const purpose of ['consultation', 'follow_up', 'appointment_confirmation', 'trial_reminder']) {
    for (const language of ['vi', 'en']) {
      const response = await send({ ...input, purpose, language, tone: language === 'vi' ? 'friendly' : 'professional',
        ...(['appointment_confirmation', 'trial_reminder'].includes(purpose) ? { appointmentId } : {}) });
      assert.equal(response.status, 200, JSON.stringify(response.data));
      assert.deepEqual(Object.keys(response.data).sort(), ['subject', 'body', 'mode', 'quota'].sort());
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.equal(response.data.mode, 'live', 'controlled in-process adapter; no external provider');
      assert.match(response.data.body, /Private Guardian/);
      assert.match(response.data.body, /Synthetic Course/);
      if (purpose.includes('appointment') || purpose === 'trial_reminder') assert.match(response.data.body, /Synthetic Room/);
      assert.doesNotMatch(response.data.body, /\[\[/);
    }
  }
  assert.equal(await count(), 8);
  assert.equal(calls.length, 8);
  assert.doesNotMatch(JSON.stringify(calls), /private@example|0900000000|Private Guardian|Historical body sentinel/);
  assert.deepEqual(await snapshot(), before);
}));

test('F09 POST: rewrite uses current edited text; regenerate omits old text and both share quota', async () => withCase(async ({ input, send, calls, count }) => {
  const rewritten = await send({ ...input, operation: 'rewrite',
    currentDraft: { subject: 'Edited subject', body: 'Edited body for Private Guardian: private@example.test' }, feedback: 'Make it shorter' });
  assert.equal(rewritten.status, 200, JSON.stringify(rewritten.data));
  const rewrite = JSON.parse(calls[0].messages[0].content);
  assert.match(rewrite.currentDraft.body, /Edited body/);
  assert.doesNotMatch(rewrite.currentDraft.body, /private@example|Private Guardian/);
  assert.equal(rewrite.feedback, 'Make it shorter');
  assert.equal((await send({ ...input, operation: 'regenerate' })).status, 200);
  assert.equal(JSON.parse(calls[1].messages[0].content).currentDraft, undefined);
  assert.equal(await count(), 2);
}));

test('F09 POST: invalid, out-of-scope, archived and stale context makes zero calls and charges', async () => withCase(async ({ f, http, input, send, count, calls }) => {
  for (const body of [{ ...input, notes: 'legacy' }, { ...input, leadId: randomUUID() },
    { ...input, courseId: randomUUID() }, { ...input, purpose: 'trial_reminder' },
    { ...input, operation: 'rewrite', currentDraft: { subject: 'x', body: 'x' }, feedback: 'a'.repeat(1001) }]) {
    assert.ok([400, 404, 409].includes((await send(body)).status));
  }
  assert.equal((await send(input, await loginFixture(http, f, 'admin'))).status, 403);
  assert.equal((await send(input, await loginFixture(http, f, 'counselorB'))).status, 404);
  await pool.query('UPDATE leads SET archived_at=clock_timestamp(),archived_by=$1 WHERE id=$2', [f.users.manager.id, input.leadId]);
  assert.equal((await send()).status, 409);
  assert.equal(calls.length, 0);
  assert.equal(await count(), 0);
}));

test('F09 POST: shared database admits at most ten concurrent requests across app instances', async () => withCase(async ({ f, input, token, send, calls, count, provider }) => {
  const other = await requestApp({ aiProvider: provider });
  try {
    const second = (await pool.query(`INSERT INTO leads(org_id,team_id,owner_id,full_name,availability_slots,interested_course_id)
      SELECT org_id,team_id,owner_id,'Second synthetic Lead',availability_slots,interested_course_id FROM leads WHERE id=$1 RETURNING id`, [input.leadId])).rows[0].id;
    await pool.query(`INSERT INTO appointments(org_id,lead_id,owner_id,created_by,title,scheduled_at,ends_at,room,status,appointment_type)
      VALUES ($1,$2,$3,$3,'Synthetic assessment',clock_timestamp()-interval '2 hours',clock_timestamp()-interval '1 hour',
        'Synthetic Room','completed','placement_test')`, [f.orgId, second, f.users.counselorA.id]);
    const appt = (await pool.query('SELECT id FROM appointments WHERE lead_id=$1', [second])).rows[0].id;
    await pool.query(`INSERT INTO trial_results(org_id,lead_id,appointment_id,score_value,recommended_level,created_by,updated_by)
      VALUES ($1,$2,$3,80,'B2',$4,$4)`, [f.orgId, second, appt, f.users.counselorA.id]);
    const responses = await Promise.all(Array.from({ length: 14 }, (_, i) => send(
      { ...input, leadId: i % 2 ? second : input.leadId }, token, i % 2 ? other : undefined)));
    assert.equal(responses.filter((response) => response.status === 200).length, 10, JSON.stringify(responses.map((r) => r.data)));
    assert.equal(responses.filter((response) => response.status === 429).length, 4);
    assert.equal(await count(), 10);
    assert.equal(calls.length, 10);
    for (const response of responses.filter((r) => r.status === 429)) {
      assert.equal(response.data.code, 'AI_QUOTA_EXCEEDED');
      assert.equal(response.data.details.remaining, 0);
      assert.ok(Number(response.headers.get('retry-after')) > 0);
    }
  } finally { await other.close(); }
}));

test('F09 POST: dispatched invalid output and provider failures retain allowance', async () => {
  for (const work of [() => textMessage({ subject: '', body: '' }), () => { throw new Error('private-provider-sentinel'); }]) {
    await withCase(async ({ send, count, calls }) => {
      const response = await send();
      assert.equal(response.status, 503);
      assert.equal(response.data.details.remaining, 9);
      assert.doesNotMatch(JSON.stringify(response.data), /private-provider-sentinel/);
      assert.equal(await count(), 1);
      assert.equal(calls.length, 1);
    }, { controlled: controlledProvider(work) });
  }
});

test('F09 POST: disabled provider and known pre-dispatch failure consume no allowance', async () => {
  const disabled = createAIProvider({ aiMode: 'disabled', nodeEnv: 'test' });
  const failure = createAIProvider({ aiMode: 'live', nodeEnv: 'test', anthropicKey: 'synthetic-key', aiModel: 'synthetic-model' },
    { createClient: () => { throw new Error('Synthetic pre-dispatch failure'); } });
  for (const provider of [disabled, failure]) {
    await withCase(async ({ send, count }) => {
      assert.equal((await send()).data.code, 'AI_UNAVAILABLE');
      assert.equal(await count(), 0);
    }, { controlled: { provider } });
  }
});

test('F09 POST: stalled dispatched provider times out without retry and consumes one attempt', async () => withCase(async ({ send, count, calls }) => {
  const started = performance.now();
  const response = await send();
  assert.equal(response.status, 504, JSON.stringify(response.data));
  assert.equal(response.data.code, 'PROVIDER_TIMEOUT');
  assert.ok(performance.now() - started < 2000);
  assert.equal(calls.length, 1);
  assert.equal(await count(), 1);
}, { timeout: 500, controlled: controlledProvider((_params, { signal }) => new Promise((resolve, reject) => {
  signal.addEventListener('abort', () => reject(new Error('Synthetic cancelled work')), { once: true });
})) }));

test('F09 quota: expiry is pruned on admission and bounded maintenance cleans inactive users', async () => withCase(async ({ f, send, count }) => {
  await pool.query(`INSERT INTO ai_generation_attempts(org_id,user_id,accepted_at)
    SELECT $1,$2,clock_timestamp()-interval '61 minutes' FROM generate_series(1,12)`, [f.orgId, f.users.counselorA.id]);
  assert.equal((await send()).status, 200);
  assert.equal(await count(), 1);
  await pool.query(`INSERT INTO ai_generation_attempts(org_id,user_id,accepted_at)
    VALUES ($1,$2,clock_timestamp()-interval '61 minutes')`, [f.orgId, f.users.inactiveCounselor.id]);
  await pruneExpiredAIQuota();
  assert.equal(await count(), 1);
}));

test('F09 retired history/update/approve/discard routes return authenticated 404 without mutations', async () => withCase(async ({ http, token, f, input }) => {
  const id = (await pool.query(`INSERT INTO email_drafts(org_id,lead_id,purpose,subject,body,created_by)
    VALUES ($1,$2,'consultation','Historical subject','Historical body',$3) RETURNING id`, [f.orgId, input.leadId, f.users.counselorA.id])).rows[0].id;
  const before = (await pool.query('SELECT * FROM email_drafts WHERE id=$1', [id])).rows;
  for (const [method, suffix] of [['GET', ''], ['PATCH', `/${id}`], ['POST', `/${id}/approve`], ['POST', `/${id}/discard`]]) {
    const response = await http.request('/api/ai/email-drafts' + suffix, { method, token, ...(method !== 'GET' ? { body: { subject: 'Attempted change' } } : {}) });
    assert.equal(response.status, 404);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
  assert.deepEqual((await pool.query('SELECT * FROM email_drafts WHERE id=$1', [id])).rows, before);
}));

test('F09 admission: lock wait rechecks disabled identity and never dispatches or reserves', async () => withCase(async ({ f, send, count, calls }) => {
  const lock = await pool.connect();
  const key = `nexus:f09:quota:${f.orgId}:${f.users.counselorA.id}`;
  try {
    await lock.query('SELECT pg_advisory_lock(hashtextextended($1,0))', [key]);
    const pending = send();
    let waiting = false;
    for (let i = 0; i < 50; i++) {
      const { rows: [row] } = await pool.query(`SELECT count(*)::int AS count FROM pg_stat_activity
        WHERE datname=current_database() AND wait_event='advisory'`);
      if (row.count) { waiting = true; break; }
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    assert.ok(waiting, 'request must reach quota lock before identity changes');
    await pool.query('UPDATE users SET is_active=false WHERE id=$1 AND org_id=$2', [f.users.counselorA.id, f.orgId]);
    await lock.query('SELECT pg_advisory_unlock(hashtextextended($1,0))', [key]);
    assert.equal((await pending).status, 401);
    assert.equal(calls.length, 0);
    assert.equal(await count(), 0);
  } finally { await lock.query('SELECT pg_advisory_unlock_all()'); lock.release(); }
}));

test('F09 admission: deadline during quota lock wait cannot create a late reservation', async () => withCase(async ({ f, send, count, calls }) => {
  const lock = await pool.connect();
  try {
    await lock.query('SELECT pg_advisory_lock(hashtextextended($1,0))', [`nexus:f09:quota:${f.orgId}:${f.users.counselorA.id}`]);
    assert.equal((await send()).status, 504);
    // Force a DB-side budget to elapse before the outer JS timer. This models
    // timer rounding/scheduling and must remain a timeout, not unavailable/500.
    await assert.rejects(withAIDeadline((scope) => withAITransaction({ ...scope, remainingMs: () => 10 },
      (client) => client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',
        [`nexus:f09:quota:${f.orgId}:${f.users.counselorA.id}`])), { timeout: 1000 }),
    (error) => error.status === 504 && error.details?.code === 'PROVIDER_TIMEOUT');
    await lock.query('SELECT pg_advisory_unlock_all()');
    await new Promise((resolve) => setTimeout(resolve, 100));
    assert.equal(await count(), 0);
    assert.equal(calls.length, 0);
  } finally { await lock.query('SELECT pg_advisory_unlock_all()'); lock.release(); }
}, { timeout: 200 }));

test('F09 disconnect aborts a dispatched provider, retains the attempt, and holds no quota lock during AI work', async () => {
  let started; let sawAbort = false; let locks;
  const dispatched = new Promise((resolve) => { started = resolve; });
  const controlled = controlledProvider(async (_params, { signal }) => {
    locks = (await pool.query("SELECT count(*)::int AS count FROM pg_locks WHERE locktype='advisory' AND granted")).rows[0].count;
    started();
    return new Promise((resolve, reject) => signal.addEventListener('abort', () => {
      sawAbort = true; reject(new Error('Synthetic disconnect'));
    }, { once: true }));
  });
  await withCase(async ({ http, token, input, count }) => {
    const abort = new AbortController();
    const pending = http.request(url, { method: 'POST', token, body: input, signal: abort.signal });
    await dispatched;
    abort.abort();
    await assert.rejects(pending);
    for (let i = 0; i < 50 && !sawAbort; i++) await new Promise((resolve) => setTimeout(resolve, 10));
    assert.ok(sawAbort);
    assert.equal(locks, 0);
    assert.equal(await count(), 1);
  }, { controlled });
});

test('F09 quota maintenance stops cleanly and does not prune after shutdown', async () => withCase(async ({ f, count }) => {
  const insert = () => pool.query(`INSERT INTO ai_generation_attempts(org_id,user_id,accepted_at)
    VALUES ($1,$2,clock_timestamp()-interval '61 minutes')`, [f.orgId, f.users.counselorA.id]);
  await insert();
  const stop = startAIQuotaMaintenance(10);
  try {
    for (let i = 0; i < 50 && await count(); i++) await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(await count(), 0);
  } finally { await stop(); }
  await insert();
  await new Promise((resolve) => setTimeout(resolve, 40));
  assert.equal(await count(), 1);
}));
