import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../api/client';

const csrfHeaders = { 'X-CSRF-Protection': '1' };

function registrationError(requestError, fallback = 'Registration failed. Please try again.') {
  const status = requestError.response?.status;
  return status === 409 ? 'This email is already registered.'
    : status === 400 ? 'Check the form and try again.'
      : status === 429 ? 'Too many registration attempts. Please try again later.'
        : fallback;
}

export default function Register() {
  const { user } = useAuth();
  const [role, setRole] = useState('manager');
  const [counselorFlow, setCounselorFlow] = useState('register');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [teamId, setTeamId] = useState('');
  const [teams, setTeams] = useState([]);
  const [teamsLoading, setTeamsLoading] = useState(false);
  const [teamsError, setTeamsError] = useState(false);
  const [teamsAttempt, setTeamsAttempt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [error, setError] = useState('');
  const [registered, setRegistered] = useState(false);
  const [pendingRequestId, setPendingRequestId] = useState('');
  const [withdrawEmail, setWithdrawEmail] = useState('');
  const [withdrawPassword, setWithdrawPassword] = useState('');
  const [withdrawError, setWithdrawError] = useState('');
  const [withdrawn, setWithdrawn] = useState(false);

  useEffect(() => {
    if (role !== 'counselor') return undefined;
    let active = true;
    setTeamsLoading(true);
    setTeamsError(false);
    api.get('/auth/registration/teams')
      .then(({ data }) => {
        if (!active) return;
        setTeams(Array.isArray(data.data) ? data.data : []);
      })
      .catch(() => {
        if (active) setTeamsError(true);
      })
      .finally(() => {
        if (active) setTeamsLoading(false);
      });
    return () => { active = false; };
  }, [role, teamsAttempt]);

  if (user) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (role === 'manager') {
        await api.post('/auth/register', { fullName, email, password, role: 'manager' }, { headers: csrfHeaders });
        setPassword('');
        setRegistered(true);
        return;
      }

      const response = counselorFlow === 'register'
        ? await api.post('/auth/register', { fullName, email, password, role: 'counselor', teamId }, { headers: csrfHeaders })
        : await api.post('/auth/registration/counselor-requests/reapply', { email, password, teamId }, { headers: csrfHeaders });
      setPassword('');
      setPendingRequestId(response.data.requestId);
      setFullName('');
      setEmail('');
      setWithdrawEmail('');
      setWithdrawPassword('');
    } catch (requestError) {
      const status = requestError.response?.status;
      setError(counselorFlow === 'reapply' && status === 401 ? 'The email or password is incorrect.'
        : counselorFlow === 'reapply' && status === 409 ? 'Unable to reapply. Check the details and try again.'
          : registrationError(requestError, 'Unable to submit the request. Please try again.'));
    } finally {
      if (role === 'counselor') setPassword('');
      setSubmitting(false);
    }
  };

  const withdraw = async (event) => {
    event.preventDefault();
    setWithdrawError('');
    setWithdrawing(true);
    try {
      await api.post('/auth/registration/counselor-requests/withdraw', {
        email: withdrawEmail,
        password: withdrawPassword,
        requestId: pendingRequestId,
      }, { headers: csrfHeaders });
      setPendingRequestId('');
      setWithdrawEmail('');
      setWithdrawn(true);
    } catch (requestError) {
      const status = requestError.response?.status;
      setWithdrawError(status === 401 ? 'The email or password is incorrect.'
        : status === 404 ? 'This request is no longer available.'
          : status === 429 ? 'Too many registration attempts. Please try again later.'
            : 'Unable to withdraw the request. Please try again.');
    } finally {
      setWithdrawPassword('');
      setWithdrawing(false);
    }
  };

  const startAnotherRequest = () => {
    setWithdrawn(false);
    setCounselorFlow('reapply');
    setError('');
    setEmail('');
    setPassword('');
    setTeamId('');
  };

  return (
    <section className="card login">
      {registered ? (
        <div>
          <h2>Registration complete</h2>
          <p role="status">Your Manager account and team are ready. Sign in with your email and password to continue.</p>
          <Link to="/login">Sign in</Link>
        </div>
      ) : pendingRequestId ? (
        <div>
          <h2>Counselor request submitted</h2>
          <p role="status">Your request is pending Manager review. You cannot sign in or access the CRM while it is pending.</p>
          <form onSubmit={withdraw}>
            <h3>Withdraw your request</h3>
            <input
              autoComplete="email"
              type="email"
              maxLength={254}
              required
              value={withdrawEmail}
              onChange={(event) => setWithdrawEmail(event.target.value)}
              placeholder="Email"
            />
            <input
              autoComplete="current-password"
              type="password"
              required
              value={withdrawPassword}
              onChange={(event) => setWithdrawPassword(event.target.value)}
              placeholder="Password"
            />
            {withdrawError && <p className="error" role="alert">{withdrawError}</p>}
            <button type="submit" disabled={withdrawing}>
              {withdrawing ? 'Withdrawing request…' : 'Withdraw request'}
            </button>
          </form>
        </div>
      ) : withdrawn ? (
        <div>
          <h2>Request withdrawn</h2>
          <p role="status">Your request has been withdrawn. You can submit a new request using your existing account.</p>
          <button type="button" onClick={startAnotherRequest}>Submit another request</button>
        </div>
      ) : (
        <>
          <h2>{role === 'manager' ? 'Manager registration' : 'Counselor registration'}</h2>
          <label>
            Role
            <select value={role} onChange={(event) => { setRole(event.target.value); setError(''); }}>
              <option value="manager">Manager</option>
              <option value="counselor">Counselor</option>
            </select>
          </label>
          {role === 'counselor' && (
            <label>
              Registration type
              <select value={counselorFlow} onChange={(event) => { setCounselorFlow(event.target.value); setError(''); }}>
                <option value="register">Request to join a team</option>
                <option value="reapply">Reapply with an existing account</option>
              </select>
            </label>
          )}
          {teamsLoading && role === 'counselor' && <p role="status">Loading teams…</p>}
          {teamsError && role === 'counselor' && (
            <div role="alert">
              <p className="error">Unable to load teams.</p>
              <button type="button" onClick={() => setTeamsAttempt((attempt) => attempt + 1)}>Retry</button>
            </div>
          )}
          {!teamsLoading && !teamsError && role === 'counselor' && teams.length === 0 && (
            <div>
              <p role="status">No active teams are available. Please try again later.</p>
              <button type="button" onClick={() => setTeamsAttempt((attempt) => attempt + 1)}>Retry</button>
            </div>
          )}
          <form onSubmit={submit}>
            {role === 'manager' || counselorFlow === 'register' ? (
              <input
                autoComplete="name"
                maxLength={200}
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Full name"
              />
            ) : null}
            <input
              autoComplete="email"
              type="email"
              maxLength={254}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email"
            />
            <input
              autoComplete={counselorFlow === 'reapply' && role === 'counselor' ? 'current-password' : 'new-password'}
              type="password"
              minLength={role === 'manager' || counselorFlow === 'register' ? 12 : undefined}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
            />
            {(role === 'manager' || counselorFlow === 'register') && <p>At least 12 characters.</p>}
            {role === 'counselor' && (
              <label>
                Team
                <select
                  required
                  value={teamId}
                  onChange={(event) => setTeamId(event.target.value)}
                  disabled={teamsLoading || teamsError || teams.length === 0}
                >
                  <option value="">Select a team</option>
                  {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
                </select>
              </label>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            <button type="submit" disabled={submitting || (role === 'counselor' && (teamsLoading || teamsError || teams.length === 0))}>
              {submitting
                ? role === 'manager' ? 'Creating account…' : counselorFlow === 'register' ? 'Submitting request…' : 'Reapplying…'
                : role === 'manager' ? 'Create Manager account' : counselorFlow === 'register' ? 'Request to join a team' : 'Reapply for a team'}
            </button>
          </form>
          <p><Link to="/login">Sign in</Link></p>
        </>
      )}
    </section>
  );
}
