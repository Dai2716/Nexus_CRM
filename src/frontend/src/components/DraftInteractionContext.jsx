import { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { useBlocker } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useLanguage, aiEmailText } from '../i18n';

const Context = createContext(null);
export const useDraftInteraction = () => useContext(Context);

export function DraftInteractionProvider({ children }) {
  const active = useRef(null);
  const { user } = useAuth();
  const { language } = useLanguage();
  const discard = useCallback(() => {
    const current = active.current;
    active.current = null;
    current?.dispose();
  }, []);
  const register = useCallback((dispose) => {
    const item = { dispose };
    active.current = item;
    return () => { if (active.current === item) active.current = null; };
  }, []);
  const confirmDiscard = useCallback(() => {
    if (active.current && !window.confirm(aiEmailText(language, 'This draft is not saved. Discard it and leave?'))) return false;
    discard();
    return true;
  }, [discard, language]);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => Boolean(active.current)
    && `${currentLocation.pathname}${currentLocation.search}${currentLocation.hash}` !== `${nextLocation.pathname}${nextLocation.search}${nextLocation.hash}`);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    if (confirmDiscard()) blocker.proceed(); else blocker.reset();
  }, [blocker, confirmDiscard]);
  useEffect(() => {
    const unload = (event) => {
      if (!active.current) return;
      event.preventDefault(); event.returnValue = '';
    };
    window.addEventListener('beforeunload', unload);
    window.addEventListener('auth:logout', discard);
    return () => { window.removeEventListener('beforeunload', unload); window.removeEventListener('auth:logout', discard); };
  }, [discard]);
  useEffect(() => {
    if (!user || !['manager', 'counselor'].includes(user.role)) discard();
    return () => discard();
  }, [user?.id, user?.role, discard]);
  return <Context.Provider value={{ register, confirmDiscard }}>{children}</Context.Provider>;
}
