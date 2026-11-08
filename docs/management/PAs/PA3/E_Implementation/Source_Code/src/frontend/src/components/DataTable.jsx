import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';

// Bảng danh sách dùng chung. columns: [{ key, label, render?(row) }]. actions?(row, reload) => JSX
export default function DataTable({ title, endpoint, columns, actions }) {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get(endpoint, { params: { q: q || undefined } })
      .then((r) => setRows(r.data.data)).catch((e) => setError(e.response?.data?.message || 'Lỗi tải dữ liệu'));
  }, [endpoint, q]);
  useEffect(load, [load]);

  return (
    <div className="card">
      <h2>{title}</h2>
      <input placeholder="Tìm kiếm..." value={q} onChange={(e) => setQ(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}{actions && <th />}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : String(r[c.key] ?? '')}</td>)}
              {actions && <td>{actions(r, load)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {/* TODO: form tạo/sửa, phân trang */}
    </div>
  );
}
