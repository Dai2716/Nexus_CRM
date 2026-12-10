import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../api/client';
import { useLanguage } from '../i18n';

function formatDate(value, locale) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export default function TeamRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [processing, setProcessing] = useState({});
  const [feedback, setFeedback] = useState([]);
  const lockedRequests = useRef(new Set());
  const { language } = useLanguage();
  const locale = language === 'en' ? 'en-US' : 'vi-VN';

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await api.get('/auth/team-membership-requests');
      if (!Array.isArray(response.data?.data)) throw new Error('Invalid team request response');
      setRequests(response.data.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const decide = async (request, decision) => {
    const { requestId } = request;
    if (lockedRequests.current.has(requestId)) return;
    lockedRequests.current.add(requestId);
    setProcessing((current) => ({ ...current, [requestId]: decision }));
    setFeedback((current) => current.filter((item) => item.requestId !== requestId));

    try {
      const response = await api.post(
        `/auth/team-membership-requests/${encodeURIComponent(requestId)}/decision`,
        { decision },
        { headers: { 'X-CSRF-Protection': '1' } },
      );
      const expectedStatus = decision === 'approve' ? 'approved' : 'rejected';
      if (response.data?.status !== expectedStatus) {
        setFeedback((current) => [...current, { requestId, type: 'error', message: 'Unable to update this request. Please refresh and try again.' }]);
        await load();
        return;
      }

      setRequests((current) => current.filter((item) => item.requestId !== requestId));
      setFeedback((current) => [...current, {
        requestId,
        type: 'success',
        message: decision === 'approve' ? 'Request approved.' : 'Request rejected.',
      }]);
    } catch (requestError) {
      const status = requestError.response?.status;
      const message = status === 404 ? 'This request expired or is no longer available.'
        : status === 409 ? 'This request was already decided or is no longer pending.'
          : 'Unable to update this request. Please refresh and try again.';
      setFeedback((current) => [...current, { requestId, type: 'error', message }]);
      await load();
    } finally {
      lockedRequests.current.delete(requestId);
      setProcessing((current) => {
        const next = { ...current };
        delete next[requestId];
        return next;
      });
    }
  };

  return (
    <section className="card">
      <div className="page-heading"><h2>Team membership requests</h2></div>
      {feedback.length > 0 && (
        <div aria-live="polite">
          {feedback.map((item) => (
            <p key={`${item.requestId}-${item.message}`} className={item.type === 'error' ? 'error' : undefined}
              role={item.type === 'error' ? 'alert' : 'status'}>
              {item.message}
            </p>
          ))}
        </div>
      )}
      {loading ? <p role="status">Loading team requests…</p> : error ? (
        <div>
          <p className="error" role="alert">Unable to load team requests.</p>
          <button type="button" onClick={load}>Retry</button>
        </div>
      ) : requests.length === 0 ? <p>No pending team requests.</p> : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Full name</th>
                <th>Email</th>
                <th>Created</th>
                <th>Expires</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => {
                const action = processing[request.requestId];
                return (
                  <tr key={request.requestId} aria-busy={Boolean(action)}>
                    <td>{request.requestId}</td>
                    <td>{request.fullName}</td>
                    <td>{request.email}</td>
                    <td>{formatDate(request.createdAt, locale)}</td>
                    <td>{formatDate(request.expiresAt, locale)}</td>
                    <td>{request.status}</td>
                    <td>
                      {action ? (
                        <span role="status">{action === 'approve' ? 'Approving…' : 'Rejecting…'}</span>
                      ) : (
                        <>
                          <button type="button" onClick={() => decide(request, 'approve')}>Approve</button>
                          <button type="button" onClick={() => decide(request, 'reject')}>Reject</button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
