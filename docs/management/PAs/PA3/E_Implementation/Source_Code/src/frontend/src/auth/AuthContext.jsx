import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, { setToken } from '../api/client';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const apply = (data) => { setToken(data.accessToken); setUser(data.user); };

  useEffect(() => {
    api.post('/auth/refresh').then((r) => apply(r.data)).catch(() => {}).finally(() => setLoading(false));
    const onLogout = () => setUser(null);
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  const login = useCallback(async (email, password) => apply((await api.post('/auth/login', { email, password })).data), []);
  const logout = useCallback(async () => { await api.post('/auth/logout'); setToken(null); setUser(null); }, []);

  return <Ctx.Provider value={{ user, loading, login, logout }}>{children}</Ctx.Provider>;
}
