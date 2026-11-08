import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Dashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/dashboard/summary').then((r) => setD(r.data)); }, []);
  if (!d) return <p>Đang tải...</p>;
  return (
    <>
      <h2>Dashboard ({d.range.from} → {d.range.to})</h2>
      <div className="grid">
        <div className="card"><div>Lead mới</div><div className="stat">{d.newLeads}</div></div>
        <div className="card"><div>Tỷ lệ chuyển đổi</div><div className="stat">{d.conversionRate}%</div></div>
      </div>
      <div className="card"><h3>Đăng ký theo khóa</h3>
        <table><tbody>{d.enrollmentsByCourse.map((c) => <tr key={c.id}><td>{c.name}</td><td>{c.enrollments}</td></tr>)}</tbody></table>
      </div>
      <div className="card"><h3>Hiệu suất tư vấn viên</h3>
        <table>
          <thead><tr><th>Tư vấn viên</th><th>Lead</th><th>Đã chuyển đổi</th><th>Đăng ký</th><th>Task xong</th></tr></thead>
          <tbody>{d.counselorPerformance.map((p) => (
            <tr key={p.id}><td>{p.full_name}</td><td>{p.leads}</td><td>{p.converted}</td><td>{p.enrolled}</td><td>{p.tasks_done}</td></tr>))}
          </tbody>
        </table>
      </div>
      {/* TODO: biểu đồ (recharts), bộ lọc ngày */}
    </>
  );
}
