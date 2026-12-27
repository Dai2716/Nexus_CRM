import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import DataTable from '../components/DataTable';
import { useAuth } from '../auth/AuthContext';
import { useLanguage } from '../i18n';
import CourseSuggestions from '../components/CourseSuggestions';
import AIEmailDraftDialog from '../components/AIEmailDraftDialog';
import { SlotList, SlotPicker, allOpenCourses } from '../components/courseShared';
import { formatDate, formatDateTime, formatDay } from '../lib/datetime';

const SOURCES = ['Walk-in','Referral','Facebook','Website','Phone Call','Other'];
const EMPTY_LEAD = {
  full_name: '', dob: '', phone: '', email: '', guardian_name: '', guardian_phone: '', guardian_email: '',
  source: 'Walk-in', course_ids: [], learning_needs: '', notes: '', owner_id: '', availability_slots: [],
};
const INTERACTION_LABELS = Object.freeze({
  call: 'Call', email: 'Email', meeting: 'Meeting', note: 'Note', trial_class: 'Trial class',
});
const LOSS_REASON_OPTIONS = Object.freeze([
  'No longer interested', 'Course not suitable', 'Price or budget', 'Chose another provider',
  'Unable to contact', 'Timing not suitable', 'Other',
]);
// One dd/mm/yyyy HH:mm format in Asia/Ho_Chi_Minh for both languages.
const formatHoChiMinh = (value) => formatDateTime(value);

export function RoleLanding({ dashboard }) {
  const { user } = useAuth();
  return user?.role === 'admin' ? <Navigate to="/users" replace /> : dashboard;
}

