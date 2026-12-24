import { useEffect, useState } from 'react';
import api from '../api/client';

export default function LeadHandoverRequest({ leadId }) {
  const [open, setOpen] = useState(false);
  const [destinations, setDestinations] = useState([]);
  const [teamId, setTeamId] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    setLoading(true);
    setError('');
    api.get('/teams/handover-destinations')
      .then(({ data }) => { if (active) setDestinations(data?.data || []); })
      .catch(() => { if (active) setError('Unable to load destination teams.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [open]);

  const submit = async (event) => {
    event.preventDefault();
    if (!teamId || saving) return;
    setSaving(true);
    setError('');
    try {
      await api.post(`/leads/${encodeURIComponent(leadId)}/team-handover-requests`, {
        destination_team_id: teamId,
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      setTeamId('');
      setNote('');
      setOpen(false);
      setNotice('The handover request is pending. This Lead stays in its current team until the destination Manager approves.');
    } catch (reason) {
      setError(reason.response?.status === 409
        ? 'A handover request is already pending for this Lead.'
        : 'Unable to submit handover request. Please check the destination and try again.');
    } finally {
      setSaving(false);
    }
  };

  return <section className="card">
    <div className="page-heading"><h3>Request team handover</h3>
      <button type="button" className="button-secondary" onClick={() => { setOpen((value) => !value); setError(''); }}>
        {open ? 'Cancel' : 'Request team handover'}
      </button>
    </div>
    {notice && <p role="status">{notice}</p>}
    {open && <form onSubmit={submit}>
      <label className="field">Destination team
        <select required value={teamId} disabled={saving || loading || destinations.length === 0}
          onChange={(event) => setTeamId(event.target.value)}>
          <option value="">Choose a destination team</option>
          {destinations.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
        </select>
      </label>
      {loading && <p role="status">Loading destination teams…</p>}
      {!loading && !error && destinations.length === 0 && <p>No active destination teams available.</p>}
      <label className="field">Handover note (optional)
        <textarea rows={3} maxLength={2000} value={note} disabled={saving}
          onChange={(event) => setNote(event.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="submit" disabled={saving || loading || !teamId || destinations.length === 0}>
          {saving ? 'Sending request…' : 'Send handover request'}
        </button>
        <button type="button" className="button-secondary" disabled={saving} onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>}
  </section>;
}
