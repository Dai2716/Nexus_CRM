// Single display format for the whole UI: dd/mm/yyyy [HH:mm], always in Asia/Ho_Chi_Minh (F06 FR-003).
const TIME_ZONE = 'Asia/Ho_Chi_Minh';
const PARTS = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function parts(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return Object.fromEntries(PARTS.formatToParts(date).map(({ type, value: part }) => [type, part]));
}

export function formatDateTime(value, empty = '—') {
  const p = value ? parts(value) : null;
  return p ? `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}` : empty;
}

export function formatDate(value, empty = '—') {
  const p = value ? parts(value) : null;
  return p ? `${p.day}/${p.month}/${p.year}` : empty;
}

// Calendar-only values (YYYY-MM-DD) carry no time zone: reformat the text without converting it.
export function formatDay(value, empty = '—') {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ''));
  return match ? `${match[3]}/${match[2]}/${match[1]}` : empty;
}
