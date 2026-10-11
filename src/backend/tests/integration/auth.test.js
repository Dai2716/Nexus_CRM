import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createHash, randomUUID } from 'node:crypto';
import { pool } from '../../src/db/pool.js';
import { env } from '../../src/config/env.js';
import { runMigrations } from '../../src/db/migration-runner.js';
import { assertTestDatabase } from '../helpers/guard.js';
import { staffFixture } from '../helpers/fixtures.js';
import { requestApp, cookieHeaders } from '../helpers/http.js';

const refreshCookie = (result) => result.headers.get('set-cookie')?.split(';')[0];
const tokenHash = (cookie) => createHash('sha256').update(cookie.slice(cookie.indexOf('=') + 1)).digest('hex');
const post = (http, path, options = {}) => http.request(`/api/auth/${path}`, { method: 'POST', headers: cookieHeaders, ...options });
const login = (http, fixture, role = 'counselorA') => post(http, 'login', { body: { email: fixture.users[role].email, password: fixture.password } });
async function usingStaff(run) {
  const fixture = await staffFixture(pool), http = await requestApp();
  try { await run(fixture, http); }
  finally { await http.close(); await fixture.cleanup(); }
}
test.before(async () => { await assertTestDatabase(pool); await runMigrations(pool); });
test.beforeEach(async () => { await assertTestDatabase(pool); await pool.query('DELETE FROM auth_login_limits'); });
test.after(async () => {
  await assertTestDatabase(pool); await pool.query('DELETE FROM auth_login_limits'); await pool.end();
});

test('BE-08 normalized login creates owner-linked session, safe identity/cookie; registration removed', async () => {
  await usingStaff(async (f, http) => {
    const result = await post(http, 'login', { body: { email: ` ${f.users.counselorA.email.toUpperCase()} `, password: f.password } });
    assert.equal(result.status, 200);
    assert.deepEqual(Object.keys(result.data).sort(), ['accessToken','user']);
    assert.deepEqual(Object.keys(result.data.user).sort(), ['email','fullName','id','orgId','role','teamId']);
    const claims = jwt.verify(result.data.accessToken, env.jwtSecret);
    assert.equal(claims.sub, f.users.counselorA.id); assert.ok(claims.sid);
    const cookie = refreshCookie(result); assert.match(cookie, /^refreshToken=[a-f0-9]{96}$/);
    const setCookie = result.headers.get('set-cookie');
    for (const flag of ['HttpOnly','SameSite=Lax','Path=/api/auth']) assert.ok(setCookie.includes(flag));
    assert.ok(!setCookie.includes('Secure')); assert.equal(result.headers.get('cache-control'), 'no-store');
    const token = (await pool.query('SELECT * FROM refresh_tokens WHERE token_hash=$1', [tokenHash(cookie)])).rows[0];
    assert.equal(token.session_id, claims.sid); assert.equal(token.user_id, claims.sub);
    const me = await http.request('/api/auth/me', { token: result.data.accessToken });
    assert.equal(me.status, 200); assert.deepEqual(me.data, result.data.user);
    const count = (await pool.query('SELECT count(*)::int count FROM organizations')).rows[0].count;
    const register = await post(http, 'register', { token: result.data.accessToken, body: { orgName: 'Unwanted', email: 'no@example.test', fullName: 'No Signup', password: f.password } });
    assert.equal(register.status, 404);
    assert.equal((await pool.query('SELECT count(*)::int count FROM organizations')).rows[0].count, count);
    assert.ok(!JSON.stringify(result.data).includes(f.password));
  });
});

test('BE-08 wrong/missing/inactive credentials uniform; input rejected; DB rate guard ignores spoofed IP', async () => {
  await usingStaff(async (f, http) => {
    const outputs = [];
    for (const body of [
      { email: f.users.counselorA.email, password: 'wrong-synthetic' },
      { email: 'missing@example.test', password: f.password },
      { email: f.users.inactiveCounselor.email, password: f.password },
    ]) { const result = await post(http, 'login', { body }); assert.equal(result.status, 401); outputs.push([result.data.code,result.data.message]); }
    assert.deepEqual(outputs[0], outputs[1]); assert.deepEqual(outputs[1], outputs[2]);
    for (const body of [{ email: 'bad', password: 'x' }, { email: f.users.admin.email },
      { email: f.users.admin.email, password: f.password, role: 'admin' },
      { email: f.users.admin.email, password: 'é'.repeat(37) }]) {
      assert.equal((await post(http, 'login', { body })).status, 400);
    }
    for (let i=3; i<10; i++) assert.equal((await post(http, 'login', { body: { email: 'missing@example.test', password: f.password }, headers: { ...cookieHeaders, 'X-Forwarded-For': `192.0.2.${i}` } })).status, 401);
    const http2 = await requestApp();
    try {
      const limited = await login(http2, f); assert.equal(limited.status, 429);
      assert.equal(limited.data.code, 'RATE_LIMITED'); assert.ok(Number(limited.headers.get('retry-after')) > 0);
    } finally { await http2.close(); }
    const rate = (await pool.query('SELECT * FROM auth_login_limits')).rows[0];
    assert.match(rate.key, /^[a-f0-9]{64}$/); assert.ok(!JSON.stringify(rate).includes('127.0.0.1'));
    await pool.query("UPDATE auth_login_limits SET window_started_at=now()-interval '16 minutes'");
    assert.equal((await login(http, f)).status, 200);
  });
});

