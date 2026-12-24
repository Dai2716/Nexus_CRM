import { useEffect, useRef, useState } from 'react';
import api from '../api/client';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import CourseSearch from '../components/CourseSearch';
import { CapacityBar, LEVELS, ListState, SlotList, SlotPicker, allOpenCourses, money, useFlash, useList } from '../components/courseShared';
import { formatDay } from '../lib/datetime';

const COURSE_STATUS = { open: 'Active', closed: 'Hidden', draft: 'Draft' };
const INTAKE_STATUS = { upcoming: 'Upcoming', active: 'Active', closed: 'Closed', cancelled: 'Cancelled' };
const PAGE_SIZE = 20;
const orMissing = (value) => value ?? 'Not configured';

// The API deliberately returns generic messages, so the UI chooses text from stable error codes.
const ERRORS = {
  DUPLICATE_COURSE_CODE: 'This course code is already in use.',
  DUPLICATE_INTAKE_CODE: 'This intake code is already in use.',
  STALE_COURSE_VERSION: 'Another Manager changed this record. Reload the latest version before retrying.',
  STALE_INTAKE_VERSION: 'Another Manager changed this record. Reload the latest version before retrying.',
  CAPACITY_BELOW_OCCUPANCY: 'Capacity cannot be lower than the number of enrolled students.',
  ACTIVE_REGISTRATIONS_EXIST: 'An intake with active registrations cannot be cancelled.',
  FORBIDDEN: 'You do not have permission to change this record.',
  VALIDATION_ERROR: 'Check the highlighted fields. The course may also be hidden or unavailable.',
};
// The API names invalid fields without saying why, so each field explains its own rule.
const FIELD_HINTS = {
  code: 'Enter 1 to 80 characters. The code must be unique.',
  name: 'Enter 1 to 200 characters.',
  program: 'Enter 1 to 200 characters.',
  level: 'Select a CEFR level from A1 to C2.',
  duration_weeks: 'Enter a whole number of weeks from 1 to 520.',
  tuition: 'Enter a whole amount in VND, 0 or more.',
  curriculum: 'Enter 1 to 5000 characters.',
  course_id: 'Select an active course.',
  intake_code: 'Enter 1 to 80 characters. The code must be unique.',
  start_date: 'Enter a valid start date.',
  end_date: 'End date must be after start date.',
  schedule: 'Describe the schedule in 1 to 500 characters.',
  instructor_name: 'Use at most 200 characters.',
  capacity: 'Enter a whole number of at least 1, not lower than the students already enrolled.',
  schedule_slots: 'Select at least one schedule slot.',
};
const ERROR_FIELDS = { DUPLICATE_COURSE_CODE: 'code', DUPLICATE_INTAKE_CODE: 'intake_code', CAPACITY_BELOW_OCCUPANCY: 'capacity' };
const errorOf = (reason) => {
  const { code, details } = reason.response?.data || {};
  const fields = Object.keys(details?.fieldErrors || {});
  return { code, message: ERRORS[code] || 'Unable to save. Your input is kept; please retry.',
    fields: ERROR_FIELDS[code] ? [ERROR_FIELDS[code]] : fields };
};
const isStale = (error) => error?.code?.startsWith('STALE_');

function Dialog({ title, saving, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.querySelector('input:not([disabled]),select:not([disabled])')?.focus(); }, []);
  return (
    <div className="dialog-backdrop">
      <section ref={ref} className="card course-dialog" role="dialog" aria-modal="true" aria-labelledby="course-dialog-title"
        onKeyDown={(event) => { if (event.key === 'Escape' && !saving) onClose(); }}>
        <div className="page-heading"><h2 id="course-dialog-title">{title}</h2>
          <button type="button" className="button-secondary" disabled={saving} onClick={onClose}>Close</button></div>
        {children}
      </section>
    </div>
  );
}

function Field({ label, name, error, children, full }) {
  const invalid = error?.fields.includes(name);
  return <label className={`field${full ? ' full-width' : ''}`}><span>{label}</span>{children(invalid ? { 'aria-invalid': true } : {})}
    {invalid && <span className="field-error">{FIELD_HINTS[name] || 'Check this value.'}</span>}</label>;
}

