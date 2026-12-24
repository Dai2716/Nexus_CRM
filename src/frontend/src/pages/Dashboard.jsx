import { useCallback, useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { formatDateTime, formatDay } from '../lib/datetime';

function defaultRange() {
  const to = new Date().toISOString().slice(0, 10);
  const from = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  return { from, to };
}

function BarChart({ items, labelKey = 'label', valueKey = 'value', emptyText = 'No data available.' }) {
  if (!items.length) return <p className="form-hint">{emptyText}</p>;
  const max = Math.max(1, ...items.map((item) => Number(item[valueKey]) || 0));
  return (
    <div className="chart-list" role="img" aria-label="Report bar chart">
      {items.map((item, idx) => {
        const val = Number(item[valueKey]) || 0;
        const width = Math.round((val / max) * 100);
        return (
          <div key={item.id || item[labelKey] || idx} className="chart-row">
            <span className="chart-label">{item[labelKey]}</span>
            <div className="chart-track">
              <div className="chart-fill" style={{ width: `${width}%` }} />
            </div>
            <strong className="chart-value">{val}</strong>
          </div>
        );
      })}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const initial = defaultRange();
  const [filters, setFilters] = useState({
    from: initial.from,
    to: initial.to,
    counselorId: '',
    courseId: '',
    classStatus: 'all',
  });
  const [applied, setApplied] = useState({
    from: initial.from,
    to: initial.to,
    counselorId: '',
    courseId: '',
    classStatus: 'all',
  });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterError, setFilterError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [viewMode, setViewMode] = useState('table');

  const canFilterCounselor = user?.role === 'manager' || user?.role === 'admin';

  const load = useCallback(() => {
    setLoading(true);
    setLoadError('');
    const params = Object.fromEntries(
      Object.entries(applied).filter(([key, value]) => value !== '' && !(key === 'classStatus' && value === 'all')),
    );
    api.get('/dashboard/summary', { params })
      .then((res) => setData(res.data))
      .catch((err) => setLoadError(err.response?.data?.message || 'Unable to load admissions dashboard'))
      .finally(() => setLoading(false));
  }, [applied]);

  useEffect(load, [load]);

  const updateFilter = (name, value) => {
    setFilterError('');
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const applyFilters = (event) => {
    event.preventDefault();
    if (!filters.from) {
      setFilterError('Please select a start date.');
      return;
    }
    if (!filters.to) {
      setFilterError('Please select an end date.');
      return;
    }
    if (filters.from > filters.to) {
      setFilterError('The start date must not be after the end date.');
      return;
    }
    setFilterError('');
    setApplied({ ...filters });
  };

  const resetFilters = () => {
    const fresh = { ...defaultRange(), counselorId: '', courseId: '', classStatus: 'all' };
    setFilterError('');
    setFilters(fresh);
    setApplied(fresh);
  };

  const courses = data?.availableFilters?.courses || [];
  const counselors = data?.availableFilters?.counselors || [];

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <h2>Admissions Dashboard</h2>
          <p className="form-hint">
            {data ? `Period: ${formatDay(data.range.from)} → ${formatDay(data.range.to)} · Updated: ${formatDateTime(data.generatedAt)}` : 'Role-scoped admissions & workload reports'}
          </p>
        </div>
        <button
          type="button"
          className="button-secondary"
          onClick={() => setViewMode((m) => (m === 'table' ? 'chart' : 'table'))}
        >
          {viewMode === 'table' ? 'View Chart' : 'View Table'}
        </button>
      </div>

      <section className="card">
        <form className="lead-filters" onSubmit={applyFilters}>
          <label className="field">From
            <input type="date" value={filters.from} onChange={(e) => updateFilter('from', e.target.value)} />
          </label>
          <label className="field">To
            <input type="date" value={filters.to} onChange={(e) => updateFilter('to', e.target.value)} />
          </label>
          {canFilterCounselor && (
            <label className="field">Counselor
              <select value={filters.counselorId} onChange={(e) => updateFilter('counselorId', e.target.value)}>
                <option value="">All Counselors</option>
                {counselors.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}
              </select>
            </label>
          )}
          <label className="field">Course
            <select value={filters.courseId} onChange={(e) => updateFilter('courseId', e.target.value)}>
              <option value="">All Courses</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="field">Class Status
            <select value={filters.classStatus} onChange={(e) => updateFilter('classStatus', e.target.value)}>
              <option value="all">All</option>
              <option value="upcoming">Upcoming</option>
              <option value="active">Active</option>
              <option value="closed">Closed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          <div className="filter-actions">
            <button type="submit" disabled={loading}>View Report</button>
            <button type="button" className="button-secondary" onClick={resetFilters}>Reset</button>
          </div>
        </form>
        {filterError && <p className="error" role="alert">{filterError}</p>}
      </section>

      {loadError && (
        <section className="card">
          <p className="error" role="alert">{loadError}</p>
          <button type="button" className="button-secondary" onClick={load}>Retry</button>
        </section>
      )}

      {loading && !data && <p>Loading dashboard…</p>}

      {data && (
        <>
          <div className="grid">
            <div className="card"><div>New leads</div><div className="stat">{data.newLeads}</div></div>
            <div className="card"><div>Converted students</div><div className="stat">{data.convertedLeads}</div></div>
            <div className="card"><div>Active enrollments</div><div className="stat">{data.activeEnrollments}</div></div>
            <div className="card"><div>Conversion rate</div><div className="stat">{data.conversionRate}%</div></div>
            <div className="card">
              <div>Follow-up tasks</div>
              <div className="stat-sub">
                Pending: <strong>{data.taskSummary?.pending ?? 0}</strong> ·{' '}
                Overdue: <strong className="error">{data.taskSummary?.overdue ?? 0}</strong> ·{' '}
                Done: <strong>{data.taskSummary?.done ?? 0}</strong>
              </div>
            </div>
          </div>

          <div className="detail-grid">
            <section className="card">
              <h3>Current lead distribution by stage</h3>
              {viewMode === 'chart' ? (
                <BarChart items={data.stageDistribution} labelKey="stage" valueKey="count" />
              ) : (
                <table>
                  <thead><tr><th>Stage</th><th>Leads</th></tr></thead>
                  <tbody>
                    {data.stageDistribution.map((s) => (
                      <tr key={s.stage}><td style={{ textTransform: 'capitalize' }}>{s.stage}</td><td>{s.count}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="card">
              <h3>Registrations by course</h3>
              {viewMode === 'chart' ? (
                <BarChart items={data.enrollmentsByCourse} labelKey="name" valueKey="enrollments" emptyText="No active registrations in this period." />
              ) : data.enrollmentsByCourse.length === 0 ? (
                <p className="form-hint">No active registrations in this period.</p>
              ) : (
                <table>
                  <thead><tr><th>Course</th><th>Active enrollments</th></tr></thead>
                  <tbody>
                    {data.enrollmentsByCourse.map((c) => (
                      <tr key={c.id}><td>{c.name} ({c.code})</td><td>{c.enrollments}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>

          <section className="card">
            <h3>{canFilterCounselor ? 'Counselor workload & outcomes' : 'My admissions performance'}</h3>
            {viewMode === 'chart' ? (
              <BarChart items={data.counselorPerformance} labelKey="full_name" valueKey="enrolled" emptyText="No counselor metrics available." />
            ) : data.counselorPerformance.length === 0 ? (
              <p className="form-hint">No counselor metrics available.</p>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Counselor</th>
                      <th>Active leads</th>
                      <th>New leads</th>
                      <th>Converted</th>
                      <th>Enrolled</th>
                      <th>Tasks done</th>
                      <th>Overdue tasks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.counselorPerformance.map((p) => (
                      <tr key={p.id}>
                        <td>{p.full_name}</td>
                        <td>{p.active_leads}</td>
                        <td>{p.leads}</td>
                        <td>{p.converted}</td>
                        <td>{p.enrolled}</td>
                        <td>{p.tasks_done}</td>
                        <td className={p.tasks_overdue > 0 ? 'error' : ''}>{p.tasks_overdue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="detail-grid">
            <section className="card">
              <h3>Lost reasons</h3>
              {data.lostReasons.length === 0 ? (
                <p className="form-hint">No lost leads recorded in this period.</p>
              ) : (
                <table>
                  <thead><tr><th>Reason</th><th>Count</th></tr></thead>
                  <tbody>
                    {data.lostReasons.map((r, idx) => (
                      <tr key={idx}><td>{r.reason}</td><td>{r.count}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="card">
              <h3>Class capacity & schedules</h3>
              {data.classCapacity.length === 0 ? (
                <p className="form-hint">No class intakes match the selected filters.</p>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Intake</th>
                        <th>Course</th>
                        <th>Schedule</th>
                        <th>Status</th>
                        <th>Seats</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.classCapacity.map((ci) => (
                        <tr key={ci.id}>
                          <td>{ci.intake_code}</td>
                          <td>{ci.course_name}</td>
                          <td>{formatDay(ci.start_date)} · {ci.schedule}</td>
                          <td>{ci.status}</td>
                          <td>{ci.occupancy}/{ci.capacity} ({ci.remaining_seats} left)</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