test('BE-09 atomic refresh has one winner, preserves session expiry, rolls back replacement failure', async () => {
  await usingStaff(async (f, http) => {
    const initial = await login(http, f), cookie = refreshCookie(initial);
    const sid = jwt.decode(initial.data.accessToken).sid;
    const before = (await pool.query('SELECT expires_at FROM auth_sessions WHERE id=$1', [sid])).rows[0];
    const results = await Promise.all([post(http, 'refresh', { cookie }), post(http, 'refresh', { cookie })]);
    assert.deepEqual(results.map(r => r.status).sort(), [200,401]);
    const winner = results.find(r => r.status===200); const rotated = refreshCookie(winner);
    assert.notEqual(rotated, cookie); assert.equal(jwt.decode(winner.data.accessToken).sid, sid);
    assert.deepEqual((await pool.query('SELECT expires_at FROM auth_sessions WHERE id=$1', [sid])).rows[0], before);
    assert.equal((await http.request('/api/auth/me', { token: initial.data.accessToken })).status, 200);
    await pool.query(`CREATE FUNCTION nexus_auth_reject() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN IF NEW.user_id='${f.users.counselorA.id}'::uuid THEN RAISE EXCEPTION 'synthetic token write failure'; END IF; RETURN NEW; END $$;
      CREATE TRIGGER nexus_auth_reject BEFORE INSERT ON refresh_tokens FOR EACH ROW EXECUTE FUNCTION nexus_auth_reject()`);
    try {
      assert.equal((await post(http, 'refresh', { cookie: rotated })).status, 500);
      assert.equal((await pool.query('SELECT revoked_at FROM refresh_tokens WHERE token_hash=$1', [tokenHash(rotated)])).rows[0].revoked_at, null);
    } finally { await pool.query('DROP TRIGGER nexus_auth_reject ON refresh_tokens; DROP FUNCTION nexus_auth_reject()'); }
    assert.equal((await post(http, 'refresh', { cookie: rotated })).status, 200);
  });
});

test('BE-09 logout with rotated cookie revokes its access/refresh and leaves another session valid', async () => {
  await usingStaff(async (f, http) => {
    const first = await login(http, f), second = await login(http, f);
    const refreshed = await post(http, 'refresh', { cookie: refreshCookie(first) });
    const out = await post(http, 'logout', { cookie: refreshCookie(first) });
    assert.equal(out.status, 204); const clear = out.headers.get('set-cookie');
    for (const flag of ['HttpOnly','SameSite=Lax','Path=/api/auth']) assert.ok(clear.includes(flag));
    assert.equal((await http.request('/api/leads', { token: first.data.accessToken })).status, 401);
    assert.equal((await post(http, 'refresh', { cookie: refreshCookie(refreshed) })).status, 401);
    assert.equal((await http.request('/api/auth/me', { token: second.data.accessToken })).status, 200);
    assert.equal((await post(http, 'logout', { cookie: refreshCookie(first) })).status, 204);
    assert.equal((await post(http, 'logout')).status, 204);
    assert.equal((await post(http, 'logout', { cookie: 'refreshToken=invalid' })).status, 204);
  });
});

test('BE-09 password change verifies old password and revokes every session; concurrent refresh cannot survive', async () => {
  await usingStaff(async (f, http) => {
    const a=await login(http,f), b=await login(http,f); const newPassword='synthetic-new-password-2026';
    assert.equal((await post(http,'change-password',{ token:a.data.accessToken,body:{oldPassword:'wrong',newPassword} })).status,401);
    assert.equal((await post(http,'change-password',{ cookie:refreshCookie(a),body:{oldPassword:f.password,newPassword} })).status,401);
    assert.equal((await post(http,'change-password',{ token:a.data.accessToken,body:{oldPassword:f.password,newPassword:'é'.repeat(37)} })).status,400);
    const results=await Promise.all([
      post(http,'change-password',{ token:a.data.accessToken,body:{oldPassword:f.password,newPassword} }),
      post(http,'refresh',{cookie:refreshCookie(b)}),
    ]);
    assert.equal(results[0].status,204); assert.ok([200,401].includes(results[1].status));
    for (const token of [a.data.accessToken,b.data.accessToken,results[1].data?.accessToken].filter(Boolean)) {
      assert.equal((await http.request('/api/auth/me',{token})).status,401);
    }
    assert.equal((await login(http,f)).status,401);
    const correct=await post(http,'login',{body:{email:f.users.counselorA.email,password:newPassword}});
    assert.equal(correct.status,200);
    assert.equal((await post(http,'refresh',{cookie:refreshCookie(a)})).status,401);
    const row=(await pool.query('SELECT password_hash FROM users WHERE id=$1',[f.users.counselorA.id])).rows[0];
    assert.ok(await bcrypt.compare(newPassword,row.password_hash));
  });
});

