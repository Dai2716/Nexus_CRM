import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Dashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/dashboard/summary').then((r) => setD(r.data)); }, []);
  if (!d) return <p>Loading dashboard…</p>;
  return (
    <>
      <h2>Dashboard ({d.range.from} → {d.range.to})</h2>
      <div className="grid">
        <div className="card"><div>New leads</div><div className="stat">{d.newLeads}</div></div>
        <div className="card"><div>Conversion rate</div><div className="stat">{d.conversionRate}%</div></div>
      </div>
      <div className="card"><h3>Enrollments by course</h3>
        <table><tbody>{d.enrollmentsByCourse.map((c) => <tr key={c.id}><td>{c.name}</td><td>{c.enrollments}</td></tr>)}</tbody></table>
      </div>
      <div className="card"><h3>Counselor performance</h3>
        <table>
          <thead><tr><th>Counselor</th><th>Leads</th><th>Converted</th><th>Enrolled</th><th>Tasks completed</th></tr></thead>
          <tbody>{d.counselorPerformance.map((p) => (
            <tr key={p.id}><td>{p.full_name}</td><td>{p.leads}</td><td>{p.converted}</td><td>{p.enrolled}</td><td>{p.tasks_done}</td></tr>))}
          </tbody>
        </table>
      </div>
      {/* TODO: add charts and date filters. */}
    </>
  );
}
