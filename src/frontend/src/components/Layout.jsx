import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../api/client';
import { useLanguage } from '../i18n';
import { useDraftInteraction } from './DraftInteractionContext';

const OPERATION_LINKS = [
  { to: '/students', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/tasks', label: 'Tasks', roles: ['manager', 'counselor'] },
  { to: '/appointments', label: 'Appointments calendar', roles: ['counselor', 'manager'] },
  { to: '/activities', label: 'Activities' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { confirmDiscard } = useDraftInteraction();
  const { pathname } = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const [pendingRequests, setPendingRequests] = useState(0);
  const isAdmin = user?.role === 'admin';
  const closeOtherHeaderMenus = (event) => {
    const current = event.currentTarget;
    if (!current.open) return;
    document.querySelectorAll('.app-header details[open]').forEach((menu) => {
      if (menu !== current) menu.open = false;
    });
  };

  useEffect(() => {
    const closeHeaderMenusOutside = (event) => {
      if (event.target instanceof Element && event.target.closest('.app-header details')) return;
      document.querySelectorAll('.app-header details[open]').forEach((menu) => { menu.open = false; });
    };
    const closeHeaderMenusOnEscape = (event) => {
      if (event.key !== 'Escape') return;
      document.querySelectorAll('.app-header details[open]').forEach((menu) => { menu.open = false; });
    };
    document.addEventListener('pointerdown', closeHeaderMenusOutside);
    document.addEventListener('keydown', closeHeaderMenusOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeHeaderMenusOutside);
      document.removeEventListener('keydown', closeHeaderMenusOnEscape);
    };
  }, []);

  useEffect(() => {
    if (user?.role !== 'manager') { setPendingRequests(0); return undefined; }
    let active = true;
    const refresh = () => api.get('/auth/team-membership-requests')
      .then(({ data }) => { if (active) setPendingRequests(Array.isArray(data?.data) ? data.data.length : 0); })
      .catch(() => { if (active) setPendingRequests(0); });
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener('team-membership-requests-changed', refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('team-membership-requests-changed', refresh);
    };
  }, [user?.role, user?.teamId]);

  if (isAdmin && !['/users', '/teams'].includes(pathname)) return <Navigate to="/users" replace />;

  const asideLinks = OPERATION_LINKS.filter((item) => !item.roles || item.roles.includes(user.role));
  const leadsOpen = ['/leads', '/pipeline', '/activities', '/tasks', '/appointments', '/lead-handovers'].some((path) => pathname.startsWith(path));

  return (
    <div className={`layout app-shell${isAdmin ? ' admin-shell' : ''}`}>
      <header className="app-header">
        <div className="header-start">
          <Link className="header-brand" to={isAdmin ? '/users' : '/'}>
            <strong>Nexus CRM</strong><span>EDU EDITION</span>
          </Link>
          {!isAdmin && <button type="button" className="mobile-nav-toggle" aria-label="Open navigation" aria-expanded={navOpen}
            onClick={() => setNavOpen((open) => !open)}>☰</button>}
        </div>
        <div className="header-actions">
          {isAdmin ? <>
            <NavLink className="header-nav-link" to="/users">Staff</NavLink>
            <NavLink className="header-nav-link" to="/teams">Teams</NavLink>
          </> : user?.role === 'manager' && <details className="staff-menu" onToggle={closeOtherHeaderMenus}>
            <summary>Staff &amp; Teams{pendingRequests > 0 && <span className="request-badge" aria-label={`${pendingRequests} pending team requests`}>{pendingRequests}</span>}</summary>
            <div className="staff-popover">
              <NavLink to="/users" onClick={() => setNavOpen(false)}>Staff</NavLink>
              <NavLink to="/teams" onClick={() => setNavOpen(false)}>Teams</NavLink>
              <NavLink to="/teams/requests" onClick={() => setNavOpen(false)}>
                Team requests{pendingRequests > 0 && <span className="request-badge">{pendingRequests}</span>}
              </NavLink>
            </div>
          </details>}
          <details className="settings-menu" onToggle={closeOtherHeaderMenus}>
            <summary aria-label="Settings" title="Settings">⚙</summary>
            <div className="settings-popover">
              <button type="button" className="button-secondary" onClick={() => setLanguage(language === 'vi' ? 'en' : 'vi')}>
                {language === 'vi' ? 'Language: Tiếng Việt' : 'Language: English'}
              </button>
              <button type="button" className="button-secondary" onClick={() => { if (confirmDiscard()) logout(); }}>Sign out</button>
            </div>
          </details>
        </div>
      </header>

      {!isAdmin && <>
        {navOpen && <button type="button" className="mobile-nav-backdrop" aria-label="Close navigation" onClick={() => setNavOpen(false)} />}
        <aside className={`sidebar${navOpen ? ' is-open' : ''}`}>
          <nav className="primary-nav" aria-label="Main navigation">
            <details className="nav-group" open={leadsOpen}>
              <summary>Leads</summary>
              <div className="nav-group-links">
                <NavLink to="/leads" onClick={() => setNavOpen(false)}>Lead list</NavLink>
                <NavLink to="/pipeline" onClick={() => setNavOpen(false)}>Admissions pipeline</NavLink>
                {user?.role === 'manager' && <NavLink to="/lead-handovers" onClick={() => setNavOpen(false)}>Lead handovers</NavLink>}
              </div>
            </details>
            {asideLinks.map((item) => <NavLink key={item.to} to={item.to} onClick={() => setNavOpen(false)}>{item.label}</NavLink>)}
          </nav>
        </aside>
      </>}

      <main className="main"><Outlet /></main>
      <footer className="app-footer">
        <div className="footer-user"><span className="avatar" aria-hidden="true">{(user.fullName || '?').trim().charAt(0).toUpperCase()}</span>
          <span><strong>{user.fullName}</strong><small>{user.role}</small></span>
        </div>
        <span>Nexus CRM · Education admissions workspace</span>
      </footer>
    </div>
  );
}