test('BE-09 failed password revocation rolls back hash, session and refresh state', async () => {
  await usingStaff(async (f,http) => {
    const current=await login(http,f), before=(await pool.query('SELECT password_hash FROM users WHERE id=$1',[f.users.counselorA.id])).rows[0];
    await pool.query(`CREATE FUNCTION nexus_auth_reject() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN IF NEW.user_id='${f.users.counselorA.id}'::uuid THEN RAISE EXCEPTION 'synthetic revoke failure'; END IF; RETURN NEW; END $$;
      CREATE TRIGGER nexus_auth_reject BEFORE UPDATE ON refresh_tokens FOR EACH ROW EXECUTE FUNCTION nexus_auth_reject()`);
    try {
      const response=await post(http,'change-password',{token:current.data.accessToken,body:{oldPassword:f.password,newPassword:'synthetic-rollback-password'}});
      assert.equal(response.status,500);
      assert.deepEqual((await pool.query('SELECT password_hash FROM users WHERE id=$1',[f.users.counselorA.id])).rows[0],before);
      assert.equal((await http.request('/api/auth/me',{token:current.data.accessToken})).status,200);
    } finally { await pool.query('DROP TRIGGER nexus_auth_reject ON refresh_tokens; DROP FUNCTION nexus_auth_reject()'); }
  });
});

test('BE-10 rejects missing/forged/expired/bad-algorithm/legacy/wrong-owner tokens and reads current role/team', async () => {
  await usingStaff(async (f,http) => {
    const current=await login(http,f), claims=jwt.decode(current.data.accessToken);
    const sign=(payload,options={}) => jwt.sign(payload,env.jwtSecret,{algorithm:'HS256',issuer:'nexus-crm-api',audience:'nexus-crm',expiresIn:'15m',...options});
    const bad=[undefined,'forged',jwt.sign({sub:claims.sub,sid:claims.sid},'wrong-secret'),
      sign({sub:claims.sub,sid:claims.sid},{expiresIn:-1}),sign({sub:claims.sub,sid:claims.sid},{algorithm:'HS512'}),
      sign({sub:claims.sub}),sign({sub:claims.sub,sid:randomUUID()}),sign({sub:'bad',sid:claims.sid}),
      sign({sub:f.users.admin.id,sid:claims.sid}),sign({sub:claims.sub,sid:claims.sid},{audience:'other'})];
    for (const token of bad) assert.equal((await http.request('/api/leads',{token})).status,401);
    const elevated=sign({sub:claims.sub,sid:claims.sid,role:'admin',orgId:randomUUID()});
    assert.equal((await http.request('/api/audit-logs',{token:elevated})).status,403);
    await pool.query("UPDATE users SET role='manager',team_id=$2 WHERE id=$1",[claims.sub,f.teams[1]]);
    const me=await http.request('/api/auth/me',{token:current.data.accessToken});
    assert.equal(me.data.role,'manager');assert.equal(me.data.teamId,f.teams[1]);
    await pool.query('UPDATE users SET is_active=false WHERE id=$1',[claims.sub]);
    assert.equal((await http.request('/api/leads',{token:current.data.accessToken})).status,401);
    assert.equal((await post(http,'refresh',{cookie:refreshCookie(current)})).status,401);
    await pool.query('DELETE FROM users WHERE id=$1',[claims.sub]);
    assert.equal((await http.request('/api/auth/me',{token:current.data.accessToken})).status,401);
  });
});

