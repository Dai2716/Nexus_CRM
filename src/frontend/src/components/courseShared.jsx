import { useEffect, useState } from 'react';
import api from '../api/client';

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const SLOTS = [['weekday_morning', 'Weekday morning'], ['weekday_afternoon', 'Weekday afternoon'], ['weekday_evening', 'Weekday evening'],
  ['weekend_morning', 'Weekend morning'], ['weekend_afternoon', 'Weekend afternoon'], ['weekend_evening', 'Weekend evening']];
export const SLOT_LABELS = Object.fromEntries(SLOTS);
export const money = (value) => value == null ? null : new Intl.NumberFormat('vi-VN').format(value);

// Loads a list, ignoring responses that arrive after a newer request.
export function useList(path, params) {
  const [state, setState] = useState({ data: [], total: 0, loading: true, failed: false });
  const [version, setVersion] = useState(0);
  const key = JSON.stringify(params);
  useEffect(() => {
    let current = true;
    setState((previous) => ({ ...previous, loading: true, failed: false }));
    api.get(path, { params: JSON.parse(key) })
      .then(({ data }) => { if (current) setState({ data: data.data, total: data.total ?? data.data.length, loading: false, failed: false }); })
      .catch(() => { if (current) setState({ data: [], total: 0, loading: false, failed: true }); });
    return () => { current = false; };
  }, [path, key, version]);
  return { ...state, reload: () => setVersion((value) => value + 1) };
}

export async function allOpenCourses() {
  const courses = [];
  for (let page = 1; ; page += 1) {
    const { data } = await api.get('/courses', { params: { status: 'open', limit: 100, page } });
    courses.push(...data.data);
    if (!data.data.length || courses.length >= data.total) return courses;
  }
}

export function ListState({ list, loadingLabel, emptyLabel, children }) {
  if (list.failed) return <div role="alert"><p className="error">Unable to load data. Please retry.</p><button type="button" onClick={list.reload}>Retry</button></div>;
  if (list.loading && !list.data.length) return <p>{loadingLabel}</p>;
  return list.data.length ? <div className="table-scroll">{children}</div> : <p>{emptyLabel}</p>;
}

export function SlotPicker({ legend, value, onChange, invalid }) {
  const toggle = (slot) => onChange(value.includes(slot) ? value.filter((item) => item !== slot) : [...value, slot]);
  return <fieldset className="slot-options full-width" aria-invalid={invalid || undefined}><legend>{legend}</legend>
    {SLOTS.map(([slot, label]) => <label key={slot}><input type="checkbox" checked={value.includes(slot)} onChange={() => toggle(slot)} /><span>{label}</span></label>)}
  </fieldset>;
}

export const SlotList = ({ slots }) => slots?.length ? slots.map((slot) => <div key={slot}>{SLOT_LABELS[slot]}</div>) : 'Not configured';

// A success message that clears itself, so an old "saved" notice is not mistaken for the latest action.
export function useFlash(timeout = 5000) {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), timeout);
    return () => clearTimeout(timer);
  }, [message, timeout]);
  return [message, setMessage];
}

// Occupancy against capacity; the numbers stay readable without the bar.
export function CapacityBar({ occupancy, capacity }) {
  const percent = capacity > 0 ? Math.min(100, Math.round((occupancy / capacity) * 100)) : 0;
  const tone = occupancy >= capacity ? 'full' : capacity - occupancy <= 3 ? 'limited' : 'available';
  return <div className="capacity" data-i18n-skip="true">
    <span>{occupancy}/{capacity}</span>
    <div className="capacity-bar" role="img" aria-label={`${percent}%`}><div className={`capacity-fill capacity-${tone}`} style={{ width: `${percent}%` }} /></div>
  </div>;
}
