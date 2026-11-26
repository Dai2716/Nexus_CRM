import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export const NAV = [
  { to: '/', label: 'Dashboard' },
  { to: '/leads', label: 'Leads' },
  { to: '/pipeline', label: 'Admissions pipeline' },
  { to: '/students', label: 'Students' },
  { to: '/guardians', label: 'Guardians' },
  { to: '/courses', label: 'Courses' },
  { to: '/tasks', label: 'Tasks' },
  { to: '/activities', label: 'Activities' },
  { to: '/email-drafts', label: 'Email AI' },
  { to: '/users', label: 'Staff & Teams', roles: ['admin', 'manager'] },
  { to: '/audit', label: 'Audit Log', roles: ['admin'] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="layout">
      <aside className="sidebar">
        <strong style={{ marginBottom: 12 }}>Edu CRM</strong>
        {NAV.filter((n) => !n.roles || n.roles.includes(user.role)).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'}>{n.label}</NavLink>
        ))}
        <div style={{ marginTop: 'auto', fontSize: 13 }}>
          {user.fullName} ({user.role})<br />
          <button onClick={logout} style={{ marginTop: 8 }}>Sign out</button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
