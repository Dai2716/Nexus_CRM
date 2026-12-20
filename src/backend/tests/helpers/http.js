import { createApp } from '../../src/app.js';
import { pool } from '../../src/db/pool.js';
import { assertTestDatabase } from './guard.js';

export const cookieHeaders = { Origin: 'http://localhost:5173', 'X-CSRF-Protection': '1' };

export async function requestApp(options = {}) {
  const server = createApp(options).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    request: async (path, { method = 'GET', body, token, cookie, headers = {}, signal } = {}) => {
      const response = await fetch(base + path, { method, signal,
        headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers },
        ...(body ? { body: JSON.stringify(body) } : {}) });
      const data = response.status === 204 ? null : await response.json();
      return { status: response.status, data, headers: response.headers };
    },
    close: () => new Promise((resolve) => { server.close(resolve); server.closeAllConnections(); }),
  };
}

export async function loginFixture(http, fixture, role = 'counselorA') {
  // Fixture logins share the loopback IP across files; clear the per-IP login limiter (guarded to the isolated test DB).
  await assertTestDatabase(pool);
  await pool.query('DELETE FROM auth_login_limits');
  const result = await http.request('/api/auth/login', { method: 'POST', headers: cookieHeaders,
    body: { email: fixture.users[role].email, password: fixture.password } });
  if (result.status !== 200 || !result.data.accessToken) throw new Error('Synthetic fixture login failed');
  return result.data.accessToken; // real password verification/token issuance, no auth bypass
}
