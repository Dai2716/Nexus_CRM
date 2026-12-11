import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const STAGE_LABELS = {
  // These are the persisted database labels; always render their English equivalents.
  'Tiếp nhận': 'Intake',
  'Đang tư vấn': 'Consulting',
  'Học thử': 'Trial',
  'Chờ đóng phí': 'Awaiting payment',
  'Đã đăng ký': 'Enrolled',
  'Từ chối': 'Declined',
};

export default function Pipeline() {
  const { user } = useAuth();
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(() => { setLoading(true); setError(''); return api.get(user?.role === 'manager' ? '/leads?limit=100' : '/leads?limit=100').then((r) => { const leads = r.data.data || []; setStages(['new','contacted','consulting','trial','enrolled','lost'].map((name) => ({ id: name, name, items: leads.filter((lead) => lead.status === name) }))); }).catch((e) => setError(e.response?.data?.message || 'Unable to load data')).finally(() => setLoading(false)); }, [user]);
  useEffect(() => { load(); }, [load]);

  const move = async (id, stageId) => { await api.patch(`/enrollments/${id}/stage`, { stageId }); load(); };
  const stageLabel = (name) => STAGE_LABELS[name] || name;

  return (
    <>
      <h2>Lead pipeline</h2>
      {error && <p className="error" role="alert">{error} <button type="button" onClick={load}>Retry</button></p>}
      {loading ? <p>Loading…</p> : <div className="board">
        {stages.map((s) => (
          <div className="col" key={s.id}>
            <strong>{stageLabel(s.name)} ({s.items.length})</strong>
            {s.items.map((i) => (
              <div className="card" key={i.id}>
                <div><b>{i.person_name}</b></div><div>{i.course_name}</div>
                {i.lead_id ? <Link to={`/leads/${i.lead_id}`}>View lead</Link> : <span>Student enrollment</span>}
              </div>
            ))}
          </div>
        ))}
      </div>}
    </>
  );
}
