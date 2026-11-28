import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });
let accessToken = null;
export const setToken = (t) => { accessToken = t; };

api.interceptors.request.use((cfg) => {
  if (accessToken) cfg.headers.Authorization = `Bearer ${accessToken}`;
  if (/^\/auth\/(login|refresh|logout)(\?|$)/.test(cfg.url || '')) {
    cfg.headers['X-CSRF-Protection'] = '1';
  }
  return cfg;
});

// Automatically refresh the access token after a 401; the refresh token stays in an httpOnly cookie.
let refreshing = null;
api.interceptors.response.use((r) => r, async (err) => {
  const orig = err.config;
  if (err.response?.status === 401 && !orig._retry && !orig.url.startsWith('/auth/')) {
    orig._retry = true;
    // The API's cookieOrigin guard requires this header on /auth/refresh (same as the request interceptor above).
    refreshing ||= axios.post('/api/auth/refresh', {}, { withCredentials: true, headers: { 'X-CSRF-Protection': '1' } })
      .finally(() => { refreshing = null; });
    try {
      const { data } = await refreshing;
      setToken(data.accessToken);
      orig.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(orig);
    } catch {
      setToken(null);
      window.dispatchEvent(new Event('auth:logout'));
    }
  }
  return Promise.reject(err);
});

export default api;
