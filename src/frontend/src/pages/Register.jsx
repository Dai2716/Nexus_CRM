import { useState } from 'react';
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
  const [submitting, setSubmitting] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [error, setError] = useState('');
  const [registered, setRegistered] = useState(false);
  const [pendingRequestId, setPendingRequestId] = useState('');
  const [withdrawEmail, setWithdrawEmail] = useState('');
  const [withdrawPassword, setWithdrawPassword] = useState('');
  const [withdrawError, setWithdrawError] = useState('');
  const [withdrawn, setWithdrawn] = useState(false);
  const [requestStatus, setRequestStatus] = useState(null);
  const [statusError, setStatusError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setStatusError('');
    setSubmitting(true);
    try {
      if (role === 'manager') {
        await api.post('/auth/register', { fullName, email, password, role: 'manager' }, { headers: csrfHeaders });
        setPassword('');
        setRegistered(true);
        return;
      }

      if (counselorFlow === 'status') {
        setCheckingStatus(true);
        const response = await api.post('/auth/registration/counselor-requests/status', {
          email, password,
        }, { headers: csrfHeaders });
        setRequestStatus(response.data);
        return;
      }

      const response = counselorFlow === 'register'
        ? await api.post('/auth/register', { fullName, email, password, role: 'counselor', teamId: teamId.trim() }, { headers: csrfHeaders })
        : await api.post('/auth/registration/counselor-requests/reapply', { email, password, teamId: teamId.trim() }, { headers: csrfHeaders });
      setPassword('');
      setPendingRequestId(response.data.requestId);
      setFullName('');
      setEmail('');
      setWithdrawEmail('');
      setWithdrawPassword('');
    } catch (requestError) {
      const status = requestError.response?.status;
      if (counselorFlow === 'status') {
        setStatusError(status === 401 ? 'Credentials could not be verified. Check them and try again.'
          : status === 404 ? 'No membership request was found.'
            : status === 429 ? 'Too many registration attempts. Please try again later.'
              : 'Request status could not be checked. Please try again.');
      } else setError(counselorFlow === 'reapply' && status === 401 ? 'Credentials could not be verified. Check them and try again.'
        : counselorFlow === 'reapply' && status === 409 ? 'Unable to reapply. Check the details and try again.'
          : registrationError(requestError, 'Unable to submit the request. Please try again.'));
    } finally {
      if (role === 'counselor') setPassword('');
      setCheckingStatus(false);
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
    setRequestStatus(null);
    setStatusError('');
  };

  const startReapplication = () => {
    setCounselorFlow('reapply');
    setPassword('');
    setTeamId('');
    setError('');
  };

  const requestStatusLabel = {
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    withdrawn: 'Withdrawn',
    expired: 'Expired',
    cancelled: 'Cancelled',
  }[requestStatus?.status] || 'Unknown';
  const canReapply = ['rejected', 'withdrawn', 'expired'].includes(requestStatus?.status)
    || (requestStatus?.status === 'cancelled' && requestStatus.cancellationReason === 'team_disbanded');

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
          <p role="status">Your new request is pending review by an active Manager of the selected team. You are not signed in or activated.</p>
          <p>Only an active Manager of the selected team can approve the request. Team ID identifies the team but does not grant team access.</p>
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
          <h2>Registration</h2>
          <label className="field">
            Role
            <select value={role} onChange={(event) => {
              setRole(event.target.value);
              setPassword('');
              setTeamId('');
              setRequestStatus(null);
              setStatusError('');
              setError('');
              if (event.target.value === 'counselor') setCounselorFlow('register');
            }}>
              <option value="manager">Manager</option>
              <option value="counselor">Counselor</option>
            </select>
          </label>
          {role === 'counselor' && (
            <label className="field">
              Registration type
              <select value={counselorFlow} onChange={(event) => {
                setCounselorFlow(event.target.value);
                setPassword('');
                setTeamId('');
                setRequestStatus(null);
                setStatusError('');
                setError('');
              }}>
                <option value="register">Request to join a team</option>
                <option value="reapply">Reapply with an existing account</option>
                <option value="status">Check request status</option>
              </select>
            </label>
          )}
          <form className="registration-form" onSubmit={submit}>
            {role === 'manager' || (role === 'counselor' && counselorFlow === 'register') ? (
              <label className="field">Full name<input
                autoComplete="name"
                maxLength={200}
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Full name"
              /></label>
            ) : null}
            <label className="field">Email<input
              autoComplete="email"
              type="email"
              maxLength={254}
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setRequestStatus(null);
                setStatusError('');
              }}
              placeholder="Email"
            /></label>
            <label className="field">Password<input
              autoComplete={role === 'counselor' && counselorFlow !== 'register' ? 'current-password' : 'new-password'}
              type="password"
              minLength={role === 'manager' || (role === 'counselor' && counselorFlow === 'register') ? 12 : undefined}
              required
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setRequestStatus(null);
                setStatusError('');
              }}
              placeholder="Password"
            /></label>
            {(role === 'manager' || (role === 'counselor' && counselorFlow === 'register')) && <p>At least 12 characters.</p>}
            {role === 'counselor' && counselorFlow !== 'status' && (
              <>
                <label className="field">
                  Team ID
                  <input
                    autoComplete="off"
                    maxLength={36}
                    required
                    value={teamId}
                    onChange={(event) => setTeamId(event.target.value)}
                    placeholder="Enter the Team ID provided by your organization"
                  />
                </label>
                <p className="form-hint">A Team ID only identifies a team. It does not grant access; an active Manager of that team must approve your request.</p>
              </>
            )}
            {role === 'counselor' && counselorFlow === 'status' && (
              <>
                <p>Check the request status with your existing email and password.</p>
                {statusError && <p className="error" role="alert">{statusError}</p>}
                {requestStatus && (
                  <div role="status">
                    <p><span>Latest request status:</span> <span>{requestStatusLabel}</span></p>
                    {requestStatus.status === 'cancelled' && requestStatus.cancellationReason === 'team_disbanded' && (
                      <>
                        <p>Your previous request ended because the team was disbanded.</p>
                        <p>You can reapply using this account and select an active team.</p>
                        <p>Only an active Manager of the selected team can approve the request. Team ID identifies the team but does not grant team access.</p>
                      </>
                    )}
                    {canReapply && (
                      <button type="button" onClick={startReapplication}>Reapply using this account</button>
                    )}
                  </div>
                )}
              </>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            <button type="submit" disabled={submitting || checkingStatus}>
              {submitting
                ? role === 'manager' ? 'Creating account…' : counselorFlow === 'status' ? 'Checking status…' : counselorFlow === 'register' ? 'Submitting request…' : 'Reapplying…'
                : role === 'manager' ? 'Register' : counselorFlow === 'register' ? 'Request to join a team' : counselorFlow === 'status' ? 'Check status' : 'Reapply for a team'}
            </button>
          </form>
          <p><Link to="/login">Sign in</Link></p>
        </>
      )}
    </section>
  );
}
