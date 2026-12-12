import test from 'node:test';
import assert from 'node:assert/strict';
import { loadEmailLeadContext } from '../../src/modules/ai/email-context.service.js';
import { HttpError } from '../../src/utils/errors.js';

const USER = '00000000-0000-4000-8000-000000000001';
const ORG = '00000000-0000-4000-8000-000000000002';
const SESSION = '00000000-0000-4000-8000-000000000003';
const LEAD = '00000000-0000-4000-8000-000000000004';
const TEAM = '00000000-0000-4000-8000-000000000005';
const identity = { id: USER, orgId: ORG, sessionId: SESSION, role: 'counselor', teamId: TEAM };
const user = (extra = {}) => ({ id: USER, org_id: ORG, team_id: TEAM, role: 'counselor', full_name: 'Synthetic Sender', ...extra });
const lead = (extra = {}) => ({ id: LEAD, full_name: 'Synthetic Learner', guardian_name: 'Synthetic Guardian', archived_at: null, ...extra });
function clientFor(currentUser = user(), currentLead = lead()) {
  const calls = [];
  return { calls, async query(text, params) {
    calls.push({ text, params });
    assert.ok(calls.length <= 2, 'Context must not query unrelated records');
    const value = calls.length === 1 ? currentUser : currentLead;
    return { rows: value ? [value] : [] };
  } };
}
const status = (expected, code) => (error) => error instanceof HttpError && error.status === expected
  && (!code || error.details?.code === code);

test('F09 T005: missing/malformed trusted identity fails before any query', async () => {
  for (const actor of [undefined, null, {}, { ...identity, id: 'bad' }, { ...identity, orgId: undefined },
    { ...identity, sessionId: undefined }]) {
    const client = clientFor();
    await assert.rejects(loadEmailLeadContext(client, actor, LEAD), status(401));
    assert.equal(client.calls.length, 0);
  }
});
test('F09 T005: invalid Lead ID is rejected before querying', async () => {
  const client = clientFor();
  await assert.rejects(loadEmailLeadContext(client, identity, 'bad'), (error) => error.name === 'ZodError');
  assert.equal(client.calls.length, 0);
});
test('F09 T005: identity is bound to current active session and organization', async () => {
  const client = clientFor(null);
  await assert.rejects(loadEmailLeadContext(client, identity, LEAD), status(401));
  assert.equal(client.calls.length, 1);
  assert.deepEqual(client.calls[0].params, [USER, ORG, SESSION]);
  for (const predicate of ['u.is_active', 's.revoked_at IS NULL', 's.expires_at>clock_timestamp()']) {
    assert.ok(client.calls[0].text.includes(predicate));
  }
});
test('F09 T005: database role overrides a stale allowed role and rejects Admin before reading Lead', async () => {
  const client = clientFor(user({ role: 'admin' }));
  await assert.rejects(loadEmailLeadContext(client, identity, LEAD), status(403));
  assert.equal(client.calls.length, 1);
});
test('F09 T005: Counselor uses current ownership without former-owner history', async () => {
  const client = clientFor();
  const result = await loadEmailLeadContext(client, { ...identity, role: 'admin' }, LEAD);
  assert.equal(result.actor.role, 'counselor');
  assert.deepEqual(client.calls[1].params, [LEAD, ORG, USER]);
  assert.match(client.calls[1].text, /l\.owner_id = \$3/);
  assert.doesNotMatch(client.calls[1].text, /lead_assignment_history|IS NULL/);
});
test('F09 T005: Manager uses refreshed team and existing unassigned-Lead policy', async () => {
  const client = clientFor(user({ role: 'manager', team_id: null }));
  const result = await loadEmailLeadContext(client, identity, LEAD);
  assert.equal(result.actor.teamId, null);
  assert.equal(result.actor.role, 'manager');
  assert.deepEqual(client.calls[1].params, [LEAD, ORG, null, USER]);
  assert.match(client.calls[1].text, /OR l\.owner_id IS NULL/);
});
test('F09 T005: absent and inaccessible Leads share a scope-hiding 404', async () => {
  const client = clientFor(user(), null);
  await assert.rejects(loadEmailLeadContext(client, identity, LEAD), status(404));
  assert.match(client.calls[1].text, /l\.org_id=\$2/);
});
test('F09 T005: authorized archived Lead returns a domain conflict', async () => {
  await assert.rejects(loadEmailLeadContext(clientFor(user(), lead({ archived_at: new Date() })), identity, LEAD),
    status(409, 'ARCHIVED_LEAD'));
});
test('F09 T005: named projection excludes unrelated DB fields and keeps personalization private', async () => {
  const client = clientFor(user({ email: 'synthetic-sender@example.test', password_hash: 'synthetic-hash' }),
    lead({ email: 'synthetic-recipient@example.test', phone: '0900000000', dob: '2000-01-01', learning_needs: 'Synthetic private note' }));
  const result = await loadEmailLeadContext(client, identity, LEAD);
  assert.deepEqual(result, { actor: identity, lead: { id: LEAD, displayName: 'Synthetic Learner' },
    personalization: { learnerName: 'Synthetic Learner', guardianName: 'Synthetic Guardian', senderName: 'Synthetic Sender' } });
  assert.doesNotMatch(JSON.stringify(result), /example\.test|0900000000|2000-01-01|synthetic-hash|private note/);
  for (const call of client.calls) assert.doesNotMatch(call.text, /SELECT\s+(?:\w+\.)?\*/i);
});
test('F09 T005: absent guardian is represented explicitly without guessing', async () => {
  const result = await loadEmailLeadContext(clientFor(user(), lead({ guardian_name: null })), identity, LEAD);
  assert.equal(result.personalization.guardianName, null);
});
test('F09 T005: database failures propagate without returning partial context', async () => {
  const failure = new Error('Synthetic DB failure');
  const client = { async query() { throw failure; } };
  await assert.rejects(loadEmailLeadContext(client, identity, LEAD), (error) => error === failure);
});
