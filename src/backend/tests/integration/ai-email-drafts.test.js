import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { authenticate } from '../../src/middleware/auth.js';
import { getEmailLeadContext } from '../../src/modules/ai/email-context.service.js';
import { HttpError } from '../../src/utils/errors.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, loginFixture } from '../helpers/http.js';

// Service integration through real login/session middleware. Production F09
// routes are tested separately when the orchestration task connects them.
let http;
test.before(async () => {
  await assertTestDatabase(pool);
  await runMigrations(pool);
  http = await requestApp();
});
test.after(async () => {
  try { if (http) await http.close(); } finally { await pool.end(); }
});

async function withStaff(run) {
  const fixture = await staffFixture(pool);
  try { return await run(fixture); }
  finally {
    await assertTestDatabase(pool);
    await pool.query('DELETE FROM lead_assignment_history WHERE org_id=$1', [fixture.orgId]);
    await pool.query('DELETE FROM leads WHERE org_id=$1', [fixture.orgId]);
    await fixture.cleanup();
  }
}
const createLead = async (f, ownerId = f.users.counselorA.id, extra = {}) => (await pool.query(`INSERT INTO leads
  (org_id,full_name,guardian_name,email,phone,owner_id,archived_at,archived_by)
  VALUES ($1,'Synthetic Learner','Synthetic Guardian','synthetic@example.test','0900000000',$2,$3,$4) RETURNING id`,
[f.orgId, ownerId, extra.archivedAt ?? null, extra.archivedAt ? f.users.manager.id : null])).rows[0].id;
function authenticatedActor(token) {
  const req = { headers: token ? { authorization: `Bearer ${token}` } : {} };
  return new Promise((resolve, reject) => {
    authenticate(req, {}, (error) => error ? reject(error) : resolve(req.user));
  });
}
const readContext = async (token, leadId) => getEmailLeadContext(await authenticatedActor(token), leadId);
const status = (expected, code) => (error) => error instanceof HttpError && error.status === expected
  && (!code || error.details?.code === code);

test('F09 T005: real Counselor session reads only permitted Lead projection', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const token = await loginFixture(http, f);
  const result = await readContext(token, leadId);
  assert.deepEqual(result.lead, { id: leadId, displayName: 'Synthetic Learner' });
  assert.deepEqual(result.personalization, { learnerName: 'Synthetic Learner', guardianName: 'Synthetic Guardian',
    senderName: 'Synthetic counselorA' });
  assert.doesNotMatch(JSON.stringify(result), /example\.test|0900000000|password_hash/);
  await assert.rejects(readContext(undefined, leadId), status(401));
}));

test('F09 T005: Manager can read own, team and unassigned Leads but not another team', async () => withStaff(async (f) => {
  const token = await loginFixture(http, f, 'manager');
  for (const owner of [f.users.manager.id, f.users.counselorA.id, null]) {
    const leadId = await createLead(f, owner);
    assert.equal((await readContext(token, leadId)).lead.id, leadId);
  }
  await assert.rejects(readContext(token, await createLead(f, f.users.counselorB.id)), status(404));
}));

test('F09 T005: Admin is forbidden even for an existing Lead in the organization', async () => withStaff(async (f) => {
  const token = await loginFixture(http, f, 'admin');
  await assert.rejects(readContext(token, await createLead(f)), status(403));
}));

test('F09 T005: foreign organization and missing Lead both return scope-hiding 404', async () => withStaff(async (f) => {
  const token = await loginFixture(http, f, 'manager');
  await withStaff(async (other) => {
    await assert.rejects(readContext(token, await createLead(other, null)), status(404));
  });
  await assert.rejects(readContext(token, randomUUID()), status(404));
}));

test('F09 T005: assignment history grants no drafting access to former Counselor', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const formerToken = await loginFixture(http, f);
  await pool.query('UPDATE leads SET owner_id=$1 WHERE id=$2 AND org_id=$3', [f.users.counselorB.id, leadId, f.orgId]);
  await pool.query(`INSERT INTO lead_assignment_history(org_id,lead_id,from_owner_id,to_owner_id,actor_id,note)
    VALUES ($1,$2,$3,$4,$5,'Synthetic handover')`,
  [f.orgId, leadId, f.users.counselorA.id, f.users.counselorB.id, f.users.manager.id]);
  await assert.rejects(readContext(formerToken, leadId), status(404));
  const currentToken = await loginFixture(http, f, 'counselorB');
  assert.equal((await readContext(currentToken, leadId)).lead.id, leadId);
}));

test('F09 T005: archived Lead conflicts only after scope authorization', async () => withStaff(async (f) => {
  const leadId = await createLead(f, f.users.counselorA.id, { archivedAt: new Date() });
  await assert.rejects(readContext(await loginFixture(http, f), leadId), status(409, 'ARCHIVED_LEAD'));
  await assert.rejects(readContext(await loginFixture(http, f, 'counselorB'), leadId), status(404));
}));

test('F09 T005: service rechecks session revocation after middleware authentication', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const token = await loginFixture(http, f);
  const actor = await authenticatedActor(token);
  await pool.query('UPDATE auth_sessions SET revoked_at=clock_timestamp() WHERE id=$1 AND user_id=$2', [actor.sessionId, actor.id]);
  await assert.rejects(getEmailLeadContext(actor, leadId), status(401));
  await assert.rejects(readContext(token, leadId), status(401));
}));

test('F09 T005: service rechecks session expiry after middleware authentication', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const actor = await authenticatedActor(await loginFixture(http, f));
  await pool.query(`UPDATE auth_sessions SET created_at=clock_timestamp()-interval '2 seconds',
    expires_at=clock_timestamp()-interval '1 second' WHERE id=$1 AND user_id=$2`,
    [actor.sessionId, actor.id]);
  await assert.rejects(getEmailLeadContext(actor, leadId), status(401));
}));

test('F09 T005: service rechecks account activation after middleware authentication', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const actor = await authenticatedActor(await loginFixture(http, f));
  await pool.query('UPDATE users SET is_active=false WHERE id=$1 AND org_id=$2', [actor.id, f.orgId]);
  await assert.rejects(getEmailLeadContext(actor, leadId), status(401));
}));

test('F09 T005: service uses changed role and current team rather than stale middleware claims', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const actor = await authenticatedActor(await loginFixture(http, f, 'manager'));
  await pool.query('UPDATE users SET team_id=$1 WHERE id=$2 AND org_id=$3', [f.teams[1], actor.id, f.orgId]);
  await assert.rejects(getEmailLeadContext(actor, leadId), status(404));
  await pool.query("UPDATE users SET role='admin' WHERE id=$1 AND org_id=$2", [actor.id, f.orgId]);
  await assert.rejects(getEmailLeadContext(actor, leadId), status(403));
}));

test('F09 T005: service binds refreshed identity to authenticated organization', async () => withStaff(async (f) => {
  const leadId = await createLead(f);
  const actor = await authenticatedActor(await loginFixture(http, f));
  await assert.rejects(getEmailLeadContext({ ...actor, orgId: randomUUID() }, leadId), status(401));
}));
