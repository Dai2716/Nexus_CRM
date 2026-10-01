import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export const NAV = [
  { to: '/', label: 'Dashboard' },
  { to: '/leads', label: 'Học viên tiềm năng' },
  { to: '/pipeline', label: 'Pipeline tuyển sinh' },
  { to: '/students', label: 'Học viên' },
  { to: '/guardians', label: 'Phụ huynh' },
  { to: '/courses', label: 'Khóa học' },
  { to: '/tasks', label: 'Công việc' },
  { to: '/activities', label: 'Hoạt động' },
  { to: '/email-drafts', label: 'Email AI' },
  { to: '/users', label: 'Nhân sự & Team', roles: ['admin', 'manager'] },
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
          <button onClick={logout} style={{ marginTop: 8 }}>Đăng xuất</button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
