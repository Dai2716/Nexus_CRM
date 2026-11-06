import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n';

export const NAV = [
  { to: '/', label: 'Dashboard' },
  { to: '/leads', label: 'Học viên tiềm năng' },
  { to: '/pipeline', label: 'Admissions pipeline' },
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
  const { language } = useLanguage();
  const navLabels = language === 'vi' ? {
    '/': 'Tổng quan', '/leads': 'Học viên tiềm năng', '/pipeline': 'Quy trình tuyển sinh',
    '/students': 'Học viên', '/guardians': 'Phụ huynh', '/courses': 'Khóa học', '/tasks': 'Công việc',
    '/activities': 'Hoạt động', '/email-drafts': 'Email AI', '/users': 'Nhân sự & Nhóm', '/audit': 'Nhật ký kiểm tra',
  } : {
    '/': 'Dashboard', '/leads': 'Leads', '/pipeline': 'Admissions pipeline', '/students': 'Students',
    '/guardians': 'Guardians', '/courses': 'Courses', '/tasks': 'Tasks', '/activities': 'Activities',
    '/email-drafts': 'AI email', '/users': 'Staff & Teams', '/audit': 'Audit log',
  };
  const changeLanguage = () => {
    localStorage.setItem('edu-crm-language', language === 'vi' ? 'en' : 'vi');
    window.location.reload();
  };
  return (
    <div className="layout">
      <aside className="sidebar">
        <strong style={{ marginBottom: 12 }}>Edu CRM</strong>
        <button type="button" className="language-toggle" onClick={changeLanguage} aria-label={language === 'vi' ? 'Change language to English' : 'Đổi ngôn ngữ sang tiếng Việt'}>
          {language === 'vi' ? 'English' : 'Tiếng Việt'}
        </button>
        {NAV.filter((n) => !n.roles || n.roles.includes(user.role)).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'}>{navLabels[n.to]}</NavLink>
        ))}
        <div style={{ marginTop: 'auto', fontSize: 13 }}>
          {user.fullName} ({user.role})<br />
          <button onClick={logout} style={{ marginTop: 8 }}>{language === 'vi' ? 'Đăng xuất' : 'Sign out'}</button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
