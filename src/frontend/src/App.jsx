import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import TeamRequests from './pages/TeamRequests';
import Dashboard from './pages/Dashboard';
import Pipeline from './pages/Pipeline';
import Courses from './pages/Courses';
import * as P from './pages/pages.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="leads" element={<P.Leads />} />
        <Route path="leads/new" element={<ProtectedRoute roles={['counselor', 'manager']}><P.LeadForm /></ProtectedRoute>} />
        <Route path="leads/:id/edit" element={<P.LeadForm />} />
        <Route path="leads/:id" element={<P.LeadDetail />} />
        <Route path="appointments" element={<ProtectedRoute roles={['counselor','manager']}><P.Appointments /></ProtectedRoute>} />
        <Route path="pipeline" element={<Pipeline />} />
        <Route path="students" element={<P.Students />} />
        <Route path="students/:id" element={<P.StudentDetail />} />
        <Route path="guardians" element={<P.Guardians />} />
        <Route path="courses" element={<Courses />} />
        <Route path="tasks" element={<ProtectedRoute roles={['manager', 'counselor']}><P.Tasks /></ProtectedRoute>} />
        <Route path="activities" element={<P.Activities />} />
        <Route path="email-drafts" element={<P.EmailDrafts />} />
        <Route path="users" element={<ProtectedRoute roles={['admin', 'manager']}><P.Users /></ProtectedRoute>} />
        <Route path="team-requests" element={<ProtectedRoute roles={['manager']}><TeamRequests /></ProtectedRoute>} />
        <Route path="lead-handovers" element={<ProtectedRoute roles={['manager']}><P.LeadHandoverInbox /></ProtectedRoute>} />
        <Route path="audit" element={<ProtectedRoute roles={['admin']}><P.AuditLog /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
