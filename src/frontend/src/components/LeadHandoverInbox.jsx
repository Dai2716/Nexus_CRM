import { useCallback, useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n';

export default function LeadHandoverInbox() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const [requests, setRequests] = useState([]);
  const [counselors, setCounselors] = useState([]);
  const [selectedOwners, setSelectedOwners] = useState({});
  const [processing, setProcessing] = useState({});
  const [decisionErrors, setDecisionErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [counselorsLoading, setCounselorsLoading] = useState(true);
  const [error, setError] = useState('');
  const [counselorsError, setCounselorsError] = useState('');
  const [notice, setNotice] = useState('');
  const locale = language === 'en' ? 'en-US' : 'vi-VN';

  const loadInbox = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError('');
    try {
      const response = await api.get('/team-handover-requests?status=pending');
      setRequests(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch {
      setError('Unable to load Lead handover requests.');
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  const loadCounselors = useCallback(async () => {
    setCounselorsLoading(true);
    setCounselorsError('');
    try {
      const response = await api.get('/leads/assignment/workload');
      setCounselors(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch {
      setCounselors([]);
      setCounselorsError('Unable to load active Counselors.');
    } finally {
      setCounselorsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role !== 'manager') return;
    loadInbox();
    loadCounselors();
  }, [user?.role, loadInbox, loadCounselors]);

  const decide = async (request, decision) => {
    const ownerId = selectedOwners[request.id];
    if (decision === 'approve' && !ownerId) {
      setDecisionErrors((current) => ({ ...current, [request.id]: 'Select a Counselor before approving.' }));
      return;
    }
    if (processing[request.id]) return;
    setProcessing((current) => ({ ...current, [request.id]: decision }));
    setDecisionErrors((current) => ({ ...current, [request.id]: '' }));
    setNotice('');
    try {
      await api.post(`/team-handover-requests/${encodeURIComponent(request.id)}/decision`,
        decision === 'approve' ? { decision, owner_id: ownerId } : { decision });
      setNotice(decision === 'approve' ? 'Handover request approved.' : 'Handover request rejected.');
      await Promise.all([loadInbox(false), loadCounselors()]);
    } catch (reason) {
      const message = reason.response?.status === 404 ? 'This handover request is no longer available.'
        : reason.response?.status === 409 ? 'This handover request was already decided.'
          : 'Unable to update this handover request. Please retry.';
      setDecisionErrors((current) => ({ ...current, [request.id]: message }));
    } finally {
      setProcessing((current) => {
        const next = { ...current };
        delete next[request.id];
        return next;
      });
    }
  };

  if (user?.role !== 'manager') return null;
  const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value
      : new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  };

  return <section className="card">
    <div className="page-heading"><h2>Lead handover inbox</h2>
      <button type="button" className="button-secondary" disabled={loading}
        onClick={() => { loadInbox(); loadCounselors(); }}>Refresh</button>
    </div>
    {notice && <p role="status">{notice}</p>}
    {loading ? <p role="status">Loading Lead handover requests…</p> : error ? <div>
      <p className="error" role="alert">{error}</p><button type="button" onClick={() => loadInbox()}>Retry</button>
    </div> : requests.length === 0 ? <p>No pending Lead handover requests.</p> : <div className="table-scroll">
      <table><thead><tr><th>Lead ID</th><th>Stage</th><th>Source team</th><th>Destination team</th>
        <th>Requested by</th><th>Note</th><th>Requested</th><th>Destination Counselor</th><th>Actions</th></tr></thead>
        <tbody>{requests.map((request) => {
          const action = processing[request.id];
          return <tr key={request.id} aria-busy={Boolean(action)}>
            <td>{request.lead_id}</td><td>{request.lead_status}</td><td>{request.source_team_name}</td>
            <td>{request.destination_team_name}</td><td>{request.requested_by_name}</td>
            <td>{request.request_note || '—'}</td><td>{formatDate(request.requested_at)}</td>
            <td><select aria-label={`Destination Counselor for Lead ${request.lead_id}`}
              value={selectedOwners[request.id] || ''}
              disabled={Boolean(action) || counselorsLoading || Boolean(counselorsError)}
              onChange={(event) => setSelectedOwners((current) => ({ ...current, [request.id]: event.target.value }))}>
              <option value="">Select a Counselor</option>
              {counselors.map((counselor) => <option key={counselor.id} value={counselor.id}>{counselor.full_name}</option>)}
            </select>
            {counselorsLoading && <small role="status">Loading Counselors…</small>}
            {counselorsError && <small className="error" role="alert">{counselorsError}</small>}
            {!counselorsLoading && !counselorsError && !counselors.length && <small>No active Counselors available.</small>}</td>
            <td>{action ? <span role="status">{action === 'approve' ? 'Approving…' : 'Rejecting…'}</span> : <>
              <button type="button" disabled={counselorsLoading || Boolean(counselorsError) || !counselors.length}
                onClick={() => decide(request, 'approve')}>Approve</button>{' '}
              <button type="button" className="button-secondary" onClick={() => decide(request, 'reject')}>Reject</button>
            </>}{decisionErrors[request.id] && <p className="error" role="alert">{decisionErrors[request.id]}</p>}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>}
  </section>;
}
