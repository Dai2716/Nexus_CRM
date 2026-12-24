import { useState } from 'react';
import { CapacityBar, LEVELS, SLOTS, SlotList, money, useList } from './courseShared';
import { formatDay } from '../lib/datetime';

const EMPTY = { q: '', level: '', slot: '', start_from: '', start_to: '' };
export const SeatBadge = ({ value }) => <span className={`status-pill seat-${value.toLowerCase()}`}>{value}</span>;

// F05/UC-003: read-only search. Nothing here reserves a seat.
export default function CourseSearch() {
  const [filters, setFilters] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const [error, setError] = useState('');
  const list = useList('/courses/search', Object.fromEntries(Object.entries(applied).filter(([, value]) => value)));
  const bind = (name) => ({ value: filters[name], onChange: (event) => setFilters({ ...filters, [name]: event.target.value }) });
  const submit = (event) => {
    event.preventDefault();
    if (filters.start_from && filters.start_to && filters.start_from > filters.start_to) return setError('The start range is reversed.');
    setError('');
    setApplied({ ...filters, q: filters.q.trim() });
    list.reload(); // the same criteria must still fetch current seats
  };
  const clear = () => { setError(''); setFilters(EMPTY); setApplied(EMPTY); };
  return <section className="card">
    <h2>Search courses and seats</h2>
    <form className="lead-filters" onSubmit={submit}>
      <label className="field"><span>Keyword</span><input maxLength={200} {...bind('q')} /></label>
      <label className="field"><span>CEFR level</span><select {...bind('level')}><option value="">All levels</option>{LEVELS.map((level) => <option key={level}>{level}</option>)}</select></label>
      <label className="field"><span>Schedule</span><select {...bind('slot')}><option value="">All schedules</option>{SLOTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="field"><span>Starts from</span><input type="date" {...bind('start_from')} /></label>
      <label className="field"><span>Starts through</span><input type="date" {...bind('start_to')} /></label>
      <div className="filter-actions"><button type="submit">Search courses</button><button type="button" className="button-secondary" onClick={clear}>Clear filters</button></div>
    </form>
    {error && <p className="error" role="alert">{error}</p>}
    {list.failed ? <div role="alert"><p className="error">Unable to load seat availability.</p><button type="button" onClick={list.reload}>Refresh Availability</button></div>
      : list.loading ? <p>Loading courses…</p>
        : !list.data.length ? <p>No courses found matching your criteria. Try adjusting or clearing some filters.</p>
          : list.data.map((course) => <article key={course.id} className="search-result">
            <h3 data-i18n-skip="true">{course.name} ({course.code})</h3>
            <p><span>CEFR level</span>: <span>{course.level ?? 'Not configured'}</span> · <span>Duration (weeks)</span>: <span>{course.duration_weeks ?? 'Not configured'}</span> · <span>Base tuition (VND)</span>: <span>{money(course.tuition) ?? 'Not configured'}</span></p>
            {course.curriculum && <p data-i18n-skip="true">{course.curriculum}</p>}
            {!course.intakes.length ? <p>No active intakes currently scheduled for this course. Please contact an Admissions Manager.</p>
              : <details open><summary><span>Intakes</span> <span data-i18n-skip="true">({course.intakes.length})</span> · <span>Remaining seats</span>: <strong data-i18n-skip="true">{course.intakes.reduce((sum, intake) => sum + Math.max(0, intake.remaining_seats), 0)}</strong></summary><div className="table-scroll"><table>
                <thead><tr><th>Intake code</th><th>Start date</th><th>End date</th><th>Schedule</th><th>Schedule slots</th><th>Occupancy</th><th>Capacity</th><th>Remaining seats</th><th>Seats</th></tr></thead>
                <tbody>{course.intakes.map((intake) => <tr key={intake.id}><td data-i18n-skip="true">{intake.intake_code}</td><td>{formatDay(intake.start_date)}</td><td>{formatDay(intake.end_date)}</td>
                  <td data-i18n-skip="true">{intake.schedule}</td><td><SlotList slots={intake.schedule_slots} /></td><td><CapacityBar occupancy={intake.occupancy} capacity={intake.capacity} /></td><td>{intake.capacity}</td><td>{intake.remaining_seats}</td>
                  <td><SeatBadge value={intake.availability} />{intake.availability === 'Full' && <p className="form-hint">This class is full. Choose another intake unless a student cancels.</p>}</td></tr>)}</tbody>
              </table></div></details>}
          </article>)}
  </section>;
}
