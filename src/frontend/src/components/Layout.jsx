import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n';
import { useDraftInteraction } from './DraftInteractionContext';

export const NAV = [
  { to: '/', label: 'Dashboard' },
  { to: '/leads', label: 'Leads' },
  { to: '/pipeline', label: 'Admissions pipeline' },
  { to: '/students', label: 'Students' },
  { to: '/guardians', label: 'Guardians' },
  { to: '/courses', label: 'Courses' },
  { to: '/tasks', label: 'Tasks', roles: ['manager', 'counselor'] },
  { to: '/appointments', label: 'Appointments calendar', roles: ['counselor', 'manager'] },
  { to: '/activities', label: 'Activities' },
  { to: '/users', label: 'Staff & Teams', roles: ['admin', 'manager'] },
  { to: '/team-requests', label: 'Team requests', roles: ['manager'] },
  { to: '/lead-handovers', label: 'Lead handovers', roles: ['manager'] },
  { to: '/audit', label: 'Audit Log', roles: ['admin'] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { confirmDiscard } = useDraftInteraction();
  const { pathname } = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  if (user?.role === 'admin' && pathname !== '/users') return <Navigate to="/users" replace />;
  const visibleNav = user?.role === 'admin' ? NAV.filter((item) => item.to === '/users')
    : NAV.filter((item) => !item.roles || item.roles.includes(user.role));
  return (
    <div className="layout">
      <button type="button" className="mobile-nav-toggle" aria-label="Open navigation" aria-expanded={navOpen}
        onClick={() => setNavOpen((open) => !open)}>☰</button>
      {navOpen && <button type="button" className="mobile-nav-backdrop" aria-label="Close navigation" onClick={() => setNavOpen(false)} />}
      <aside className={`sidebar${navOpen ? ' is-open' : ''}`}>
        <div className="brand" data-i18n-skip="true">Nexus CRM<small>EDU EDITION</small></div>
        <hr className="sidebar-divider" />
        <nav className="primary-nav" aria-label="Main navigation">{visibleNav.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} onClick={() => setNavOpen(false)}>{n.label}</NavLink>
        ))}
        </nav>
        <div className="user-box">
          <div className="user-chip">
            <span className="avatar" aria-hidden="true">{(user.fullName || '?').trim().charAt(0).toUpperCase()}</span>
            <span><strong>{user.fullName}</strong><small>{user.role}</small></span>
          </div>
          <details className="settings-menu">
            <summary aria-label="Settings">⚙ <span>Settings</span></summary>
            <div className="settings-popover">
              <button type="button" className="button-secondary" onClick={() => setLanguage(language === 'vi' ? 'en' : 'vi')}>
                {language === 'vi' ? 'Language: Tiếng Việt' : 'Language: English'}
              </button>
              <button type="button" className="button-secondary" onClick={() => { if (confirmDiscard()) logout(); }}>Sign out</button>
            </div>
          </details>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
