import { createApp } from '../../src/app.js';

export async function requestApp() {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    request: async (path, { method = 'GET', body, token } = {}) => {
      const response = await fetch(base + path, { method,
        headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {}) });
      const data = response.status === 204 ? null : await response.json();
      return { status: response.status, data, headers: response.headers };
    },
    close: () => new Promise((resolve) => { server.close(resolve); server.closeAllConnections(); }),
  };
}

export async function loginFixture(http, fixture, role = 'counselorA') {
  const result = await http.request('/api/auth/login', { method: 'POST',
    body: { email: fixture.users[role].email, password: fixture.password } });
  if (result.status !== 200 || !result.data.accessToken) throw new Error('Synthetic fixture login failed');
  return result.data.accessToken; // real password verification/token issuance, no auth bypass
}