function FormFooter({ error, saving, label, onReload, onClose }) {
  return <>
    {error && <p className="error" role="alert">{error.message}</p>}
    <div className="form-actions">
      <button type="submit" disabled={saving || isStale(error)}>{saving ? 'Saving…' : label}</button>
      {isStale(error) && <button type="button" onClick={onReload}>Reload latest version</button>}
      <button type="button" className="button-secondary" disabled={saving} onClick={onClose}>Cancel</button>
    </div>
  </>;
}

const courseForm = (course) => ({ code: course?.code ?? '', name: course?.name ?? '', program: course?.program ?? '',
  curriculum: course?.curriculum ?? '', level: course?.level ?? '', duration_weeks: course?.duration_weeks ?? '',
  tuition: course?.tuition ?? '', status: course?.status ?? 'open' });

function CourseDialog({ initial, onClose, onSaved }) {
  const [course, setCourse] = useState(initial);
  const [form, setForm] = useState(() => courseForm(initial));
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [hideCount, setHideCount] = useState(null);
  const bind = (name) => ({ value: form[name], onChange: (event) => setForm((current) => ({ ...current, [name]: event.target.value })) });

  const save = async (confirmHide = false) => {
    setSaving(true); setError(null);
    const { status, ...rest } = form;
    const body = { ...rest, duration_weeks: Number(form.duration_weeks), tuition: Number(form.tuition),
      ...(status === 'draft' ? {} : { status }) };
    try {
      if (course) await api.patch(`/courses/${course.id}`, { ...body, expected_version: course.version, ...(confirmHide ? { confirm_hide: true } : {}) });
      else await api.post('/courses', body);
      onSaved('Course saved.');
    } catch (reason) {
      setHideCount(null);
      const failure = errorOf(reason);
      if (failure.code === 'HIDE_CONFIRMATION_REQUIRED') setHideCount(reason.response.data.details?.affected_intakes ?? 0);
      else setError(failure);
    } finally { setSaving(false); }
  };
  const reload = async () => {
    try {
      const { data } = await api.get(`/courses/${course.id}`);
      setCourse(data); setForm(courseForm(data)); setError(null);
    } catch { setError({ message: 'Unable to load data. Please retry.', fields: [], code: 'STALE_COURSE_VERSION' }); }
  };

  return <Dialog title={course ? 'Edit course' : 'Add course'} saving={saving} onClose={onClose}>
    {hideCount !== null ? <div className="duplicate-warning" role="alert">
      <p>Hiding this course prevents new suggestions and intakes. Existing students are unaffected.</p>
      <p><span>Current intakes affected:</span> <strong>{hideCount}</strong></p>
      <div className="form-actions"><button type="button" className="button-danger" disabled={saving} onClick={() => save(true)}>Confirm hide</button>
        <button type="button" className="button-secondary" disabled={saving} onClick={() => setHideCount(null)}>Keep course active</button></div>
    </div> : <form onSubmit={(event) => { event.preventDefault(); save(); }}>
      <div className="lead-form-grid">
        <Field label="Course code" name="code" error={error}>{(aria) => <input required maxLength={80} {...aria} {...bind('code')} />}</Field>
        <Field label="Course name" name="name" error={error}>{(aria) => <input required maxLength={200} {...aria} {...bind('name')} />}</Field>
        <Field label="Program" name="program" error={error}>{(aria) => <input required maxLength={200} {...aria} {...bind('program')} />}</Field>
        <Field label="CEFR level" name="level" error={error}>{(aria) => <select required {...aria} {...bind('level')}>
          <option value="">Select a level</option>{LEVELS.map((level) => <option key={level}>{level}</option>)}</select>}</Field>
        <Field label="Duration (weeks)" name="duration_weeks" error={error}>{(aria) => <input type="number" required min="1" max="520" step="1" {...aria} {...bind('duration_weeks')} />}</Field>
        <Field label="Base tuition (VND)" name="tuition" error={error}>{(aria) => <input type="number" required min="0" max="999999999999" step="1" {...aria} {...bind('tuition')} />}</Field>
        <Field label="Visibility" name="status" error={error}>{(aria) => <select {...aria} {...bind('status')}>
          {form.status === 'draft' && <option value="draft">Draft</option>}<option value="open">Active</option><option value="closed">Hidden</option></select>}</Field>
        <Field label="Curriculum" name="curriculum" error={error} full>{(aria) => <textarea required rows={4} maxLength={5000} {...aria} {...bind('curriculum')} />}</Field>
      </div>
      <FormFooter error={error} saving={saving} label="Save course" onReload={reload} onClose={onClose} />
    </form>}
  </Dialog>;
}

