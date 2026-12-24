import { NavLink, Outlet } from 'react-router-dom';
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
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand" data-i18n-skip="true">Nexus CRM<small>EDU EDITION</small></div>
        <hr className="sidebar-divider" />
        <button type="button" className="language-toggle" data-i18n-skip="true"
          onClick={() => setLanguage(language === 'vi' ? 'en' : 'vi')}
          aria-label={language === 'vi' ? 'Chuyển sang tiếng Anh' : 'Change language to Vietnamese'}>
          {language === 'vi' ? 'English' : 'Tiếng Việt'}
        </button>
        {NAV.filter((n) => !n.roles || n.roles.includes(user.role)).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'}>{n.label}</NavLink>
        ))}
        <div className="user-box">
          <div className="user-chip">
            <span className="avatar" aria-hidden="true">{(user.fullName || '?').trim().charAt(0).toUpperCase()}</span>
            <span><strong>{user.fullName}</strong><small>{user.role}</small></span>
          </div>
          <button type="button" onClick={() => { if (confirmDiscard()) logout(); }}>Sign out</button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
