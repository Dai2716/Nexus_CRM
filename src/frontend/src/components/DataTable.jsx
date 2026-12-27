import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';

// Shared list table. Columns contain key, label, and optional render; actions are supplied per row.
export default function DataTable({ title, endpoint, columns, actions, summaryRenderer, headerAction }) {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get(endpoint, { params: { q: q || undefined } })
      .then((r) => setRows(r.data.data)).catch((e) => setError(e.response?.data?.message || 'Unable to load data'));
  }, [endpoint, q]);
  useEffect(load, [load]);

  return (
    <div className="card">
      <div className="page-heading">
        <h2>{title}</h2>
        {headerAction}
      </div>
      {summaryRenderer && summaryRenderer(rows)}
      <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <div className="table-scroll"><table>
        <thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}{actions && <th />}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : String(r[c.key] ?? '')}</td>)}
              {actions && <td>{actions(r, load)}</td>}
            </tr>
          ))}
        </tbody>
      </table></div>
      {/* TODO: add create/edit forms and pagination. */}
    </div>
  );
}