test('BE-10 session/refresh expiry block access and rotation; CSRF denies cookie mutations; health public', async () => {
  await usingStaff(async (f,http) => {
    const current=await login(http,f),sid=jwt.decode(current.data.accessToken).sid;
    for (const path of ['login','refresh','logout']) {
      for (const headers of [{},{Origin:cookieHeaders.Origin},{...cookieHeaders,Origin:'https://evil.example.test'},{...cookieHeaders,'X-CSRF-Protection':'0'}]) {
        const result=await post(http,path,{headers,cookie:refreshCookie(current),body:{email:f.users.counselorA.email,password:f.password}});
        assert.equal(result.status,403);
      }
    }
    await pool.query("UPDATE refresh_tokens SET created_at=now()-interval '2 days',expires_at=now()-interval '1 day' WHERE session_id=$1",[sid]);
    assert.equal((await post(http,'refresh',{cookie:refreshCookie(current)})).status,401);
    await pool.query("UPDATE auth_sessions SET created_at=now()-interval '2 days',expires_at=now()-interval '1 day' WHERE id=$1",[sid]);
    assert.equal((await http.request('/api/leads',{token:current.data.accessToken})).status,401);
    assert.equal((await post(http,'refresh',{cookie:refreshCookie(current)})).status,401);
    assert.equal((await http.request('/api/health/live')).status,200);
    const cors=await http.request('/api/auth/login',{method:'OPTIONS',headers:{Origin:cookieHeaders.Origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'x-csrf-protection,content-type'}});
    assert.equal(cors.status,204);assert.match(cors.headers.get('access-control-allow-headers'),/x-csrf-protection/i);
  });
});

test('BE-08 failed credential insertion rolls back session issuance and emits no secret in logs/errors', async () => {
  await usingStaff(async (f,http) => {
    await pool.query(`CREATE FUNCTION nexus_auth_reject() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN IF NEW.user_id='${f.users.counselorA.id}'::uuid THEN RAISE EXCEPTION 'synthetic-private-detail'; END IF; RETURN NEW; END $$;
      CREATE TRIGGER nexus_auth_reject BEFORE INSERT ON refresh_tokens FOR EACH ROW EXECUTE FUNCTION nexus_auth_reject()`);
    const lines=[], previous=console.log; console.log=(line) => lines.push(line);
    try {
      const result=await login(http,f); assert.equal(result.status,500);
      assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1',[f.users.counselorA.id])).rows[0].count,0);
      assert.equal((await pool.query('SELECT count(*)::int count FROM refresh_tokens WHERE user_id=$1',[f.users.counselorA.id])).rows[0].count,0);
      const output=lines.join('')+JSON.stringify(result.data);
      for (const secret of [f.password,f.users.counselorA.email,'synthetic-private-detail']) assert.ok(!output.includes(secret));
    } finally {
      console.log=previous;
      await pool.query('DROP TRIGGER nexus_auth_reject ON refresh_tokens; DROP FUNCTION nexus_auth_reject()');
    }
    assert.equal((await login(http,f)).status,200);
  });
});

test('BE-09 concurrent stale-password login cannot leave a usable session after password change', async () => {
  await usingStaff(async (f,http) => {
    const current=await login(http,f),newPassword='synthetic-race-login-new-password';
    const [change,stale]=await Promise.all([
      post(http,'change-password',{token:current.data.accessToken,body:{oldPassword:f.password,newPassword}}),login(http,f),
    ]);
    assert.equal(change.status,204);assert.ok([200,401].includes(stale.status));
    if (stale.status===200) assert.equal((await http.request('/api/auth/me',{token:stale.data.accessToken})).status,401);
    assert.equal((await pool.query('SELECT count(*)::int count FROM auth_sessions WHERE user_id=$1 AND revoked_at IS NULL',[f.users.counselorA.id])).rows[0].count,0);
    assert.equal((await post(http,'login',{body:{email:f.users.counselorA.email,password:newPassword}})).status,200);
  });
});

test('BE-09 concurrent logout/refresh cannot revive a session; BE-10 guards all private groups and role downgrade', async () => {
  await usingStaff(async (f,http) => {
    for (const path of ['users','teams','courses','guardians','students','leads','pipeline-stages','enrollments','activities','tasks','ai','dashboard','audit-logs','auth/me']) {
      assert.equal((await http.request('/api/'+path)).status,401);
    }
    const current=await login(http,f),cookie=refreshCookie(current);
    const [out,refreshed]=await Promise.all([post(http,'logout',{cookie}),post(http,'refresh',{cookie})]);
    assert.equal(out.status,204);assert.ok([200,401].includes(refreshed.status));
    for (const token of [current.data.accessToken,refreshed.data?.accessToken].filter(Boolean)) assert.equal((await http.request('/api/auth/me',{token})).status,401);
    const admin=await login(http,f,'admin');assert.equal((await http.request('/api/audit-logs',{token:admin.data.accessToken})).status,200);
    await pool.query("UPDATE users SET role='counselor',team_id=$2 WHERE id=$1",[f.users.admin.id,f.teams[0]]);
    assert.equal((await http.request('/api/audit-logs',{token:admin.data.accessToken})).status,403);
  });
});
