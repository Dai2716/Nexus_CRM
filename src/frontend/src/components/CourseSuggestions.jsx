import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { SeatBadge } from './CourseSearch';
import { SlotList, money } from './courseShared';
import { formatDay } from '../lib/datetime';

const MISSING = {
  course_interest: 'Course of interest is missing.',
  assessed_level: 'Placement level is missing. Schedule or record a placement test.',
  availability_slots: 'Preferred study schedule is missing.',
};
const RULES = [['goal', 'Goal'], ['level', 'Level'], ['schedule', 'Schedule']];

// F05/UC-004: explainable rule-based suggestions. Reading them changes no record.
// onEnroll, when given, opens the F07 registration flow with the chosen intake; F07 still validates it.
// onResult receives the latest suggestion rows (or none) so the registration dialog can mark them.
export default function CourseSuggestions({ lead, onEnroll, onResult }) {
  const { user } = useAuth();
  const [state, setState] = useState({ status: 'idle' });
  const request = useRef(0);
  // A changed Lead makes earlier results stale; leaving the page ignores late responses.
  useEffect(() => { setState({ status: 'idle' }); return () => { request.current += 1; }; }, [lead.version]);
  useEffect(() => { onResult?.(state.status === 'ready' ? state.result.data || [] : []); }, [state]);

  if (lead.archived_at || !(user.role === 'manager' || lead.owner_id === user.id)) return null;

  const generate = async () => {
    request.current += 1;
    const current = request.current;
    setState({ status: 'loading' });
    let next;
    try { next = { status: 'ready', result: (await api.get(`/leads/${lead.id}/course-suggestions`)).data }; }
    catch (reason) {
      const { code, details } = reason.response?.data || {};
      if (code === 'INSUFFICIENT_LEARNING_PROFILE') next = { status: 'missing', missing: details?.missing || [] };
      else next = { status: [403, 404].includes(reason.response?.status) ? 'denied' : 'failed' };
    }
    if (current === request.current) setState(next);
  };
  const editLink = lead.authorized_actions?.edit && <Link className="button-secondary" to={`/leads/${lead.id}/edit`}>Update Lead information</Link>;
  const rows = state.result?.data || [];

  return <section aria-live="polite">
    <h3>Course suggestions</h3>
    <p className="form-hint">Suggestions follow fixed rules and do not reserve seats.</p>
    <button type="button" disabled={state.status === 'loading'} onClick={generate}>{state.status === 'loading' ? 'Generating suggestions…' : 'Generate Course Suggestions'}</button>
    {state.status === 'missing' && <div className="duplicate-warning" role="alert">
      <p>Complete all three learning-profile inputs before generating course suggestions.</p>
      <ul>{state.missing.map((item) => <li key={item}>{MISSING[item]}</li>)}</ul>{editLink}</div>}
    {state.status === 'failed' && <div role="alert"><p className="error">Unable to evaluate course suggestions at this time.</p><button type="button" onClick={generate}>Retry</button></div>}
    {state.status === 'denied' && <p className="error" role="alert">This Lead is no longer available to you.</p>}
    {state.status === 'ready' && <>
      <dl className="suggestion-profile"><dt>Assessed level</dt><dd>{state.result.profile.assessed_level}</dd>
        <dt>Learning needs</dt><dd data-i18n-skip="true">{state.result.profile.learning_needs || '—'}</dd>
        <dt>Preferred study schedule</dt><dd><SlotList slots={state.result.profile.availability_slots} /></dd></dl>
      {!rows.length ? <><p>No courses currently match all specified preferences.</p><Link to="/courses?tab=search">Search courses and seats</Link></>
        : <div className="table-scroll"><table>
          <thead><tr><th>Match score</th><th>Course</th><th>Match reasons</th><th>Schedule</th><th>Start date</th><th>Base tuition (VND)</th><th>Seats</th>{onEnroll && <th>Action</th>}</tr></thead>
          <tbody>{rows.map((row) => <tr key={row.intake_id}>
            <td data-i18n-skip="true"><strong>{row.score}/3</strong></td>
            <td><div data-i18n-skip="true"><strong>{row.course_name}</strong> · {row.course_level}<br />{row.intake_code}</div>
              {row.requires_interest && <p className="form-hint">Add this course to the Lead’s interests before enrollment.</p>}</td>
            <td>{RULES.map(([key, label]) => <div key={key}><span aria-hidden="true">{row.matches[key] ? '✓' : '✗'}</span> <span>{label}</span>: <span>{row.matches[key] ? 'Matched' : 'Not matched'}</span>
              {key === 'goal' && <small data-i18n-skip="true"> ({row.course_name})</small>}
              {key === 'level' && <small data-i18n-skip="true"> ({row.course_level})</small>}
              {key === 'schedule' && <small><SlotList slots={row.schedule_slots} /></small>}</div>)}</td>
            <td data-i18n-skip="true">{row.schedule}</td><td>{formatDay(row.start_date)}</td><td>{money(row.tuition)}</td>
            <td><SeatBadge value={row.availability} /> <span data-i18n-skip="true">{row.remaining_seats}</span>
              {row.availability === 'Full' && <p className="form-hint">This intake is full. Review another upcoming intake.</p>}</td>
            {onEnroll && <td>{row.requires_interest ? lead.authorized_actions?.edit && <Link className="button-secondary" to={`/leads/${lead.id}/edit`}>Add course interest</Link>
              : <button type="button" disabled={row.availability === 'Full'} onClick={() => onEnroll(row)}>Enroll in this intake</button>}</td>}
          </tr>)}</tbody></table></div>}
    </>}
  </section>;
}
