import { createBrowserRouter, createRoutesFromElements, RouterProvider, Route, Navigate, Outlet } from 'react-router-dom';
import { DraftInteractionProvider } from './components/DraftInteractionContext';
import ProtectedRoute from './auth/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import TeamRequests from './pages/TeamRequests';
import Dashboard from './pages/Dashboard';
import Pipeline from './pages/Pipeline';
import Courses from './pages/Courses';
import * as P from './pages/pages.jsx';

const router = createBrowserRouter(createRoutesFromElements(
    <Route element={<DraftInteractionProvider><Outlet /></DraftInteractionProvider>}>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<P.RoleLanding dashboard={<Dashboard />} />} />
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
        <Route path="email-drafts" element={<Navigate to="/leads" replace />} />
        <Route path="users" element={<ProtectedRoute roles={['admin', 'manager']}><P.Users /></ProtectedRoute>} />
        <Route path="teams" element={<ProtectedRoute roles={['admin', 'manager']}><P.Teams /></ProtectedRoute>} />
        <Route path="teams/requests" element={<ProtectedRoute roles={['manager']}><TeamRequests /></ProtectedRoute>} />
        <Route path="team-requests" element={<Navigate to="/teams/requests" replace />} />
        <Route path="lead-handovers" element={<ProtectedRoute roles={['manager']}><P.LeadHandoverInbox /></ProtectedRoute>} />
        <Route path="audit" element={<ProtectedRoute roles={['admin']}><P.AuditLog /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
));

export default function App() {
  return <RouterProvider router={router} />;
}