const intakeForm = (intake) => ({ course_id: intake?.course_id ?? '', intake_code: intake?.intake_code ?? '',
  start_date: intake?.start_date ?? '', end_date: intake?.end_date ?? '', schedule: intake?.schedule ?? '',
  schedule_slots: intake?.schedule_slots ?? [], instructor_name: intake?.instructor_name ?? '',
  capacity: intake?.capacity ?? '', status: intake?.status ?? 'upcoming' });

function IntakeDialog({ initial, onClose, onSaved }) {
  const [intake, setIntake] = useState(initial);
  const [form, setForm] = useState(() => intakeForm(initial));
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const bind = (name) => ({ value: form[name], onChange: (event) => setForm((current) => ({ ...current, [name]: event.target.value })) });
  const fail = (message, fields) => setError({ message, fields });
  const loadCourses = () => { setError(null); allOpenCourses().then(setCourses).catch(() => fail('Unable to load data. Please retry.', ['course_id'])); };
  useEffect(() => { if (!initial) loadCourses(); }, []);

  const submit = async (event) => {
    event.preventDefault();
    const invalid = [...(form.end_date <= form.start_date ? ['end_date'] : []), ...(!form.schedule_slots.length ? ['schedule_slots'] : [])];
    if (invalid.length) return fail('Check the highlighted fields.', invalid);
    setSaving(true); setError(null);
    const instructor = form.instructor_name.trim();
    const shared = { start_date: form.start_date, end_date: form.end_date, schedule: form.schedule,
      schedule_slots: form.schedule_slots, capacity: Number(form.capacity) };
    try {
      if (intake) await api.patch(`/class-intakes/${intake.id}`, { ...shared, instructor_name: instructor || null, status: form.status, expected_version: intake.version });
      else await api.post('/class-intakes', { ...shared, course_id: form.course_id, intake_code: form.intake_code, ...(instructor ? { instructor_name: instructor } : {}) });
      onSaved('Intake saved.');
    } catch (reason) { setError(errorOf(reason)); } finally { setSaving(false); }
  };
  const reload = async () => {
    try {
      const { data } = await api.get('/class-intakes', { params: { courseId: intake.course_id, status: 'all' } });
      const latest = data.data.find((item) => item.id === intake.id);
      if (!latest) throw new Error('Intake not found');
      setIntake(latest); setForm(intakeForm(latest)); setError(null);
    } catch { setError({ message: 'Unable to load data. Please retry.', fields: [], code: 'STALE_INTAKE_VERSION' }); }
  };
  const slotError = error?.fields.includes('schedule_slots');

  return <Dialog title={intake ? 'Edit intake' : 'Add intake'} saving={saving} onClose={onClose}>
    <form onSubmit={submit}>
      <div className="lead-form-grid">
        {intake ? <p className="full-width" data-i18n-skip="true"><strong>{intake.course_name}</strong> · {intake.intake_code}</p> : <>
          <Field label="Courses" name="course_id" error={error}>{(aria) => <select required {...aria} {...bind('course_id')}>
            <option value="">Select a course</option>{courses.map((course) => <option key={course.id} value={course.id} data-i18n-skip="true">{course.name} ({course.code})</option>)}</select>}</Field>
          <Field label="Intake code" name="intake_code" error={error}>{(aria) => <input required maxLength={80} {...aria} {...bind('intake_code')} />}</Field></>}
        <Field label="Start date" name="start_date" error={error}>{(aria) => <input type="date" required {...aria} {...bind('start_date')} />}</Field>
        <Field label="End date" name="end_date" error={error}>{(aria) => <input type="date" required {...aria} {...bind('end_date')} />}</Field>
        <Field label="Schedule description" name="schedule" error={error}>{(aria) => <input required maxLength={500} {...aria} {...bind('schedule')} />}</Field>
        <Field label="Instructor (optional)" name="instructor_name" error={error}>{(aria) => <input maxLength={200} {...aria} {...bind('instructor_name')} />}</Field>
        <Field label="Capacity" name="capacity" error={error}>{(aria) => <input type="number" required min="1" max="100000" step="1" {...aria} {...bind('capacity')} />}</Field>
        {intake && <Field label="Intake status" name="status" error={error}>{(aria) => <select {...aria} {...bind('status')}>
          {Object.entries(INTAKE_STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>}</Field>}
        <SlotPicker legend="Schedule slots" value={form.schedule_slots} invalid={slotError}
          onChange={(schedule_slots) => setForm((current) => ({ ...current, schedule_slots }))} />
        {slotError && <span className="field-error full-width">{FIELD_HINTS.schedule_slots}</span>}
      </div>
      {!intake && error?.fields.includes('course_id') && !courses.length && <button type="button" className="button-secondary" onClick={loadCourses}>Retry</button>}
      <FormFooter error={error} saving={saving} label="Save intake" onReload={reload} onClose={onClose} />
    </form>
  </Dialog>;
}

const NO_COURSE_FILTERS = { q: '', status: '' };

function Catalog({ isManager }) {
  const [filters, setFilters] = useState(NO_COURSE_FILTERS);
  const [applied, setApplied] = useState(filters);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(undefined);
  const [success, setSuccess] = useFlash();
  const filtered = Boolean(applied.q || applied.status);
  const list = useList('/courses', { page, limit: PAGE_SIZE, ...(applied.q ? { q: applied.q } : {}), ...(applied.status ? { status: applied.status } : {}) });
  const pages = Math.max(1, Math.ceil(list.total / PAGE_SIZE));
  useEffect(() => { if (!list.loading && !list.failed && page > pages) setPage(pages); }, [list.loading, list.failed, page, pages]);
  return <section className="card">
    <div className="page-heading"><h2>Course catalog</h2>{isManager && <button type="button" onClick={() => { setSuccess(''); setEditing(null); }}>Add course</button>}</div>
    <form className="lead-filters" onSubmit={(event) => { event.preventDefault(); setPage(1); setApplied({ ...filters, q: filters.q.trim() }); }}>
      <label className="field"><span>Search</span><input maxLength={200} value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} /></label>
      {isManager && <label className="field"><span>Status</span><select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
        <option value="">All statuses</option>{Object.entries(COURSE_STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>}
      <div className="filter-actions"><button type="submit">Filter</button>
        {(filtered || filters.q || filters.status) && <button type="button" className="button-secondary"
          onClick={() => { setFilters(NO_COURSE_FILTERS); setApplied(NO_COURSE_FILTERS); setPage(1); }}>Clear filters</button>}</div>
    </form>
    {success && <p className="assignment-success" role="status">{success}</p>}
    <ListState list={list} loadingLabel="Loading courses…" emptyLabel={filtered ? 'No courses match these filters. Clear the filters to see every course.' : 'No courses found.'}><table>
      <thead><tr><th>Course code</th><th>Name</th><th>Program</th><th>CEFR level</th><th>Duration (weeks)</th><th>Base tuition (VND)</th><th>Status</th>{isManager && <th />}</tr></thead>
      <tbody>{list.data.map((course) => <tr key={course.id}>
        <td data-i18n-skip="true">{course.code}</td><td data-i18n-skip="true">{course.name}</td><td>{orMissing(course.program)}</td><td>{orMissing(course.level)}</td>
        <td>{orMissing(course.duration_weeks)}</td><td>{orMissing(money(course.tuition))}</td><td>{COURSE_STATUS[course.status]}</td>
        {isManager && <td><button type="button" onClick={() => { setSuccess(''); setEditing(course); }}>Edit</button></td>}
      </tr>)}</tbody></table></ListState>
    <div className="pagination"><span data-i18n-skip="true">{page} / {pages}</span>
      <button type="button" disabled={page <= 1 || list.loading} onClick={() => setPage(page - 1)}>Previous</button>
      <button type="button" disabled={page >= pages || list.loading} onClick={() => setPage(page + 1)}>Next</button></div>
    {editing !== undefined && <CourseDialog initial={editing} onClose={() => setEditing(undefined)}
      onSaved={(message) => { setEditing(undefined); setSuccess(message); list.reload(); }} />}
  </section>;
}

const matchesKeyword = (intake, keyword) => !keyword
  || [intake.course_name, intake.course_code, intake.intake_code, intake.instructor_name]
    .some((value) => value?.toLowerCase().includes(keyword));

function Intakes({ isManager }) {
  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');
  const [editing, setEditing] = useState(undefined);
  const [success, setSuccess] = useFlash();
  const loaded = useList('/class-intakes', status ? { status } : {});
  // The intake list is not paged by the API, so the keyword filters the loaded rows.
  const needle = keyword.trim().toLowerCase();
  const list = { ...loaded, data: loaded.data.filter((intake) => matchesKeyword(intake, needle)) };
  return <section className="card">
    <div className="page-heading"><h2>Intakes and capacity</h2>{isManager && <button type="button" onClick={() => { setSuccess(''); setEditing(null); }}>Add intake</button>}</div>
    <div className="lead-filters">
      <label className="field"><span>Course or intake code</span><input maxLength={200} value={keyword} onChange={(event) => setKeyword(event.target.value)} /></label>
      {isManager && <label className="field"><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}>
        <option value="">Upcoming and active</option><option value="all">All statuses</option>
        {Object.entries(INTAKE_STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>}
      {(keyword || status) && <div className="filter-actions"><button type="button" className="button-secondary" onClick={() => { setKeyword(''); setStatus(''); }}>Clear filters</button></div>}
    </div>
    {success && <p className="assignment-success" role="status">{success}</p>}
    <ListState list={list} loadingLabel="Loading intakes…" emptyLabel={loaded.data.length ? 'No intakes match this keyword.' : 'No intakes found.'}><table>
      <thead><tr><th>Course</th><th>Intake code</th><th>Start date</th><th>End date</th><th>Schedule</th><th>Schedule slots</th><th>Occupancy</th><th>Capacity</th><th>Remaining seats</th><th>Status</th>{isManager && <th />}</tr></thead>
      <tbody>{list.data.map((intake) => <tr key={intake.id}>
        <td data-i18n-skip="true">{intake.course_name}</td><td data-i18n-skip="true">{intake.intake_code}</td><td>{formatDay(intake.start_date)}</td><td>{formatDay(intake.end_date)}</td>
        <td data-i18n-skip="true">{intake.schedule}</td>
        <td><SlotList slots={intake.schedule_slots} /></td>
        <td><CapacityBar occupancy={intake.occupancy} capacity={intake.capacity} /></td><td>{intake.capacity}</td><td>{intake.remaining_seats}</td><td>{INTAKE_STATUS[intake.status]}</td>
        {isManager && <td><button type="button" onClick={() => { setSuccess(''); setEditing(intake); }}>Edit</button></td>}
      </tr>)}</tbody></table></ListState>
    {editing !== undefined && <IntakeDialog initial={editing} onClose={() => setEditing(undefined)}
      onSaved={(message) => { setEditing(undefined); setSuccess(message); list.reload(); }} />}
  </section>;
}

export default function Courses() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab = user.role !== 'admin' && ['search', 'intakes'].includes(requested) ? requested : 'catalog';
  const setTab = (value) => setParams(value === 'catalog' ? {} : { tab: value });
  const isManager = user.role === 'manager';
  return <>
    {user.role !== 'admin' && <div className="course-tabs">
      <button type="button" aria-pressed={tab === 'catalog'} className={tab === 'catalog' ? '' : 'button-secondary'} onClick={() => setTab('catalog')}>Course catalog</button>
      <button type="button" aria-pressed={tab === 'intakes'} className={tab === 'intakes' ? '' : 'button-secondary'} onClick={() => setTab('intakes')}>Intakes and capacity</button>
      <button type="button" aria-pressed={tab === 'search'} className={tab === 'search' ? '' : 'button-secondary'} onClick={() => setTab('search')}>Search courses and seats</button>
    </div>}
    {tab === 'search' ? <CourseSearch /> : tab === 'catalog' ? <Catalog isManager={isManager} /> : <Intakes isManager={isManager} />}
  </>;
}