export function Leads() {
  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({ q: '', stage: '', source: '', createdFrom: '', createdTo: '', ownerId: '' });
  const [applied, setApplied] = useState({ q: '', stage: '', source: '', createdFrom: '', createdTo: '', ownerId: '' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [owners, setOwners] = useState([]);
  const [quickQuery, setQuickQuery] = useState('');
  const [quickMode, setQuickMode] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [quickRows, setQuickRows] = useState([]);
  const [selectedLeads, setSelectedLeads] = useState({});
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [selectionError, setSelectionError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const canAssign = user.role === 'manager';

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = Object.fromEntries(Object.entries({ ...applied, page, limit }).filter(([, value]) => value !== ''));
    api.get('/leads', { params })
      .then((response) => { setRows(response.data.data || []); setTotal(response.data.total || 0); })
      .catch((reason) => { setRows([]); setTotal(0); setError(reason.response?.data?.message || 'Unable to load leads'); })
      .finally(() => setLoading(false));
  }, [applied, page, limit]);
  useEffect(load, [load]);

  useEffect(() => {
    if (user.role !== 'manager') return;
    api.get('/users').then((response) => setOwners((response.data.data || []).filter((person) =>
      person.role === 'counselor' && person.is_active && person.team_id === user.teamId)))
      .catch(() => setOwners([]));
  }, [user.role, user.teamId]);

  const updateFilter = (name, value) => setFilters((current) => ({ ...current, [name]: value }));
  const applyFilters = (event) => {
    event.preventDefault();
    setQuickMode(false);
    setPage(1);
    setApplied({ ...filters });
    setFiltersOpen(false);
  };
  const clearFilters = () => {
    const cleared = { q: '', stage: '', source: '', createdFrom: '', createdTo: '', ownerId: '' };
    setQuickMode(false); setFilters(cleared); setApplied(cleared); setPage(1);
  };
  const runQuickSearch = async (event) => {
    event.preventDefault();
    if (quickQuery.trim().length < 2) { setQuickMode(true); setQuickRows([]); setError('Enter at least two characters to search.'); return; }
    setLoading(true); setError(''); setQuickMode(true);
    try {
      const response = await api.get('/leads/search', { params: { q: quickQuery.trim() } });
      setQuickRows(response.data.data || []);
    } catch (reason) {
      setQuickRows([]);
      setError(reason.response?.data?.message || 'Unable to search leads');
    } finally { setLoading(false); }
  };

  return (
    <section className="card">
      <div className="page-heading">
        <h2>Leads</h2>
        {['counselor', 'manager'].includes(user.role) && <Link className="button-link" to="/leads/new">Create lead</Link>}
      </div>
      <div className="lead-search-row">
        <form className="quick-search" onSubmit={runQuickSearch}>
          <label className="field">Quick search (up to 20 matches)
            <input value={quickQuery} onChange={(e) => setQuickQuery(e.target.value)} placeholder="Search accessible active leads" />
          </label>
          <button type="submit">Quick search</button>
          {quickMode && <button type="button" className="button-secondary" onClick={() => { setQuickMode(false); setError(''); }}>Back to filtered list</button>}
        </form>
        <button type="button" className="button-secondary filter-toggle" aria-expanded={filtersOpen}
          aria-controls="lead-filter-panel" onClick={() => setFiltersOpen((open) => !open)}>
          {filtersOpen ? 'Hide filters' : 'Filters'}
          {Object.values(applied).filter((value) => value !== '').length > 0 && <span className="filter-count">{Object.values(applied).filter((value) => value !== '').length}</span>}
        </button>
      </div>
      {filtersOpen && <form id="lead-filter-panel" className="lead-filters" onSubmit={applyFilters}>
        <label className="field">Name, phone, or email
          <input value={filters.q} onChange={(e) => updateFilter('q', e.target.value)} placeholder="Filter the lead list" />
        </label>
        <label className="field">Stage<select value={filters.stage} onChange={(e) => updateFilter('stage', e.target.value)}>
          <option value="">All stages</option><option value="new">New</option><option value="contacted">Contacted</option>
          <option value="consulting">Consulting</option><option value="trial">Trial</option><option value="enrolled">Enrolled</option><option value="lost">Lost</option>
        </select></label>
        <label className="field">Source<select value={filters.source} onChange={(e) => updateFilter('source', e.target.value)}>
          <option value="">All sources</option>{SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
        </select></label>
        <label className="field">Created from<input type="date" value={filters.createdFrom} onChange={(e) => updateFilter('createdFrom', e.target.value)} /></label>
        <label className="field">Created through<input type="date" value={filters.createdTo} onChange={(e) => updateFilter('createdTo', e.target.value)} /></label>
        {user.role === 'manager' && <label className="field">Assigned Counselor<select value={filters.ownerId} onChange={(e) => updateFilter('ownerId', e.target.value)}>
          <option value="">All leads</option><option value="unassigned">Unassigned</option>{owners.map((owner) => <option key={owner.id} value={owner.id}>{owner.full_name}</option>)}
        </select></label>}
        <div className="filter-actions"><button type="submit">Apply filters</button><button type="button" className="button-secondary" onClick={clearFilters}>Clear</button></div>
      </form>}
      {error && <p className="error" role="alert">{error}</p>}
      {loading ? <p>Loading leads…</p> : (() => {
        const visibleRows = quickMode ? quickRows : rows;
        if (!visibleRows.length) return <p>{quickMode || applied.q || applied.stage || applied.source || applied.createdFrom || applied.createdTo || applied.ownerId
          ? 'No active leads match these search or filter criteria.' : 'No active leads found.'}</p>;
        return <>
          {quickMode && <p className="form-hint">Showing at most 20 quick-search matches.</p>}
          {canAssign && <div className="bulk-actions">
            <span>{Object.keys(selectedLeads).length} selected</span>
            <button type="button" disabled={!Object.keys(selectedLeads).length} onClick={() => setAssignmentOpen(true)}>Assign selected</button>
            <button type="button" className="button-secondary" disabled={!Object.keys(selectedLeads).length}
              onClick={() => { setSelectedLeads({}); setSelectionError(''); }}>Clear selection</button>
          </div>}
          {selectionError && <p className="error" role="alert">{selectionError}</p>}
          <div className="table-scroll"><table>
            <thead><tr>{canAssign && <th>Select</th>}<th>Name</th><th>Phone</th><th>Email</th><th>Assigned Counselor</th><th>Stage</th><th>Source</th><th>Created</th><th /></tr></thead>
            <tbody>{visibleRows.map((lead) => (
              <tr key={lead.id}>
                {canAssign && <td><input aria-label={`Select ${lead.full_name}`} type="checkbox" disabled={lead.status === 'lost'} checked={!!selectedLeads[lead.id]}
                  onChange={(event) => {
                    if (event.target.checked && !selectedLeads[lead.id] && Object.keys(selectedLeads).length >= 50) {
                      setSelectionError('Bulk assignment supports up to 50 leads.');
                      return;
                    }
                    setSelectionError('');
                    setSelectedLeads((current) => {
                      const next = { ...current };
                      if (event.target.checked) next[lead.id] = lead;
                      else delete next[lead.id];
                      return next;
                    });
                  }} /></td>}
                <td><Link to={`/leads/${lead.id}`}>{lead.full_name}</Link></td><td>{lead.phone || '—'}</td><td>{lead.email || '—'}</td>
                <td>{lead.owner_name || 'Unassigned'}</td><td><span className={`stage-badge stage-${lead.status}`}>{lead.status}</span></td><td>{lead.source || '—'}</td>
                <td>{formatDate(lead.created_at, '')}</td>
                <td>{lead.status !== 'lost' && lead.owner_id && <Link to={`/leads/${lead.id}/edit`}>Edit</Link>}</td>
              </tr>
            ))}</tbody>
          </table></div>
          {!quickMode && <div className="pagination">
            <span>{total} leads · Page {page} of {Math.max(1, Math.ceil(total / limit))}</span>
            <label>Rows per page<select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}>
              <option value={20}>20</option><option value={50}>50</option><option value={100}>100</option>
            </select></label>
            <button type="button" className="button-secondary" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
            <button type="button" disabled={page >= Math.max(1, Math.ceil(total / limit))} onClick={() => setPage((value) => value + 1)}>Next</button>
          </div>}
        </>;
      })()}
      {assignmentOpen && <AssignmentDialog leads={Object.values(selectedLeads)}
        onClose={() => { setAssignmentOpen(false); setSelectedLeads({}); setSelectionError(''); }} onComplete={load}
        onConflict={(message) => { setAssignmentOpen(false); setSelectedLeads({}); setSelectionError(message); load(); }} />}
    </section>
  );
}

function AssignmentDialog({ leads, onClose, onComplete, onConflict }) {
  const [assignees, setAssignees] = useState([]);
  const [ownerId, setOwnerId] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const requiresNote = leads.some((lead) => ['enrolled', 'lost'].includes(lead.status));
  const eligibleAssignees = assignees.filter((assignee) => !leads.some((lead) => lead.owner_id === assignee.id));

  useEffect(() => {
    let active = true;
    api.get('/leads/assignment/workload')
      .then((response) => { if (active) setAssignees(response.data.data || []); })
      .catch((reason) => { if (active) setError(reason.response?.data?.message || 'Unable to load Counselor workload'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!ownerId || (requiresNote && note.trim().length < 10)) return;
    setSaving(true); setError(''); setResult('');
    try {
      if (leads.length === 1) {
        const lead = leads[0];
        const response = await api.patch(`/leads/${lead.id}/assignment`, {
          owner_id: ownerId, expected_version: lead.version, ...(note.trim() ? { note: note.trim() } : {}),
        });
        const delivery = response.data.notification_delivery?.status || 'pending';
        const work = response.data.transferred_work || {};
        setResult(<><span>Lead assigned.</span>{' '}<span>Transferred</span>{' '}{work.openTasksTransferred || 0}{' '}
          <span>open tasks and</span>{' '}{work.scheduledAppointmentsTransferred || 0}{' '}
          <span>scheduled appointments.</span>{' '}<span>Notification:</span>{' '}<span>{delivery}</span>.</>);
      } else {
        const response = await api.post('/leads/assignments', {
          owner_id: ownerId,
          leads: leads.map((lead) => ({ id: lead.id, expected_version: lead.version })),
          ...(note.trim() ? { note: note.trim() } : {}),
        });
        const delivery = Object.entries(response.data.notification_delivery || {})
          .map(([status, count]) => `${count} ${status}`).join(', ') || 'pending';
        setResult(`${response.data.data?.length || leads.length} leads assigned. Notifications: ${delivery}.`);
      }
      onComplete();
    } catch (reason) {
      const message = reason.response?.data?.message || 'Assignment could not be completed';
      const code = reason.response?.data?.code;
      if (code === 'STALE_LEAD_VERSION') {
        onConflict?.('A Lead changed while assignment was being prepared. The list was refreshed; select the Lead again.');
      } else if (code === 'LEAD_ALREADY_ASSIGNED') {
        setOwnerId('');
        setError('One or more selected Leads already belong to that Counselor. Choose another Counselor.');
      } else {
        setError(reason.response?.status === 409 ? `Conflict: ${message} Refresh the lead list and try again.` : message);
      }
    } finally { setSaving(false); }
  };

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose();
    }}>
      <section className="card assignment-dialog" role="dialog" aria-modal="true" aria-labelledby="assignment-title">
        <div className="page-heading"><h2 id="assignment-title">Assign {leads.length === 1 ? 'lead' : `${leads.length} leads`}</h2>
          <button type="button" className="button-secondary" onClick={onClose}>Close</button></div>
        <p className="form-hint">Workload counts active leads in New, Contacted, Consulting, and Trial.</p>
        {loading ? <p>Loading Counselor workload…</p> : <>
          {result ? <p className="assignment-success" role="status">{result}</p> : eligibleAssignees.length === 0 ? <p className="error">{assignees.length ? 'All eligible Counselors already own one of the selected Leads.' : 'No eligible active Counselors are available.'}</p> : <form onSubmit={submit}>
            <label className="field">Assign to<select required value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
              <option value="">Choose a Counselor</option>{eligibleAssignees.map((assignee) => <option key={assignee.id} value={assignee.id}>
                {assignee.full_name} · {assignee.active_lead_count} active leads
              </option>)}
            </select></label>
            <label className="field">Handover note{requiresNote ? ' (at least 10 characters required)' : ' (optional)'}
              <textarea value={note} maxLength={2000} onChange={(event) => setNote(event.target.value)} /></label>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="form-actions">
              <button type="submit" disabled={saving || !ownerId || (requiresNote && note.trim().length < 10)}>
                {saving ? 'Assigning…' : 'Confirm assignment'}
              </button>
              <button type="button" className="button-secondary" onClick={onClose}>Cancel</button>
            </div>
          </form>}
          {error && assignees.length === 0 && <p className="error" role="alert">{error}</p>}
          {result && <button type="button" onClick={onClose}>Done</button>}
        </>}
      </section>
    </div>
  );
}

// The API returns generic messages; F07 text is selected by its stable error code.
const REGISTRATION_ERRORS = {
  LEAD_ALREADY_CONVERTED: 'This Lead has already been converted. Reload Lead Details.',
  LEAD_NOT_READY_FOR_CONVERSION: 'Only a Consulting or Trial Lead can be converted.',
  CLASS_INTAKE_FULL: 'Enrollment Rejected: Class Is Full. Choose another class.',
  DUPLICATE_ACTIVE_REGISTRATION: 'Duplicate Class Enrollment Conflict: this Student is already registered in this class.',
  CLASS_INTAKE_UNAVAILABLE: 'The student or class intake is not currently eligible for enrollment.',
  STUDENT_NOT_ACTIVE: 'The student or class intake is not currently eligible for enrollment.',
  STAGE_TRANSITION_CONFLICT: 'The student or class intake is not currently eligible for enrollment.',
  REGISTRATION_ALREADY_CANCELLED: 'This registration was already cancelled. Close and reload the registration list.',
};
const registrationError = (reason, fallback) => REGISTRATION_ERRORS[reason.response?.data?.code]
  || (reason.response?.status >= 500 || !reason.response ? fallback : reason.response.data?.message || fallback);

// preferredIntake comes from a course suggestion (F05/UC-004); it is only preselected while it is still listed and has seats.
function LeadRegistrationDialog({ lead, preferredIntake, suggestions = [], onClose, onComplete, onConverted }) {
  const suggestionFor = (intakeId) => suggestions.find((row) => row.intake_id === intakeId);
  const [step, setStep] = useState(lead.converted_student_id ? 'classes' : 'student');
  const [studentId, setStudentId] = useState(lead.converted_student_id || '');
  const [student, setStudent] = useState({
    full_name: lead.full_name || '', dob: lead.dob ? String(lead.dob).slice(0, 10) : '',
    phone: lead.phone || '', email: lead.email || '',
  });
  const [guardian, setGuardian] = useState({
    full_name: lead.guardian_name || '', relationship: '', phone: lead.guardian_phone || '', email: lead.guardian_email || '',
  });
  const [intakes, setIntakes] = useState([]);
  const [classId, setClassId] = useState('');
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const courseIds = lead.course_ids || lead.courses?.map((course) => course.id) || [];

  useEffect(() => {
    if (step !== 'classes') return undefined;
    let active = true;
    setLoading(true); if (!reload) setError('');
    api.get('/class-intakes').then((response) => {
      if (!active) return;
      const all = response.data.data || [];
      const eligible = courseIds.length ? all.filter((intake) => courseIds.includes(intake.course_id)) : all;
      setIntakes(eligible);
      const preferred = preferredIntake && eligible.find((intake) => intake.id === preferredIntake.intake_id);
      setClassId((current) => current || (preferred?.is_available ? preferred.id : ''));
    }).catch((reason) => {
      if (active) setError(reason.response?.data?.message || 'Unable to load available classes');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [step, lead.id, reload]);

  const updateStudent = (event) => setStudent((current) => ({ ...current, [event.target.name]: event.target.value }));
  const updateGuardian = (event) => setGuardian((current) => ({ ...current, [event.target.name]: event.target.value }));

  const convertAndContinue = async (event) => {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const payload = {
        student: { ...student, dob: student.dob || null, phone: student.phone || null, email: student.email || null },
        guardian: Object.values(guardian).some((value) => value.trim())
          ? { ...guardian, full_name: guardian.full_name || null, relationship: guardian.relationship || null,
            phone: guardian.phone || null, email: guardian.email || null }
          : undefined,
      };
      const response = await api.post(`/leads/${lead.id}/convert`, payload);
      setStudentId(response.data.student.id);
      onConverted(response.data.student.id);
      setStep('classes');
    } catch (reason) {
      setError(registrationError(reason, 'Conversion failed. No changes were saved. Please retry.'));
    } finally { setSaving(false); }
  };

  const register = async (event) => {
    event.preventDefault(); if (!classId) return;
    setSaving(true); setError('');
    try {
      await api.post(`/leads/${lead.id}/registrations`, { class_intake_id: classId });
      setSuccess('Class registration is complete. The Lead stage is now Enrolled.');
      setStep('success');
    } catch (reason) {
      setError(registrationError(reason, 'Enrollment transaction failed. No changes were saved. Please retry.'));
      if (['CLASS_INTAKE_FULL', 'CLASS_INTAKE_UNAVAILABLE'].includes(reason.response?.data?.code)) {
        setClassId('');
        setReload((value) => value + 1);
      }
    } finally { setSaving(false); }
  };

  const finish = () => { onComplete(); onClose(); };
  const dismiss = () => (step === 'success' ? finish() : onClose());
  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
      <section className="card registration-dialog" role="dialog" aria-modal="true" aria-labelledby="registration-title">
        <div className="page-heading"><div>
          <h2 id="registration-title">{step === 'student' ? 'Convert Lead to Student' : step === 'success' ? 'Registration complete' : 'Choose a class'}</h2>
          <p className="form-hint">{step === 'student' ? 'Enter the Student and Guardian profile.' : step === 'classes' ? `Student: ${student.full_name || lead.full_name}` : 'The class registration has been saved.'}</p>
        </div><button type="button" className="button-secondary" onClick={dismiss}>Close</button></div>

        {preferredIntake && step !== 'success' && <p className="form-hint suggested-intake">
          <span>Suggested intake:</span> <strong data-i18n-skip="true">{preferredIntake.course_name} · {preferredIntake.intake_code}</strong>
          {step === 'student' && <span> It will be preselected after the Student profile is saved.</span>}</p>}
        {step === 'student' && <form onSubmit={convertAndContinue}>
          <h3>Student</h3>
          <label className="field">Full name<input name="full_name" required maxLength="200" value={student.full_name} onChange={updateStudent} /></label>
          <div className="registration-fields">
            <label className="field">Date of birth<input type="date" name="dob" value={student.dob} onChange={updateStudent} /></label>
            <label className="field">Phone<input type="tel" name="phone" value={student.phone} onChange={updateStudent} placeholder="+84…" /></label>
          </div>
          <label className="field">Email<input type="email" name="email" value={student.email} onChange={updateStudent} /></label>
          <h3>Guardian (optional)</h3>
          <label className="field">Full name<input name="full_name" value={guardian.full_name} onChange={updateGuardian} maxLength="200" /></label>
          <div className="registration-fields">
            <label className="field">Relationship<input name="relationship" value={guardian.relationship} onChange={updateGuardian} placeholder="Parent, sibling…" maxLength="80" /></label>
            <label className="field">Phone<input type="tel" name="phone" value={guardian.phone} onChange={updateGuardian} placeholder="+84…" /></label>
          </div>
          <label className="field">Email<input type="email" name="email" value={guardian.email} onChange={updateGuardian} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="form-actions"><button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Continue: choose class'}</button>
            <button type="button" className="button-secondary" onClick={onClose}>Cancel</button></div>
        </form>}

        {step === 'classes' && <form onSubmit={register}>
          {loading ? <p>Loading available classes…</p> : intakes.length === 0 ? <NoIntakesHelp lead={lead} hasInterests={courseIds.length > 0} /> : <>
            {!intakes.some((intake) => intake.is_available) && <p className="duplicate-warning" role="status">Every listed class is full. Choose another course of interest or wait until a seat is released.</p>}
            {preferredIntake && !loading && !intakes.some((intake) => intake.id === preferredIntake.intake_id && intake.is_available)
              && <p className="form-hint" role="status">The suggested intake is no longer available. Choose another class below.</p>}
            <div className="intake-list">{intakes.map((intake) => <label key={intake.id} className={`intake-option${intake.is_available ? '' : ' intake-option-disabled'}`}>
              <input type="radio" name="class_intake_id" value={intake.id} disabled={!intake.is_available}
                checked={classId === intake.id} onChange={() => setClassId(intake.id)} />
              <span><strong>{intake.course_name} · {intake.intake_code}</strong>
                {suggestionFor(intake.id) && <span className="status-pill seat-available"><span>Suggested</span>&nbsp;<span data-i18n-skip="true">{suggestionFor(intake.id).score}/3</span></span>}
                <span>{formatDay(intake.start_date)} – {formatDay(intake.end_date)}</span>
                <span>{intake.schedule}{intake.instructor_name ? ` · ${intake.instructor_name}` : ''}</span>
                <span>{intake.remaining_seats} of {intake.capacity} seats remaining{!intake.is_available ? ' · Full' : ''}</span>
              </span>
            </label>)}</div></>}
          {error && <p className="error" role="alert">{error}</p>}
          <div className="form-actions">{(loading || intakes.length > 0) && <button type="submit" disabled={saving || loading || !classId}>{saving ? 'Registering…' : 'Confirm class registration'}</button>}
            {!studentId && <button type="button" className="button-secondary" disabled={saving} onClick={() => { setError(''); setStep('student'); }}>Back</button>}
            <button type="button" className="button-secondary" onClick={onClose}>Cancel</button></div>
        </form>}

        {step === 'success' && <div><p className="assignment-success" role="status">{success}</p><button type="button" onClick={finish}>Done</button></div>}
      </section>
    </div>
  );
}

// F07/UC-002 empty state: tell the user why no class is listed and where to go next.
function NoIntakesHelp({ lead, hasInterests }) {
  return <div className="duplicate-warning" role="status">
    {hasInterests ? <>
      <p>No upcoming class is open for this Lead’s courses of interest:</p>
      <p data-i18n-skip="true"><strong>{lead.courses?.map((course) => course.name).join(', ')}</strong></p>
      <p>Add another course of interest to the Lead, or ask an Admissions Manager to open an intake.</p>
    </> : <p>No upcoming class intake is open. Ask an Admissions Manager to open an intake.</p>}
    <div className="form-actions">
      {hasInterests && lead.authorized_actions?.edit && <Link className="button-secondary" to={`/leads/${lead.id}/edit`}>Update Lead information</Link>}
      <Link className="button-secondary" to="/courses?tab=search">Search courses and seats</Link>
    </div>
  </div>;
}

function CancelRegistrationDialog({ registration, onClose, onComplete }) {
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    if (!reason.trim()) return;
    setSaving(true);
    setError('');
    try {
      await api.patch(`/registrations/${registration.id}/cancel`, {
        reason: reason.trim(),
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      onComplete();
      onClose();
    } catch (reasonErr) {
      setError(registrationError(reasonErr, 'Cancellation failed. All changes have been rolled back. Please retry.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="card assignment-dialog" role="dialog" aria-modal="true" aria-labelledby="cancel-reg-title">
        <div className="page-heading">
          <div>
            <h2 id="cancel-reg-title">Cancel class registration</h2>
            <p className="form-hint">{registration.course_name} · {registration.intake_code}</p>
          </div>
          <button type="button" className="button-secondary" onClick={onClose}>Close</button>
        </div>
        <form onSubmit={submit}>
          <label className="field">Cancellation reason (required)
            <textarea required maxLength={2000} rows={3} value={reason}
              onChange={(event) => setReason(event.target.value)} placeholder="Enter the reason for cancelling this registration" />
          </label>
          <label className="field">Internal note (optional)
            <textarea maxLength={2000} rows={2} value={note}
              onChange={(event) => setNote(event.target.value)} placeholder="Optional handover or follow-up note" />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="submit" className="button-danger" disabled={saving || !reason.trim()}>
              {saving ? 'Cancelling…' : 'Confirm cancellation'}
            </button>
            <button type="button" className="button-secondary" disabled={saving} onClick={onClose}>Keep registration</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function StudentRegistrationsSection({ studentId, onChanged }) {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(null);

  const loadRegistrations = useCallback(() => {
    if (!studentId) return;
    setLoading(true);
    setError('');
    api.get('/registrations', { params: { studentId } })
      .then((response) => setRegistrations(response.data.data || []))
      .catch((reason) => setError(reason.response?.data?.message || 'Unable to load class registrations'))
      .finally(() => setLoading(false));
  }, [studentId]);

  useEffect(loadRegistrations, [loadRegistrations]);

  const handleCancelled = () => {
    loadRegistrations();
    if (onChanged) onChanged();
  };

  return (
    <section>
      <h3>Class registrations</h3>
      {loading ? <p>Loading registrations…</p> : error ? <p className="error" role="alert">{error}</p> :
        registrations.length === 0 ? <p>No class registrations recorded.</p> :
          <ol className="history-list">
            {registrations.map((reg) => (
              <li key={reg.id} className="registration-item">
                <div>
                  <strong>{reg.course_name} · {reg.intake_code}</strong>{' '}
                  <span className={`status-pill status-${reg.status}`}>{reg.status}</span>
                  <span>{formatDay(reg.start_date)} – {formatDay(reg.end_date)} · {reg.schedule}</span>
                  <span>Seats: {reg.occupancy}/{reg.capacity}{reg.instructor_name ? ` · ${reg.instructor_name}` : ''}</span>
                  <span>Registered: {formatDateTime(reg.registered_at)}</span>
                  {reg.status === 'cancelled' && (
                    <p className="form-hint">
                      Cancelled {formatDateTime(reg.cancelled_at, '')}
                      {reg.cancellation_reason ? ` — ${reg.cancellation_reason}` : ''}
                    </p>
                  )}
                </div>
                {reg.status === 'active' && user.role === 'manager' && (
                  <button type="button" className="button-secondary" onClick={() => setCancelling(reg)}>
                    Cancel registration
                  </button>
                )}
              </li>
            ))}
          </ol>}
      {cancelling && <CancelRegistrationDialog registration={cancelling} onClose={() => setCancelling(null)} onComplete={handleCancelled} />}
    </section>
  );
}

// F06/UC-002 alternative flow 6.3 message; the API enforces the same rule.
const DEADLINE_IN_FUTURE = 'The task deadline must be in the future.';

function CreateTaskDialog({ lead, onClose, onComplete }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueAt, setDueAt] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!(new Date(dueAt).getTime() > Date.now())) {
      setError(DEADLINE_IN_FUTURE);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.post('/tasks', {
        leadId: lead.id,
        title: title.trim(),
        description: description.trim() || null,
        priority,
        dueAt: new Date(dueAt).toISOString(),
      });
      onComplete();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create follow-up task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dialog-backdrop">
      <section className="card" role="dialog" aria-modal="true" style={{ maxWidth: '500px', width: '100%' }}>
        <div className="page-heading">
          <h2>Create Follow-up Task</h2>
          <button type="button" className="button-secondary" onClick={onClose}>Close</button>
        </div>
        <form onSubmit={submit}>
          <label className="field">Task Title
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Call student for test schedule" />
          </label>
          <label className="field">Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <label className="field">Due Date & Time
            <input type="datetime-local" required value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
          </label>
          <label className="field">Instructions / Description (optional)
            <textarea value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} placeholder="Specific points to cover..." />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="submit" disabled={saving || !title.trim() || !dueAt}>
              {saving ? 'Creating…' : 'Save Task'}
            </button>
            <button type="button" className="button-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function RescheduleTaskDialog({ task, onClose, onComplete }) {
  const [dueAt, setDueAt] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!(new Date(dueAt).getTime() > Date.now())) {
      setError(DEADLINE_IN_FUTURE);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.patch(`/tasks/${task.id}/reschedule`, {
        dueAt: new Date(dueAt).toISOString(),
        reason: reason.trim() || null,
      });
      onComplete();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to reschedule task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dialog-backdrop">
      <section className="card" role="dialog" aria-modal="true" style={{ maxWidth: '500px', width: '100%' }}>
        <div className="page-heading">
          <h2>Reschedule Task</h2>
          <button type="button" className="button-secondary" onClick={onClose}>Close</button>
        </div>
        <p><strong>{task.title}</strong></p>
        <form onSubmit={submit}>
          <label className="field">New Due Date & Time
            <input type="datetime-local" required value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
          </label>
          <label className="field">Reason for Rescheduling
            <textarea value={reason} maxLength={1000} onChange={(e) => setReason(e.target.value)} placeholder="Reason for extending deadline..." />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="submit" disabled={saving || !dueAt}>
              {saving ? 'Saving…' : 'Confirm Reschedule'}
            </button>
            <button type="button" className="button-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function CompleteTaskDialog({ task, onClose, onComplete }) {
  const [outcome, setOutcome] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.patch(`/tasks/${task.id}/complete`, {
        outcome: outcome.trim() || null,
      });
      onComplete();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to complete task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dialog-backdrop">
      <section className="card" role="dialog" aria-modal="true" style={{ maxWidth: '500px', width: '100%' }}>
        <div className="page-heading">
          <h2>Complete Task</h2>
          <button type="button" className="button-secondary" onClick={onClose}>Close</button>
        </div>
        <p>Mark <strong>{task.title}</strong> as done?</p>
        <form onSubmit={submit}>
          <label className="field">Outcome Notes
            <textarea value={outcome} maxLength={2000} onChange={(e) => setOutcome(e.target.value)} placeholder="Summary of result or notes..." />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="submit" disabled={saving}>
              {saving ? 'Completing…' : 'Mark as Done'}
            </button>
            <button type="button" className="button-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function ScheduleAppointmentDialog({ lead, onClose, onComplete }) {
  const [type, setType] = useState('placement_test');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [room, setRoom] = useState('');
  const [staff, setStaff] = useState('');
  const [counselors, setCounselors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const { language } = useLanguage();

  useEffect(() => {
    setLoading(true);
    api.get('/users').then((response) => {
      const eligible = (response.data.data || []).filter((person) =>
        person.role === 'counselor' && person.is_active && (person.id === user.id || (user.teamId && person.team_id === user.teamId)));
      setCounselors(eligible);
      setStaff((current) => current || (user.role === 'counselor' ? user.id : ''));
    }).catch(() => setError('Unable to load available Counselors')).finally(() => setLoading(false));
  }, [user.id, user.role, user.teamId, lead.owner_id]);

  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError('');
    const asVietnamTime = (value) => new Date(`${value}:00+07:00`).toISOString();
    try {
      await api.post(`/leads/${lead.id}/appointments`, {
        appointment_type: type, start_at: asVietnamTime(start), end_at: asVietnamTime(end), room,
        owner_id: staff,
      });
      onComplete(); onClose();
    } catch (reason) {
      const conflict = reason.response?.data?.details?.conflictingAppointment;
      const message = reason.response?.data?.message || 'An error occurred while saving the appointment. Please check connection and retry.';
      if (conflict) {
        const conflictMessage = language === 'vi'
          ? `Lịch hẹn bị trùng với một lịch đã lên lịch khác. Trùng lịch ${formatHoChiMinh(conflict.start_at, language)}–${formatHoChiMinh(conflict.end_at, language)} (${conflict.staff_name}).`
          : `${message} Conflicts with ${formatHoChiMinh(conflict.start_at, language)}–${formatHoChiMinh(conflict.end_at, language)} (${conflict.staff_name}).`;
        setError(conflictMessage);
      } else setError(message);
    } finally { setSaving(false); }
  };

  return <div className="dialog-backdrop"><section className="card assignment-dialog" role="dialog" aria-modal="true" aria-labelledby="appointment-title">
    <div className="page-heading"><h2 id="appointment-title">Schedule Placement Test / Trial Class</h2>
      <button type="button" className="button-secondary" onClick={onClose}>Close</button></div>
    <p className="form-hint">{lead.full_name}{lead.courses?.[0]?.name ? ` · ${lead.courses[0].name}` : ''}</p>
    {loading ? <p>Loading Counselors…</p> : <form onSubmit={submit}>
      <label className="field">Appointment type<select value={type} onChange={(event) => setType(event.target.value)}>
        <option value="placement_test">Placement Test</option><option value="trial_class">Trial Class</option>
      </select></label>
      <label className="field">Assigned proctor / Counselor<select required value={staff} onChange={(event) => setStaff(event.target.value)}>
        <option value="">Choose a Counselor</option>{counselors.map((person) => <option key={person.id} value={person.id}>{person.full_name}</option>)}
      </select></label>
      <label className="field">Date and start time<input required type="datetime-local" value={start} onChange={(event) => setStart(event.target.value)} /></label>
      <label className="field">End time<input required type="datetime-local" value={end} onChange={(event) => setEnd(event.target.value)} /></label>
      <label className="field">Room<input required maxLength={120} value={room} onChange={(event) => setRoom(event.target.value)} /></label>
      <p className="form-hint">A call reminder task is assigned to this Counselor and is due before the appointment.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions"><button type="submit" disabled={saving || loading || !start || !end || !staff}>{saving ? 'Saving…' : 'Confirm Appointment'}</button>
        <button type="button" className="button-secondary" onClick={onClose}>Cancel</button></div>
    </form>}
  </section></div>;
}

const PIPELINE_STAGES = ['new', 'contacted', 'consulting', 'trial', 'enrolled'];
const formatScore = (value) => (value === null || value === undefined || value === '' ? '' : String(Number(value)));

// F03/UC-003 prototype: a read-only stage stepper. Lost is shown after the stage it left from.
function PipelineSteps({ stage }) {
  const index = PIPELINE_STAGES.indexOf(stage);
  return (
    <ol className="pipeline-steps">
      {PIPELINE_STAGES.map((item, position) => (
        <li key={item} className={position === index ? 'current' : position < index ? 'done' : ''}><span>{item}</span></li>
      ))}
      {stage === 'lost' && <li className="lost"><span>lost</span></li>}
    </ol>
  );
}

export function LeadDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [emailDraftOpen, setEmailDraftOpen] = useState(false);
  const [tab, setTab] = useState('overview');
  const { language } = useLanguage();
  const [lead, setLead] = useState(null);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [selectedStage, setSelectedStage] = useState('');
  const [stageReason, setStageReason] = useState('');
  const [lossReasonChoice, setLossReasonChoice] = useState('');
  const [savingAction, setSavingAction] = useState(false);
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [handoverOpen, setHandoverOpen] = useState(false);
  const [handoverDestinations, setHandoverDestinations] = useState([]);
  const [handoverTeamsLoading, setHandoverTeamsLoading] = useState(false);
  const [handoverTeamsError, setHandoverTeamsError] = useState('');
  const [handoverTeamId, setHandoverTeamId] = useState('');
  const [handoverNote, setHandoverNote] = useState('');
  const [handoverSaving, setHandoverSaving] = useState(false);
  const [handoverError, setHandoverError] = useState('');
  const [handoverSuccess, setHandoverSuccess] = useState('');
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [registrationIntake, setRegistrationIntake] = useState(null);
  const [suggestionRows, setSuggestionRows] = useState([]);
  // Snapshot taken when the dialog opens: converting refreshes the Lead, which clears the live suggestion panel.
  const [registrationSuggestions, setRegistrationSuggestions] = useState([]);
  const openRegistration = (intake) => { setRegistrationIntake(intake); setRegistrationSuggestions(suggestionRows); setRegistrationOpen(true); };
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [resultAppointment, setResultAppointment] = useState(null);
  const [resultForm, setResultForm] = useState({ score_value: '', score_scale: '', score_max: '', recommended_level: '', instructor_comments: '', admissions_recommendation: '' });
  const [resultSaving, setResultSaving] = useState(false);
  const [resultError, setResultError] = useState('');
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [interactions, setInteractions] = useState([]);
  const [interactionType, setInteractionType] = useState('call');
  const [interactionSummary, setInteractionSummary] = useState('');
  const [interactionError, setInteractionError] = useState('');
  const [interactionLoadError, setInteractionLoadError] = useState('');
  const [interactionsLoading, setInteractionsLoading] = useState(true);
  const [savingInteraction, setSavingInteraction] = useState(false);
  const [interactionModalOpen, setInteractionModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [rescheduleTask, setRescheduleTask] = useState(null);
  const [completeTaskItem, setCompleteTaskItem] = useState(null);
  const actionsCanLogInteraction = Boolean(lead?.authorized_actions?.edit && !lead?.archived_at);

  const loadTasks = useCallback(() => {
    api.get(`/tasks?leadId=${id}`).then((response) => setTasks(response.data?.data || [])).catch(() => {});
  }, [id]);

  const loadLead = useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.get(`/leads/${id}`).then((response) => { if (active) setLead(response.data); })
      .catch((reason) => { if (active) setError(reason.response?.data?.message || 'Lead not found or unavailable'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const loadInteractions = useCallback(() => {
    let active = true;
    setInteractionsLoading(true);
    setInteractionLoadError('');
    api.get(`/leads/${id}/interactions`)
      .then((response) => { if (active) setInteractions(response.data?.data || []); })
      .catch((reason) => { if (active) setInteractionLoadError(reason.response?.data?.message || 'Unable to load interactions'); })
      .finally(() => { if (active) setInteractionsLoading(false); });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    setInteractions([]);
    setInteractionType('call');
    setInteractionSummary('');
    setInteractionError('');
    setInteractionModalOpen(false);
    const cancelLeadLoad = loadLead();
    const cancelInteractionLoad = loadInteractions();
    loadTasks();
    return () => { cancelLeadLoad?.(); cancelInteractionLoad?.(); };
  }, [loadLead, loadTasks, loadInteractions]);

  useEffect(() => {
    if (user?.role !== 'manager') return undefined;
    let active = true;
    setHandoverTeamsLoading(true);
    setHandoverTeamsError('');
    api.get('/teams/handover-destinations')
      .then((response) => { if (active) setHandoverDestinations(response.data?.data || []); })
      .catch(() => { if (active) setHandoverTeamsError('Unable to load destination teams.'); })
      .finally(() => { if (active) setHandoverTeamsLoading(false); });
    return () => { active = false; };
  }, [user?.role]);

  const saveInteraction = async (event) => {
    event.preventDefault();
    const summary = interactionSummary.trim();
    if (!lead || !actionsCanLogInteraction || summary.length < 1 || summary.length > 2000) return;
    setSavingInteraction(true);
    setInteractionError('');
    try {
      const response = await api.post(`/leads/${lead.id}/interactions`, { type: interactionType, summary });
      setInteractions((current) => [response.data, ...current]);
      setInteractionSummary('');
      setInteractionType('call');
      setInteractionModalOpen(false);
    } catch (reason) {
      setInteractionError(reason.response?.data?.message || 'Unable to save interaction. Please retry.');
    } finally {
      setSavingInteraction(false);
    }
  };

  const changeStage = async (event) => {
    event.preventDefault();
    if (!selectedStage || !lead) return;
    if (selectedStage === 'enrolled') {
      setSelectedStage('');
      openRegistration(null);
      return;
    }
    setSavingAction(true); setActionError('');
    try {
      await api.patch(`/leads/${lead.id}/stage`, {
        stage: selectedStage, expected_version: lead.version,
        ...(stageReason.trim() ? { reason: stageReason.trim() } : {}),
      });
      setSelectedStage(''); setStageReason(''); setLossReasonChoice('');
      await loadLead();
    } catch (reason) {
      setActionError(reason.response?.data?.message || 'Unable to update the lead stage');
    } finally { setSavingAction(false); }
  };

  const submitHandoverRequest = async (event) => {
    event.preventDefault();
    if (!lead || !handoverTeamId || user?.role !== 'manager') return;
    setHandoverSaving(true);
    setHandoverError('');
    setHandoverSuccess('');
    try {
      await api.post(`/leads/${lead.id}/team-handover-requests`, {
        destination_team_id: handoverTeamId,
        ...(handoverNote.trim() ? { note: handoverNote.trim() } : {}),
      });
      setHandoverTeamId('');
      setHandoverNote('');
      setHandoverOpen(false);
      setHandoverSuccess('The handover request is pending. This Lead stays in its current team until the destination Manager approves.');
    } catch {
      setHandoverError('Unable to submit handover request. Please check the destination and try again.');
    } finally {
      setHandoverSaving(false);
    }
  };

  const openResult = (appointment) => {
    const existing = lead.trial_results?.find((result) => result.appointment_id === appointment.id);
    setResultAppointment(appointment);
    setResultForm(existing ? { score_value: existing.score_value, score_scale: existing.score_scale || '', score_max: existing.score_max || '', recommended_level: existing.recommended_level, instructor_comments: existing.instructor_comments || '', admissions_recommendation: existing.admissions_recommendation || '' } : { score_value: '', score_scale: '', score_max: '', recommended_level: '', instructor_comments: '', admissions_recommendation: '' });
    setResultError('');
  };
  const saveResult = async (event) => {
    event.preventDefault();
    setResultSaving(true); setResultError('');
    const existing = lead.trial_results?.find((result) => result.appointment_id === resultAppointment.id);
    const payload = { ...resultForm, score_value: Number(resultForm.score_value), score_scale: resultForm.score_scale || null, score_max: resultForm.score_max === '' ? null : Number(resultForm.score_max), instructor_comments: resultForm.instructor_comments || null, admissions_recommendation: resultForm.admissions_recommendation || null, ...(existing ? { expected_version: existing.version } : {}) };
    try {
      await api[existing ? 'patch' : 'post'](`/leads/${lead.id}/appointments/${resultAppointment.id}/result`, payload);
      setResultAppointment(null);
      await Promise.all([loadLead(), loadInteractions(), loadTasks()]);
    } catch (reason) { setResultError(reason.response?.data?.message || 'Unable to save trial result. Please retry.'); }
    finally { setResultSaving(false); }
  };

  const archive = async () => {
    if (!lead || !window.confirm(`Archive ${lead.full_name}? This lead will leave active lists and search.`)) return;
    setSavingAction(true); setActionError('');
    try { await api.post(`/leads/${lead.id}/archive`); loadLead(); }
    catch (reason) { setActionError(reason.response?.data?.message || 'Unable to archive this lead'); }
    finally { setSavingAction(false); }
  };

  if (loading) return <p>Loading lead details…</p>;
  if (error) return <section className="card"><p className="error" role="alert">{error}</p><Link to="/leads">Back to leads</Link></section>;
  if (!lead) return <section className="card"><p>Lead not found.</p><Link to="/leads">Back to leads</Link></section>;
  const actions = lead.authorized_actions || {};
  const date = (value) => formatHoChiMinh(value, language);
  const trimmedSummaryLength = interactionSummary.trim().length;
  const interactionDate = date;

  return (
    <section className="card lead-detail">
      <div className="page-heading"><div><Link className="back-link" to="/leads">Back to leads</Link><h2>{lead.full_name}</h2>
        <div className="lead-meta"><span className={`stage-badge stage-${lead.status}`}>{lead.status}</span><span>{date(lead.created_at)}</span>
          {lead.archived_at && <span className="stage-badge stage-lost">Archived · {date(lead.archived_at)}</span>}</div></div>
        <div className="heading-actions" aria-label="Available actions">
          {actions.edit && !lead.archived_at && ['manager', 'counselor'].includes(user.role)
            && <button type="button" onClick={() => setEmailDraftOpen(true)}>Draft Email with AI</button>}
          {user?.role === 'manager' && actions.assign && !lead.archived_at && <button type="button" className="button-secondary"
            onClick={() => { setHandoverOpen((open) => !open); setHandoverError(''); }}>{handoverOpen ? 'Cancel' : 'Request team handover'}</button>}
          {actions.schedule_appointment && <button type="button" onClick={() => setAppointmentOpen(true)}>Schedule Placement Test / Trial Class</button>}
          {(actions.convert || actions.register_class) && <button type="button" onClick={() => openRegistration(null)}>
            {actions.convert ? 'Convert and register in a class' : 'Continue class registration'}
          </button>}
          {actions.edit && <Link className="button-secondary" to={`/leads/${lead.id}/edit`}>Edit lead</Link>}
          {actions.assign && <button type="button" className="button-secondary" onClick={() => setAssignmentOpen(true)}>Reassign lead</button>}
          {lead.converted_student_id && <Link className="button-secondary" to={`/students/${lead.converted_student_id}`}>View student profile</Link>}
          {actions.archive && <button type="button" className="button-danger" disabled={savingAction} onClick={archive}>Archive lead</button>}
        </div>
      </div>
      {emailDraftOpen && <AIEmailDraftDialog key={id} leadId={id} onClose={() => setEmailDraftOpen(false)}
        onAccessLost={() => { setEmailDraftOpen(false); setError('Lead not found or unavailable'); }} />}
      {actionError && <p className="error" role="alert">{actionError}</p>}
      {handoverSuccess && <p className="assignment-success" role="status">{handoverSuccess}</p>}
      {handoverOpen && user?.role === 'manager' && actions.assign && !lead.archived_at && <section className="card">
        <h3>Request team handover</h3>
        <form onSubmit={submitHandoverRequest}>
          <label className="field">Destination team
            <select required value={handoverTeamId} disabled={handoverSaving || handoverTeamsLoading || handoverDestinations.length === 0}
              onChange={(event) => setHandoverTeamId(event.target.value)}>
              <option value="">Choose a destination team</option>
              {handoverDestinations.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
          </label>
          {handoverTeamsLoading && <p role="status">Loading destination teams…</p>}
          {handoverTeamsError && <p className="error" role="alert">{handoverTeamsError}</p>}
          {!handoverTeamsLoading && !handoverTeamsError && handoverDestinations.length === 0 && <p>No active destination teams available.</p>}
          <label className="field">Handover note (optional)
            <textarea maxLength={2000} rows={3} value={handoverNote} disabled={handoverSaving}
              onChange={(event) => setHandoverNote(event.target.value)} />
          </label>
          {handoverError && <p className="error" role="alert">{handoverError}</p>}
          <div className="form-actions">
            <button type="submit" disabled={handoverSaving || handoverTeamsLoading || !handoverTeamId || handoverDestinations.length === 0}>
              {handoverSaving ? 'Sending request…' : 'Send handover request'}
            </button>
            <button type="button" className="button-secondary" disabled={handoverSaving} onClick={() => setHandoverOpen(false)}>Cancel</button>
          </div>
        </form>
      </section>}
      <section className="pipeline-card" aria-label="Pipeline"><h3>Pipeline</h3><PipelineSteps stage={lead.status} />
        {actions.update_stage && <form className="stage-form" onSubmit={changeStage}>
          <label className="field">Move to stage<select value={selectedStage} required onChange={(event) => {
            const next = event.target.value;
            if (next === 'lost') { setLossReasonChoice(''); setStageReason(''); }
            if (next === 'new' && lead.status === 'lost') setStageReason('');
            setSelectedStage(next);
          }}>
            <option value="">Choose a stage</option>{(actions.stage_transitions || []).filter((stage) => stage !== 'enrolled').map((stage) => <option key={stage} value={stage}>{stage}</option>)}
            {(actions.convert || actions.register_class) && <option value="enrolled">Enrolled — convert and register</option>}
          </select></label>
          {selectedStage === 'lost' && <div className="field loss-reason-field">
            <label htmlFor="lead-loss-reason">Reason</label>
            <select id="lead-loss-reason" required value={lossReasonChoice} onChange={(event) => {
              const choice = event.target.value;
              setLossReasonChoice(choice);
              setStageReason(choice && choice !== 'Other' ? choice : '');
            }}>
              <option value="">Choose a common reason</option>{LOSS_REASON_OPTIONS.map((reason) => <option key={reason} value={reason}>{reason}</option>)}
            </select>
            {lossReasonChoice === 'Other' && <textarea aria-label="Other loss reason" placeholder="Enter another reason" value={stageReason}
              required maxLength={2000} onChange={(event) => setStageReason(event.target.value)} />}
          </div>}
          {selectedStage === 'new' && lead.status === 'lost' && <label className="field">Reason for reopening
            <textarea value={stageReason} required maxLength={2000} onChange={(event) => setStageReason(event.target.value)} />
          </label>}
          <button type="submit" disabled={!selectedStage || savingAction}>{selectedStage === 'enrolled' ? 'Continue enrollment' : 'Update stage'}</button>
        </form>}
      </section>
      <div className="tab-list" role="tablist" aria-label="Lead sections">
        {[['overview', 'Overview', null], ['tasks', 'Follow-up Tasks', tasks.length], ['activity', 'Activity Timeline', interactions.length],
          ['appointments', 'Appointments', lead.appointments?.length || 0], ['history', 'History', null]].map(([key, label, count]) => (
          <button key={key} type="button" role="tab" id={`lead-tab-${key}`} aria-controls={`lead-panel-${key}`} aria-selected={tab === key}
            className={tab === key ? 'tab active' : 'tab'} onClick={() => setTab(key)}>
            <span>{label}</span>{count !== null && <span className="tab-count">{count}</span>}
          </button>))}
      </div>
      <div role="tabpanel" id="lead-panel-overview" aria-labelledby="lead-tab-overview" hidden={tab !== 'overview'}>
      <div className="detail-grid">
        <section><h3>Lead</h3><dl>
          <dt>Stage</dt><dd>{lead.status}</dd><dt>Source</dt><dd>{lead.source || '—'}</dd>
          <dt>Date of birth</dt><dd>{formatDay(lead.dob)}</dd>
          <dt>Created</dt><dd>{date(lead.created_at)}</dd><dt>Last updated</dt><dd>{date(lead.updated_at)}</dd>
          <dt>Created by</dt><dd>{lead.created_by_name || '—'}</dd>
        </dl></section>
        <section><h3>Contact</h3><dl>
          <dt>Phone</dt><dd>{lead.phone ? <a href={`tel:${lead.phone}`}>{lead.phone}</a> : '—'}</dd>
          <dt>Email</dt><dd>{lead.email ? <a href={`mailto:${lead.email}`}>{lead.email}</a> : '—'}</dd>
          <dt>Guardian</dt><dd>{lead.guardian_name || '—'}</dd>
          <dt>Guardian phone</dt><dd>{lead.guardian_phone ? <a href={`tel:${lead.guardian_phone}`}>{lead.guardian_phone}</a> : '—'}</dd>
          <dt>Guardian email</dt><dd>{lead.guardian_email ? <a href={`mailto:${lead.guardian_email}`}>{lead.guardian_email}</a> : '—'}</dd>
        </dl></section>
        <section><h3>Admissions context</h3><dl>
          <dt>Courses</dt><dd>{lead.courses?.length ? lead.courses.map((course) => course.name).join(', ') : '—'}</dd>
          <dt>Learning needs</dt><dd>{lead.learning_needs || '—'}</dd><dt>Study schedule</dt><dd><SlotList slots={lead.availability_slots} /></dd><dt>Notes</dt><dd>{lead.notes || '—'}</dd>
        </dl></section>
        <section><h3>Assignment</h3><dl>
          <dt>Counselor</dt><dd>{lead.owner_name || '—'}</dd><dt>Team</dt><dd>{lead.owner_team_name || '—'}</dd>
        </dl></section>
      </div>
      {lead.status !== 'lost' && <CourseSuggestions key={lead.id} lead={lead} onEnroll={(actions.convert || actions.register_class)
        ? openRegistration : undefined} onResult={setSuggestionRows} />}
      {lead.status !== 'lost' && lead.converted_student_id && <StudentRegistrationsSection studentId={lead.converted_student_id} onChanged={loadLead} />}
      </div>
      <div role="tabpanel" id="lead-panel-tasks" aria-labelledby="lead-tab-tasks" hidden={tab !== 'tasks'}>
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Follow-up Tasks</h3>
          {!lead.archived_at && lead.status !== 'lost' && lead.owner_id && (
            <button type="button" className="button-secondary" onClick={() => setTaskModalOpen(true)}>
              + Add Follow-up Task
            </button>
          )}
        </div>
        {tasks.length ? (
          <ul className="history-list" style={{ listStyle: 'none', paddingLeft: 0 }}>
            {tasks.map((t) => (
              <li
                key={t.id}
                style={{
                  borderLeft: t.is_overdue ? '4px solid #ef4444' : t.status === 'done' ? '4px solid #10b981' : '4px solid #3b82f6',
                  padding: '8px 12px',
                  marginBottom: '8px',
                  backgroundColor: t.is_overdue ? '#fef2f2' : 'var(--bg-card, #fff)',
                  borderRadius: '4px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <strong>{t.title}</strong>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span className={`badge badge-${t.priority}`} style={{ textTransform: 'capitalize' }}>
                      {t.priority}
                    </span>
                    {t.is_overdue && (
                      <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.8rem', background: '#fee2e2', padding: '2px 6px', borderRadius: '4px' }}>
                        OVERDUE
                      </span>
                    )}
                    <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                      Status: {t.status}
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#6b7280', margin: '4px 0' }}>
                  <span>Due: {date(t.due_at)}</span>
                  {t.assignee_name && <span> · Assigned to: {t.assignee_name}</span>}
                </div>
                {t.description && <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>{t.description}</p>}
                {t.outcome && (
                  <p style={{ margin: '4px 0', fontSize: '0.9rem', fontStyle: 'italic', color: '#059669' }}>
                    Outcome: {t.outcome} (Completed: {date(t.completed_at)})
                  </p>
                )}
                {lead.status !== 'lost' && t.status !== 'done' && t.status !== 'cancelled' && (
                  <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="button-secondary"
                      style={{ fontSize: '0.8rem', padding: '2px 8px' }}
                      onClick={() => setRescheduleTask(t)}
                    >
                      Reschedule
                    </button>
                    <button
                      type="button"
                      style={{ fontSize: '0.8rem', padding: '2px 8px' }}
                      onClick={() => setCompleteTaskItem(t)}
                    >
                      Mark Complete
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>No follow-up tasks scheduled.</p>
        )}
      </section>
      </div>
      <div role="tabpanel" id="lead-panel-activity" aria-labelledby="lead-tab-activity" hidden={tab !== 'activity'}>
      <section>
        <h3>Activity Timeline</h3>
        {interactionLoadError && <p className="error" role="alert">{interactionLoadError}</p>}
        {interactionLoadError && <button type="button" className="button-secondary" onClick={loadInteractions}>Retry</button>}
        {interactionsLoading ? <p>Loading interactions…</p> : interactions.length ? (
          <ol className="history-list interaction-history">
            {interactions.map((interaction) => (
              <li key={interaction.id}>
                <strong>{INTERACTION_LABELS[interaction.type] || interaction.type}</strong>
                <span><time dateTime={interaction.occurred_at}>{interactionDate(interaction.occurred_at)}</time>
                  {' · '}{interaction.author_name || 'Staff'}</span>
                {interaction.summary && <p>{interaction.summary}</p>}
              </li>
            ))}
          </ol>
        ) : <p>No interactions recorded.</p>}
        {actionsCanLogInteraction ? (
          <div className="timeline-actions">
            <button type="button" disabled={interactionsLoading}
              onClick={() => { setInteractionError(''); setInteractionModalOpen(true); }}>
              + Add Interaction
            </button>
          </div>
        ) : (
          <p className="form-hint">{lead.archived_at ? 'Archived leads are read-only.' : 'You can view the timeline but cannot add interactions.'}</p>
        )}
        {interactionModalOpen && actionsCanLogInteraction && (
          <div className="dialog-backdrop" onMouseDown={(event) => {
            if (event.target === event.currentTarget && !savingInteraction) setInteractionModalOpen(false);
          }}>
            <section className="card interaction-dialog" role="dialog" aria-modal="true"
              aria-labelledby="interaction-dialog-title"
              onKeyDown={(event) => {
                if (event.key === 'Escape' && !savingInteraction) setInteractionModalOpen(false);
              }}>
              <div className="page-heading">
                <h3 id="interaction-dialog-title">Add Interaction</h3>
                <button type="button" className="button-secondary" disabled={savingInteraction}
                  onClick={() => setInteractionModalOpen(false)}>Close</button>
              </div>
              <form className="interaction-form" onSubmit={saveInteraction}>
                <label className="field">Interaction type
                  <select value={interactionType} disabled={savingInteraction || interactionsLoading}
                    onChange={(event) => setInteractionType(event.target.value)}>
                    <option value="call">Call</option>
                    <option value="meeting">Meeting</option>
                    <option value="note">Note</option>
                  </select>
                </label>
                <label className="field">Summary
                  <textarea value={interactionSummary} rows={4} disabled={savingInteraction || interactionsLoading}
                    aria-describedby="interaction-summary-count"
                    onChange={(event) => setInteractionSummary(event.target.value)} />
                </label>
                <div className="interaction-form-actions">
                  <span id="interaction-summary-count" className="form-hint">
                    {trimmedSummaryLength} / 2,000 characters
                  </span>
                  <button type="submit" disabled={savingInteraction || interactionsLoading || trimmedSummaryLength < 1 || trimmedSummaryLength > 2000}>
                    {savingInteraction ? 'Saving…' : 'Save Interaction'}
                  </button>
                </div>
                {interactionError && <p className="error" role="alert">{interactionError}</p>}
                <button type="button" className="button-secondary" disabled={savingInteraction}
                  onClick={() => setInteractionModalOpen(false)}>Cancel</button>
              </form>
            </section>
          </div>
        )}
      </section>
      </div>
      <div role="tabpanel" id="lead-panel-appointments" aria-labelledby="lead-tab-appointments" hidden={tab !== 'appointments'}>
        <section><h3>Appointment timeline</h3>{lead.appointments?.length ? <ol className="history-list">
          {lead.appointments.map((appointment) => <li key={appointment.id}>
            <strong>{appointment.title} · {appointment.status}</strong>
            <span>{date(appointment.start_at)} – {date(appointment.end_at)} · {appointment.room} · {appointment.owner_name}</span>
            {appointment.course_name && <p>{appointment.course_name}</p>}
            {appointment.reminder_task_id && <p>Call reminder due before {date(appointment.reminder_due_at)}.</p>}
            {actions.edit && lead.status !== 'lost' && !lead.archived_at && <button type="button" className="button-secondary" onClick={() => openResult(appointment)}>{lead.trial_results?.some((result) => result.appointment_id === appointment.id) ? 'Edit Trial Result' : 'Record Trial Result'}</button>}
            {lead.trial_results?.filter((result) => result.appointment_id === appointment.id).map((result) => <div key={result.id}><strong>Result: {result.recommended_level}</strong><p>{formatScore(result.score_value)}{result.score_max ? ` / ${formatScore(result.score_max)}` : ''} {result.score_scale || ''}</p>{result.instructor_comments && <p>{result.instructor_comments}</p>}{result.admissions_recommendation && <p>{result.admissions_recommendation}</p>}</div>)}
          </li>)}
        </ol> : <p>No appointments scheduled.</p>}</section>
      </div>
      <div role="tabpanel" id="lead-panel-history" aria-labelledby="lead-tab-history" hidden={tab !== 'history'}>
      <section><h3>Stage history</h3>{lead.stage_history?.length ? <ol className="history-list">
        {lead.stage_history.map((event) => <li key={event.id}>
          <strong>{event.from_stage || '—'} → {event.to_stage}</strong><span>{date(event.occurred_at)} · {event.actor_name || 'Staff'}</span>
          {event.reason && <p>{event.reason}</p>}
        </li>)}
      </ol> : <p>No stage history recorded.</p>}</section>
      <section><h3>Assignment history</h3>{lead.assignment_history?.length ? <ol className="history-list">
        {lead.assignment_history.map((event) => <li key={event.id}>
          <strong>{event.from_owner_name || 'Unassigned'} → {event.to_owner_name || 'Counselor'}</strong>
          <span>{date(event.occurred_at)} · {event.actor_name || 'Staff'}</span>
          {event.note && <p>{event.note}</p>}
        </li>)}
      </ol> : <p>No handovers recorded.</p>}</section>
      </div>
      {resultAppointment && <div className="dialog-backdrop"><section className="dialog card" role="dialog" aria-modal="true" aria-labelledby="trial-result-heading"><h3 id="trial-result-heading">{lead.trial_results?.some((result) => result.appointment_id === resultAppointment.id) ? 'Edit Trial Result' : 'Record Trial Result'}</h3><form onSubmit={saveResult}>
        <label className="field">Score<input type="number" min="0" step="any" required value={resultForm.score_value} onChange={(e) => setResultForm({ ...resultForm, score_value: e.target.value })} /></label>
        <label className="field">Score scale<input maxLength="120" value={resultForm.score_scale} onChange={(e) => setResultForm({ ...resultForm, score_scale: e.target.value })} /></label>
        <label className="field">Maximum score<input type="number" min="0.01" step="any" value={resultForm.score_max} onChange={(e) => setResultForm({ ...resultForm, score_max: e.target.value })} /></label>
        <label className="field">Recommended level<input required maxLength="120" value={resultForm.recommended_level} onChange={(e) => setResultForm({ ...resultForm, recommended_level: e.target.value })} /></label>
        <label className="field">Instructor comments<textarea maxLength="10000" value={resultForm.instructor_comments} onChange={(e) => setResultForm({ ...resultForm, instructor_comments: e.target.value })} /></label>
        <label className="field">Admissions recommendation<textarea maxLength="10000" value={resultForm.admissions_recommendation} onChange={(e) => setResultForm({ ...resultForm, admissions_recommendation: e.target.value })} /></label>
        {resultError && <p className="error" role="alert">{resultError}</p>}
        <div className="form-actions"><button disabled={resultSaving} type="submit">{resultSaving ? 'Saving…' : 'Save Trial Result'}</button><button className="button-secondary" type="button" disabled={resultSaving} onClick={() => setResultAppointment(null)}>Cancel</button></div>
      </form></section></div>}
      {assignmentOpen && <AssignmentDialog leads={[lead]} onClose={() => setAssignmentOpen(false)}
        onComplete={() => { api.get(`/leads/${id}`).then((response) => setLead(response.data)); }}
        onConflict={(message) => { setAssignmentOpen(false); setActionError(message); loadLead(); }} />}
      {registrationOpen && <LeadRegistrationDialog lead={lead} preferredIntake={registrationIntake} suggestions={registrationSuggestions} onClose={() => setRegistrationOpen(false)}
        onConverted={(studentId) => {
          setLead((current) => ({ ...current, converted_student_id: studentId,
            authorized_actions: { ...current.authorized_actions, convert: false, register_class: true } }));
          api.get(`/leads/${id}`).then((response) => setLead(response.data))
            .catch(() => setActionError('Student created. Unable to refresh Lead details; reload before changing the Lead stage.'));
        }}
        onComplete={() => { api.get(`/leads/${id}`).then((response) => setLead(response.data)); }} />}
      {taskModalOpen && (
        <CreateTaskDialog
          lead={lead}
          onClose={() => setTaskModalOpen(false)}
          onComplete={() => {
            loadTasks();
            loadLead();
          }}
        />
      )}
      {rescheduleTask && (
        <RescheduleTaskDialog
          task={rescheduleTask}
          onClose={() => setRescheduleTask(null)}
          onComplete={() => loadTasks()}
        />
      )}
      {completeTaskItem && (
        <CompleteTaskDialog
          task={completeTaskItem}
          onClose={() => setCompleteTaskItem(null)}
          onComplete={() => loadTasks()}
        />
      )}
        {appointmentOpen && <ScheduleAppointmentDialog lead={lead} onClose={() => setAppointmentOpen(false)}
          onComplete={() => { api.get(`/leads/${id}`).then((response) => setLead(response.data)); }} />}
    </section>
  );
}

export function LeadForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY_LEAD);
  const [version, setVersion] = useState(null);
  const [courses, setCourses] = useState([]);
  const [counselors, setCounselors] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [duplicateToken, setDuplicateToken] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      allOpenCourses(),
      user.role === 'manager' ? api.get('/users') : Promise.resolve({ data: { data: [] } }),
      editing ? api.get(`/leads/${id}`) : Promise.resolve({ data: null }),
    ]).then(([openCourses, userResponse, leadResponse]) => {
      if (!active) return;
      // Keep recorded interests selectable after a course is hidden, so editing cannot silently drop them.
      const recorded = leadResponse.data?.courses || [];
      const known = new Set(openCourses.map((course) => course.id));
      const options = [...openCourses, ...recorded.filter((course) => !known.has(course.id))];
      for (const courseId of leadResponse.data?.course_ids || []) {
        if (!options.some((course) => course.id === courseId)) options.push({ id: courseId, name: 'Unavailable course' });
      }
      setCourses(options);
      setCounselors((userResponse.data.data || []).filter((person) =>
        person.role === 'counselor' && person.is_active && person.team_id === user.teamId));
      if (leadResponse.data) {
        const lead = leadResponse.data;
        setForm({
          full_name: lead.full_name || '', dob: lead.dob ? String(lead.dob).slice(0, 10) : '',
          phone: lead.phone || '', email: lead.email || '', guardian_name: lead.guardian_name || '',
          guardian_phone: lead.guardian_phone || '', guardian_email: lead.guardian_email || '',
          source: lead.source || 'Other', course_ids: lead.course_ids || [],
          learning_needs: lead.learning_needs || '', notes: lead.notes || '', owner_id: lead.owner_id || '',
          availability_slots: lead.availability_slots || [],
        });
        setVersion(lead.version);
      }
    }).catch((reason) => setError(reason.response?.data?.message || 'Unable to load the form data'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [editing, id, user.role, user.teamId]);

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setError('');
    if (['phone','email','guardian_phone','guardian_email'].includes(field)) {
      setDuplicateToken('');
      setDuplicateWarning(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true); setError(''); setFieldErrors({});
    const body = {
      full_name: form.full_name, dob: form.dob, phone: form.phone, email: form.email,
      guardian_name: form.guardian_name, guardian_phone: form.guardian_phone, guardian_email: form.guardian_email,
      source: form.source, course_ids: form.course_ids, learning_needs: form.learning_needs, notes: form.notes,
      availability_slots: form.availability_slots,
    };
    if (user.role === 'manager' && !editing) body.owner_id = form.owner_id;
    if (editing) body.expected_version = version;
    if (duplicateToken) body.duplicate_confirmation_token = duplicateToken;
    try {
      if (editing) await api.patch(`/leads/${id}`, body);
      else await api.post('/leads', body);
      navigate('/leads', { replace: true });
    } catch (reason) {
      const response = reason.response?.data;
      if (response?.code === 'DUPLICATE_CONFIRMATION_REQUIRED') {
        setDuplicateToken(response.confirmationToken);
        setDuplicateWarning(true);
      } else {
        setError(response?.message || 'Unable to save this lead');
        setFieldErrors(response?.details?.fieldErrors || {});
      }
    } finally { setSaving(false); }
  };

  const fieldError = (name) => fieldErrors[name]?.[0] && <span className="field-error">{fieldErrors[name][0]}</span>;
  if (loading) return <p>Loading lead form…</p>;

  return (
    <section className="card lead-form-card">
      <h2>{editing ? 'Edit lead' : 'Create lead'}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {duplicateWarning && <div className="duplicate-warning" role="alert">
        <p>A lead with matching contact information may already exist. No matching lead details are shown.</p>
        <div className="form-actions">
          <button type="button" onClick={() => { setDuplicateToken(''); setDuplicateWarning(false); }}>Cancel</button>
          <button type="submit" form="lead-form" disabled={saving}>{saving ? 'Saving…' : 'Confirm and save'}</button>
        </div>
      </div>}
      <form id="lead-form" className="lead-form" onSubmit={submit}>
        <div className="lead-form-grid">
          <label className="field">Full name<input required maxLength={200} value={form.full_name} onChange={(e) => update('full_name', e.target.value)} />{fieldError('full_name')}</label>
          <label className="field">Date of birth<input type="date" value={form.dob} onChange={(e) => update('dob', e.target.value)} />{fieldError('dob')}</label>
          <label className="field">Phone<input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} />{fieldError('phone')}</label>
          <label className="field">Email<input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />{fieldError('email')}</label>
          <label className="field">Guardian name<input value={form.guardian_name} onChange={(e) => update('guardian_name', e.target.value)} />{fieldError('guardian_name')}</label>
          <label className="field">Guardian phone<input type="tel" value={form.guardian_phone} onChange={(e) => update('guardian_phone', e.target.value)} />{fieldError('guardian_phone')}</label>
          <label className="field">Guardian email<input type="email" value={form.guardian_email} onChange={(e) => update('guardian_email', e.target.value)} />{fieldError('guardian_email')}</label>
          <label className="field">Source<select required value={form.source} onChange={(e) => update('source', e.target.value)}>
            {Array.from(new Set([...SOURCES, form.source])).map((source) => <option key={source} value={source}>{source}</option>)}
          </select>{fieldError('source')}</label>
          {user.role === 'manager' && <label className="field">Owner<select required value={form.owner_id} onChange={(e) => update('owner_id', e.target.value)}>
            <option value="">Select a Counselor</option>
            {counselors.map((counselor) => <option key={counselor.id} value={counselor.id}>{counselor.full_name}</option>)}
          </select>{fieldError('owner_id')}</label>}
          <label className="field full-width">Courses of interest<select multiple value={form.course_ids} onChange={(e) => update('course_ids', Array.from(e.target.selectedOptions, (option) => option.value))}>
            {courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
          </select>{fieldError('course_ids')}</label>
          <SlotPicker legend="Preferred study schedule" value={form.availability_slots} invalid={Boolean(fieldErrors.availability_slots)}
            onChange={(slots) => update('availability_slots', slots)} />
          <label className="field full-width">Learning needs<textarea rows="3" value={form.learning_needs} onChange={(e) => update('learning_needs', e.target.value)} />{fieldError('learning_needs')}</label>
          <label className="field full-width">Notes<textarea rows="3" value={form.notes} onChange={(e) => update('notes', e.target.value)} />{fieldError('notes')}</label>
        </div>
        <p className="form-hint">Provide at least one learner contact method. Phone numbers are saved in Vietnamese international format.</p>
        {fieldError('course_ids')}
        <div className="form-actions">
          <Link to="/leads" className="button-secondary">Cancel</Link>
          <button type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create lead'}</button>
        </div>
      </form>
    </section>
  );
}

const GenericPage = ({ title, endpoint, columns, headerAction }) => <DataTable title={title} endpoint={endpoint} columns={columns} headerAction={headerAction} />;
export const Students = () => (
  <DataTable
    title="Students"
    endpoint="/students"
    columns={[
      { key: 'full_name', label: 'Name', render: (row) => <Link to={`/students/${row.id}`}>{row.full_name}</Link> },
      { key: 'phone', label: 'Phone' },
      { key: 'email', label: 'Email' },
      { key: 'status', label: 'Status' },
    ]}
    actions={(row) => <Link className="button-secondary" to={`/students/${row.id}`}>View</Link>}
  />
);

export function StudentDetail() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [guardians, setGuardians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([api.get(`/students/${id}`), api.get(`/students/${id}/guardians`)])
      .then(([stuRes, guaRes]) => {
        if (!active) return;
        setStudent(stuRes.data);
        setGuardians(guaRes.data.data || []);
      })
      .catch((reason) => { if (active) setError(reason.response?.data?.message || 'Student not found or unavailable'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <p>Loading student profile…</p>;
  if (error) return <section className="card"><p className="error" role="alert">{error}</p><Link to="/students">Back to students</Link></section>;
  if (!student) return <section className="card"><p>Student not found.</p><Link to="/students">Back to students</Link></section>;

  return (
    <section className="card lead-detail">
      <div className="page-heading">
        <div><Link to="/students">← Back to students</Link><h2>{student.full_name}</h2></div>
      </div>
      <div className="detail-grid">
        <section><h3>Student profile</h3><dl>
          <dt>Status</dt><dd>{student.status}</dd>
          <dt>Date of birth</dt><dd>{formatDay(student.dob)}</dd>
          <dt>Phone</dt><dd>{student.phone || '—'}</dd>
          <dt>Email</dt><dd>{student.email || '—'}</dd>
        </dl></section>
        <section><h3>Guardians</h3>{guardians.length === 0 ? <p>No guardians linked.</p> :
          <ol className="history-list">{guardians.map((g) => (
            <li key={g.id}>
              <strong>{g.full_name}</strong>{g.relationship ? ` (${g.relationship})` : ''}{g.is_primary ? ' · Primary' : ''}
              <span>{g.phone || '—'} · {g.email || '—'}</span>
            </li>
          ))}</ol>}
        </section>
      </div>
      <StudentRegistrationsSection studentId={id} />
    </section>
  );
}
function TeamManagement() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const isAdmin = user?.role === 'admin';
  const canReadTeams = isAdmin || user?.role === 'manager';
  const [teams, setTeams] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [selectedTeam, setSelectedTeam] = useState(null);
  const canEditSelectedTeam = Boolean(selectedTeam?.is_active && (isAdmin
    || (user?.role === 'manager' && selectedTeam.id === user.teamId)));
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [teamHistory, setTeamHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [saving, setSaving] = useState(false);
  const [disbandEnabled, setDisbandEnabled] = useState(false);
  const [disbandCapabilityLoading, setDisbandCapabilityLoading] = useState(false);
  const [disbandCapabilityError, setDisbandCapabilityError] = useState('');
  const [disbandConfirmOpen, setDisbandConfirmOpen] = useState(false);
  const [disbandConfirmName, setDisbandConfirmName] = useState('');
  const [disbanding, setDisbanding] = useState(false);
  const [disbandEffects, setDisbandEffects] = useState(null);
  const [mode, setMode] = useState('view');
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const historySnapshot = teamHistory?.snapshot;
  const historyTeamTotals = historySnapshot?.teamTotals || {};
  const counselorRoster = Array.isArray(historySnapshot?.counselors) ? historySnapshot.counselors : [];

  const loadTeams = useCallback(async (preferredId) => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/teams');
      const rows = Array.isArray(response.data.data) ? response.data.data : [];
      setTeams(rows);
      const nextId = rows.some((team) => team.id === preferredId) ? preferredId
        : user?.role === 'manager' ? rows.find((team) => team.id === user.teamId)?.id || rows[0]?.id || '' : '';
      setSelectedId(nextId);
      if (!nextId) setSelectedTeam(null);
    } catch (reason) {
      setTeams([]);
      setSelectedId('');
      setSelectedTeam(null);
      setError(reason.response?.status === 403
        ? 'You do not have permission to view teams.' : 'Unable to load teams.');
    } finally { setLoading(false); }
  }, [user?.role, user?.teamId]);

  useEffect(() => {
    if (canReadTeams) loadTeams();
  }, [canReadTeams, loadTeams]);

  useEffect(() => {
    if (!isAdmin) return undefined;
    let active = true;
    setDisbandCapabilityLoading(true);
    setDisbandCapabilityError('');
    api.get('/teams/disbandment-capability')
      .then(({ data }) => { if (active) setDisbandEnabled(data?.enabled === true); })
      .catch(() => { if (active) setDisbandCapabilityError('Unable to check team disbandment availability.'); })
      .finally(() => { if (active) setDisbandCapabilityLoading(false); });
    return () => { active = false; };
  }, [isAdmin]);

  useEffect(() => {
    if (!selectedId || mode === 'create') return undefined;
    let active = true;
    setDetailLoading(true);
    setError('');
    api.get(`/teams/${encodeURIComponent(selectedId)}`)
      .then(({ data }) => {
        if (!active) return;
        setSelectedTeam(data);
        if (mode !== 'edit') setMode('view');
      })
      .catch((reason) => {
        if (!active) return;
        setSelectedTeam(null);
        setError(reason.response?.status === 403
          ? 'You do not have permission to view teams.'
          : reason.response?.status === 404 ? 'Team not found.' : 'Unable to load team details.');
      })
      .finally(() => { if (active) setDetailLoading(false); });
    return () => { active = false; };
  }, [selectedId, mode]);

  useEffect(() => {
    if (user?.role !== 'manager' || selectedTeam?.is_active !== false) {
      setTeamHistory(null);
      setHistoryError('');
      setHistoryLoading(false);
      return undefined;
    }
    let active = true;
    setTeamHistory(null);
    setHistoryLoading(true);
    setHistoryError('');
    api.get(`/teams/${encodeURIComponent(selectedTeam.id)}/history`)
      .then(({ data }) => { if (active) setTeamHistory(data); })
      .catch((reason) => {
        if (!active) return;
        setTeamHistory(null);
        setHistoryError(reason.response?.status === 404
          ? 'Team history is not available.' : 'Unable to load team history.');
      })
      .finally(() => { if (active) setHistoryLoading(false); });
    return () => { active = false; };
  }, [selectedTeam?.id, selectedTeam?.is_active, user?.role]);

  if (!canReadTeams) return null;

  const beginCreate = () => {
    setMode('create');
    setSelectedTeam(null);
    setDisbandEffects(null);
    setTeamHistory(null);
    setHistoryError('');
    setForm({ name: '', description: '' });
    setError('');
    setNotice('');
  };

  const beginEdit = () => {
    if (!canEditSelectedTeam) return;
    setDisbandEffects(null);
    setMode('edit');
    setForm({ name: selectedTeam.name, description: selectedTeam.description || '' });
    setError('');
    setNotice('');
  };

  const cancelForm = () => {
    setMode('view');
    setError('');
    if (selectedId) setSelectedTeam(teams.find((team) => team.id === selectedId) || null);
  };

  const saveTeam = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const name = form.name.trim();
    const description = form.description.trim();
    if (Array.from(name).length < 2 || Array.from(name).length > 100) {
      setError('Team name must be between 2 and 100 characters.');
      return;
    }
    if (Array.from(description).length > 500) {
      setError('Description must be 500 characters or fewer.');
      return;
    }

    setSaving(true);
    try {
      const body = { name, description: description || null };
      const response = mode === 'create'
        ? await api.post('/teams', body)
        : await api.patch(`/teams/${encodeURIComponent(selectedId)}`, body);
      const saved = response.data;
      setTeams((current) => mode === 'create'
        ? [...current, saved].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
        : current.map((team) => team.id === saved.id ? saved : team));
      setSelectedId(saved.id);
      setSelectedTeam(saved);
      setMode('view');
      setNotice(mode === 'create' ? 'Team created.' : 'Team changes saved.');
    } catch (reason) {
      const status = reason.response?.status;
      setError(status === 403 ? 'You do not have permission to manage teams.'
        : status === 409 ? 'A team with this name already exists in the organization.'
          : status === 400 ? 'Check the team name and description, then try again.'
            : status === 404 ? 'Team not found.' : 'Unable to save the team. Please try again.');
    } finally { setSaving(false); }
  };

  const disbandSelectedTeam = async (event) => {
    event.preventDefault();
    if (!isAdmin || !disbandEnabled || !selectedTeam?.is_active || disbanding ||
        disbandConfirmName.trim() !== selectedTeam.name) {
      setError('Enter the exact team name to confirm disbandment.');
      return;
    }
    setDisbanding(true);
    setError('');
    setNotice('');
    setDisbandEffects(null);
    try {
      const { data } = await api.delete(`/teams/${encodeURIComponent(selectedTeam.id)}`);
      const disbandedTeam = data.team;
      setTeams((current) => current.map((team) => team.id === disbandedTeam.id ? disbandedTeam : team));
      setSelectedTeam(disbandedTeam);
      setMode('view');
      setDisbandConfirmOpen(false);
      setDisbandConfirmName('');
      setNotice('Team disbanded.');
      setDisbandEffects(data.effects || {});
    } catch (reason) {
      setError(reason.response?.status === 403 ? 'You do not have permission to manage teams.'
        : reason.response?.status === 404 ? 'Team not found.'
          : reason.response?.status === 405 ? 'Team disbandment is currently unavailable.'
            : reason.response?.status === 409 ? 'The team changed before disbandment. Reload and try again.'
              : 'Unable to disband the team. No partial changes were saved.');
    } finally { setDisbanding(false); }
  };

  return (
    <section className="card">
      <div className="page-heading">
        <h2>Teams</h2>
        {isAdmin && <button type="button" onClick={beginCreate}>Create team</button>}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {disbandEffects && <ul aria-label="Disbandment results">
        <li>Counselors deactivated:{' '}{disbandEffects.counselorsDeactivated ?? 0}</li>
        <li>Lead team assignments cleared:{' '}{disbandEffects.leadsCleared ?? 0}</li>
        <li>Open tasks closed:{' '}{disbandEffects.tasksClosed ?? 0}</li>
        <li>Future appointments cancelled:{' '}{disbandEffects.appointmentsCancelled ?? 0}</li>
        <li>Pending membership requests cancelled:{' '}{disbandEffects.pendingRequestsCancelled ?? 0}</li>
      </ul>}
      {loading ? <p>Loading teams…</p> : (
        <div className={`team-management-layout${isAdmin ? '' : ' manager-team-layout'}`}>
          {isAdmin && <section aria-label="Team list">
            <h3>Team list</h3>
            {teams.length ? <ul className="history-list">
              {teams.map((team) => (
                <li key={team.id}>
                  <button type="button" className="button-secondary" onClick={() => {
                    setSelectedId(team.id);
                    setMode('view');
                    setDisbandEffects(null);
                    setTeamHistory(null);
                    setHistoryError('');
                    setError('');
                    setNotice('');
                  }}>{team.name}</button>
                  {!team.is_active && <span> · Disbanded</span>}
                </li>
              ))}
            </ul> : <p>{isAdmin ? 'No teams have been created.' : 'No team is assigned to your account.'}</p>}
          </section>}
          <section>
            <h3>{mode === 'create' ? 'Create team' : mode === 'edit' ? 'Edit team' : 'Team details'}</h3>
            {mode === 'create' || mode === 'edit' ? (
              <form className="lead-filters" onSubmit={saveTeam}>
                {mode === 'edit' && selectedTeam && <p><strong>Team ID:</strong> <code>{selectedTeam.id}</code></p>}
                <label className="field">Team name
                  <input required value={form.name}
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
                </label>
                <label className="field">Description (optional)
                  <textarea value={form.description}
                    onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
                </label>
                <p className="form-hint">Team ID is generated by the system and cannot be changed.</p>
                <div className="filter-actions">
                  <button type="submit" disabled={saving}>{saving ? 'Saving…' : mode === 'create' ? 'Create team' : 'Save changes'}</button>
                  <button type="button" className="button-secondary" disabled={saving} onClick={cancelForm}>Cancel</button>
                </div>
              </form>
            ) : detailLoading ? <p>Loading team details…</p> : selectedTeam ? (
              <div>
                <dl>
                  <dt>Team ID</dt><dd><code>{selectedTeam.id}</code></dd>
                  <dt>Team name</dt><dd>{selectedTeam.name}</dd>
                  <dt>Description</dt><dd>{selectedTeam.description || 'No description provided.'}</dd>
                  <dt>Status</dt><dd>{selectedTeam.is_active ? 'Active' : 'Disbanded'}</dd>
                </dl>
                {isAdmin && selectedTeam.is_active && (
                  <>
                    <button type="button" onClick={beginEdit}>Edit team</button>
                    {disbandCapabilityLoading ? <p role="status">Checking disbandment availability…</p>
                      : disbandCapabilityError ? <p className="error" role="alert">{disbandCapabilityError}</p>
                        : !disbandEnabled ? <p role="status">Team disbandment is disabled until team isolation checks are complete.</p>
                          : !disbandConfirmOpen ? <button type="button" className="button-danger"
                            onClick={() => { setDisbandConfirmOpen(true); setDisbandConfirmName(''); setError(''); }}>Disband team</button>
                            : <form className="card" onSubmit={disbandSelectedTeam}>
                              <h4>Confirm team disbandment</h4>
                              <p>This action is permanent. Counselors will be deactivated, Lead team assignments cleared, open tasks closed, future appointments cancelled, and a final snapshot recorded.</p>
                              <label className="field">Enter <strong>{selectedTeam.name}</strong> to confirm
                                <input autoComplete="off" value={disbandConfirmName} disabled={disbanding}
                                  onChange={(event) => setDisbandConfirmName(event.target.value)} />
                              </label>
                              <div className="form-actions">
                                <button type="submit" className="button-danger" disabled={disbanding || disbandConfirmName.trim() !== selectedTeam.name}>
                                  {disbanding ? 'Disbanding…' : 'Confirm disbandment'}
                                </button>
                                <button type="button" className="button-secondary" disabled={disbanding}
                                  onClick={() => { setDisbandConfirmOpen(false); setDisbandConfirmName(''); }}>Cancel</button>
                              </div>
                            </form>}
                  </>
                )}
                {user?.role === 'manager' && canEditSelectedTeam && (
                  <button type="button" onClick={beginEdit}>Edit team information</button>
                )}
                {!selectedTeam.is_active && <p role="status">This disbanded team is read-only.</p>}
                {user?.role === 'manager' && !selectedTeam.is_active && (
                  <section aria-label="Disbandment history">
                    <h4>Final team snapshot</h4>
                    {historyLoading ? <p>Loading team history…</p>
                      : historyError ? <p role={historyError === 'Team history is not available.' ? 'status' : 'alert'}>{historyError}</p>
                        : historySnapshot ? (
                          <div>
                            <p><strong>Snapshot captured:</strong> {formatHoChiMinh(historySnapshot.captured_at, language)}</p>
                            <section>
                              <h5>Team totals</h5>
                              <dl>
                                <dt>Active Leads</dt><dd>{historyTeamTotals.activeLeads ?? 0}</dd>
                                <dt>Open tasks</dt><dd>{historyTeamTotals.openTasks ?? 0}</dd>
                                <dt>Overdue tasks</dt><dd>{historyTeamTotals.overdueTasks ?? 0}</dd>
                              </dl>
                              <p><strong>Unscoped active Leads:</strong> {historySnapshot.unscopedActiveLeads ?? 0}</p>
                              {historySnapshot.teamMetricsExcludeUnscopedLeads && (
                                <p className="form-hint" role="alert">
                                  {historySnapshot.warning || 'Team metrics exclude Leads with team_id = NULL.'}
                                </p>
                              )}
                            </section>
                            <h5>Counselor roster</h5>
                            {counselorRoster.length ? (
                              <ul className="history-list">
                                {counselorRoster.map((counselor) => (
                                  <li key={counselor.counselorId}>
                                    <strong>Counselor ID:</strong> <code>{counselor.counselorId}</code>
                                    <dl>
                                      <dt>Active Leads</dt><dd>{counselor.activeLeads ?? 0}</dd>
                                      <dt>Open tasks</dt><dd>{counselor.openTasks ?? 0}</dd>
                                      <dt>Overdue tasks</dt><dd>{counselor.overdueTasks ?? 0}</dd>
                                    </dl>
                                  </li>
                                ))}
                              </ul>
                            ) : <p>No Counselors were recorded in this snapshot.</p>}
                          </div>
                        ) : null}
                  </section>
                )}
              </div>
            ) : <p className="form-hint">{isAdmin ? 'Choose a team from the list to view its details.' : 'No team is assigned to your account.'}</p>}
          </section>
        </div>
      )}
    </section>
  );
}

export const Guardians = () => <GenericPage title="Guardians" endpoint="/guardians" columns={[{ key: 'full_name', label: 'Name' }, { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' }]} />;
// F06/UC-002 task queue: the API derives is_overdue (status 'todo' and due_at < now); it is shown, never stored.
export const Tasks = () => <GenericPage title="Tasks" endpoint="/tasks" summaryRenderer={(rows) => <div className="task-summary" aria-label="Task totals">
  <div><span>Pending</span><strong>{rows.filter((task) => task.status === 'todo').length}</strong></div>
  <div><span>Overdue</span><strong className="task-summary-overdue">{rows.filter((task) => task.is_overdue).length}</strong></div>
  <div><span>Completed</span><strong>{rows.filter((task) => task.status === 'done').length}</strong></div>
</div>} columns={[
  { key: 'title', label: 'Task' },
  { key: 'lead_name', label: 'Lead', render: (t) => (t.lead_id ? <Link to={`/leads/${t.lead_id}`}>{t.lead_name}</Link> : '') },
  { key: 'priority', label: 'Priority' },
  { key: 'status', label: 'Status', render: (t) => (t.is_overdue
    ? <span style={{ color: '#ef4444', fontWeight: 'bold' }}>Overdue</span>
    : t.status) },
  { key: 'due_at', label: 'Due', render: (t) => formatDateTime(t.due_at, '') },
  { key: 'assignee_name', label: 'Assignee' },
]} />;
export function Appointments() {
  const { language } = useLanguage();
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/appointments').then((response) => setAppointments(response.data.data || []))
      .catch((reason) => setError(reason.response?.data?.message || 'Unable to load appointments'))
      .finally(() => setLoading(false));
  }, []);
  return <section className="card"><div className="page-heading"><h2>Appointments calendar</h2></div>
    {error && <p className="error" role="alert">{error}</p>}
    {loading ? <p>Loading appointments…</p> : appointments.length ? <div className="table-scroll"><table>
      <thead><tr><th>Date and time</th><th>Appointment</th><th>Student</th><th>Course</th><th>Room</th><th>Counselor</th></tr></thead>
    <tbody>{appointments.map((appointment) => <tr key={appointment.id}>
        <td>{formatHoChiMinh(appointment.start_at, language)} – {formatHoChiMinh(appointment.end_at, language)}</td>
        <td>{appointment.title}</td><td><Link to={`/leads/${appointment.lead_id}`}>{appointment.student_name}</Link></td>
        <td>{appointment.course_name || '—'}</td><td>{appointment.room}</td><td>{appointment.owner_name}</td>
      </tr>)}</tbody>
    </table></div> : <p>No upcoming appointments.</p>}
  </section>;
}
export const Activities = () => <GenericPage title="Activities" endpoint="/activities" columns={[{ key: 'subject', label: 'Subject' }, { key: 'type', label: 'Type' }, { key: 'occurred_at', label: 'Occurred' }]} />;
function CreateUserForm({ onCreated, onClose }) {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'counselor', teamId: '' });
  const [teams, setTeams] = useState([]);
  const [teamsLoading, setTeamsLoading] = useState(true);
  const [teamsError, setTeamsError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    const loadTeams = async () => {
      const pageSize = 100;
      const first = await api.get('/teams', { params: { page: 1, limit: pageSize } });
      const pageCount = Math.ceil((first.data?.total || 0) / pageSize);
      const remaining = await Promise.all(Array.from({ length: Math.max(pageCount - 1, 0) }, (_, index) =>
        api.get('/teams', { params: { page: index + 2, limit: pageSize } })));
      const allTeams = [first, ...remaining].flatMap((response) => response.data?.data || []);
      if (active) setTeams(allTeams.filter((team) => team.is_active));
    };
    loadTeams()
      .catch(() => { if (active) setTeamsError('Unable to load active teams.'); })
      .finally(() => { if (active) setTeamsLoading(false); });
    return () => { active = false; };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (form.role !== 'admin' && !form.teamId) {
      setError('Select an active team for a Manager or Counselor.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/users', {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        teamId: form.teamId || null,
      });
      setForm({ fullName: '', email: '', password: '', role: 'counselor', teamId: '' });
      setSuccess('User created.');
      onCreated();
    } catch (reason) {
      setError(reason.response?.data?.message || 'Unable to create user. Please check the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  return <section className="card create-user-panel">
    <div className="page-heading">
      <h2>Create user</h2>
      <button type="button" className="button-secondary" onClick={onClose}>Close</button>
    </div>
    <form onSubmit={submit}>
      <label className="field">Full name
        <input required minLength={2} value={form.fullName} disabled={saving}
          onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))} />
      </label>
      <label className="field">Email
        <input required type="email" value={form.email} disabled={saving}
          onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
      </label>
      <label className="field">Password
        <input required type="password" minLength={6} value={form.password} disabled={saving}
          onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />
      </label>
      <label className="field">Role
        <select value={form.role} disabled={saving}
          onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}>
          <option value="admin">Admin</option>
          <option value="manager">Manager</option>
          <option value="counselor">Counselor</option>
        </select>
      </label>
      <label className="field">Team{form.role === 'admin' ? ' (optional)' : ''}
        <select required={form.role !== 'admin'} value={form.teamId} disabled={saving || teamsLoading || teams.length === 0}
          onChange={(event) => setForm((current) => ({ ...current, teamId: event.target.value }))}>
          <option value="">{form.role === 'admin' ? 'No team' : 'Select an active team'}</option>
          {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
        </select>
      </label>
      {teamsLoading && <p role="status">Loading teams…</p>}
      {teamsError && <p className="error" role="alert">{teamsError}</p>}
      {!teamsLoading && !teamsError && teams.length === 0 && <p>No active teams are available.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {success && <p className="assignment-success" role="status">{success}</p>}
      <div className="form-actions">
        <button type="submit" disabled={saving || (form.role !== 'admin' && (teamsLoading || teams.length === 0))}>
          {saving ? 'Creating user…' : 'Create user'}
        </button>
      </div>
    </form>
  </section>;
}
export function Users() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const columns = [
    { key: 'full_name', label: 'Name' },
    { key: 'email', label: 'Email' },
    ...(user?.role === 'admin' ? [{ key: 'team_name', label: 'Team', render: (row) => row.role === 'admin' ? '—' : row.team_name || 'Unassigned' }] : []),
    { key: 'role', label: 'Role' },
  ];
  return <>
    {user?.role === 'admin' && createOpen && <CreateUserForm
      onClose={() => setCreateOpen(false)}
      onCreated={() => { setRefreshKey((value) => value + 1); setCreateOpen(false); }} />}
    <GenericPage key={user?.role === 'admin' ? refreshKey : 'users'} title="Users" endpoint="/users"
      columns={columns}
      headerAction={user?.role === 'admin' && <button type="button" onClick={() => setCreateOpen((open) => !open)}>
        {createOpen ? 'Close' : 'Create user'}
      </button>} />
  </>;
}

export function Teams() {
  return <TeamManagement />;
}

export function LeadHandoverInbox() {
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
    if (user?.role !== 'manager') return undefined;
    loadInbox();
    loadCounselors();
    return undefined;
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
        decision === 'approve' ? { decision, owner_id: ownerId } : { decision },
        { headers: { 'X-CSRF-Protection': '1' } });
      setRequests((current) => current.filter((item) => item.id !== request.id));
      setSelectedOwners((current) => {
        const next = { ...current };
        delete next[request.id];
        return next;
      });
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
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  };

  return <section className="card">
    <div className="page-heading"><h2>Lead handover inbox</h2>
      <button type="button" className="button-secondary" disabled={loading} onClick={() => { loadInbox(); loadCounselors(); }}>Refresh</button>
    </div>
    {notice && <p role="status">{notice}</p>}
    {loading ? <p role="status">Loading Lead handover requests…</p> : error ? <div>
      <p className="error" role="alert">{error}</p>
      <button type="button" onClick={() => loadInbox()}>Retry</button>
    </div> : requests.length === 0 ? <p>No pending Lead handover requests.</p> : (
      <div className="table-scroll">
        <table>
          <thead><tr>
            <th>Lead ID</th><th>Stage</th><th>Source team</th><th>Destination team</th>
            <th>Requested by</th><th>Note</th><th>Requested</th><th>Destination Counselor</th><th>Actions</th>
          </tr></thead>
          <tbody>{requests.map((request) => {
            const action = processing[request.id];
            return <tr key={request.id} aria-busy={Boolean(action)}>
              <td>{request.lead_id}</td>
              <td>{request.lead_status}</td>
              <td>{request.source_team_name}</td>
              <td>{request.destination_team_name}</td>
              <td>{request.requested_by_name}</td>
              <td>{request.request_note || '—'}</td>
              <td>{formatDate(request.requested_at)}</td>
              <td>
                <select aria-label={`Destination Counselor for Lead ${request.lead_id}`}
                  value={selectedOwners[request.id] || ''} disabled={Boolean(action) || counselorsLoading || Boolean(counselorsError)}
                  onChange={(event) => setSelectedOwners((current) => ({ ...current, [request.id]: event.target.value }))}>
                  <option value="">Select a Counselor</option>
                  {counselors.map((counselor) => <option key={counselor.id} value={counselor.id}>{counselor.full_name}</option>)}
                </select>
                {counselorsLoading && <small role="status">Loading Counselors…</small>}
                {counselorsError && <small className="error" role="alert">{counselorsError}</small>}
                {!counselorsLoading && !counselorsError && counselors.length === 0 && <small>No active Counselors available.</small>}
              </td>
              <td>
                {action ? <span role="status">{action === 'approve' ? 'Approving…' : 'Rejecting…'}</span> : <>
                  <button type="button" disabled={counselorsLoading || Boolean(counselorsError) || counselors.length === 0}
                    onClick={() => decide(request, 'approve')}>Approve</button>{' '}
                  <button type="button" className="button-secondary" onClick={() => decide(request, 'reject')}>Reject</button>
                </>}
                {decisionErrors[request.id] && <p className="error" role="alert">{decisionErrors[request.id]}</p>}
              </td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    )}
  </section>;
}
export const AuditLog = () => <GenericPage title="Audit log" endpoint="/audit-logs" columns={[{ key: 'entity_type', label: 'Entity' }, { key: 'action', label: 'Action' }, { key: 'created_at', label: 'Time' }]} />;
