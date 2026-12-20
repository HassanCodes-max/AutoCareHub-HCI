// Small formatting and date helpers used across the application.
// Dates are stored as "YYYY-MM-DD" strings so they are easy to read in LocalStorage.

/** Creates a short unique id such as "veh_k3j9x2". */
export function createId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Converts a Date object to a local "YYYY-MM-DD" string (no timezone shift). */
export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parses "YYYY-MM-DD" as a local date (avoids the UTC shift of new Date(string)). */
export function parseDate(value) {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO() {
  return toISODate(new Date());
}

/** Returns today's date moved by a number of days, e.g. daysFromToday(-3). */
export function daysFromToday(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toISODate(date);
}

/** Whole days from today until the given date (negative = in the past). */
export function daysUntil(value) {
  const target = parseDate(value);
  const today = parseDate(todayISO());
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

/** Human friendly relative wording: "today", "in 5 days", "3 days ago". */
export function relativeDays(value) {
  const diff = daysUntil(value);
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  if (diff === -1) return 'yesterday';
  return diff > 0 ? `in ${diff} days` : `${Math.abs(diff)} days ago`;
}

export function formatDate(value) {
  if (!value) return '—';
  return parseDate(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoString) {
  return new Date(isoString).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Pakistani Rupee formatting, e.g. "Rs 12,500". */
export function formatCurrency(amount) {
  return `Rs ${Math.round(Number(amount) || 0).toLocaleString('en-PK')}`;
}

export function formatNumber(value) {
  return (Number(value) || 0).toLocaleString('en-PK');
}

/** "2026-03" style key used to group expenses by month. */
export function monthKey(value) {
  return value.slice(0, 7);
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'short' });
}

/** The last `count` month keys ending with the current month (oldest first). */
export function lastMonthKeys(count) {
  const keys = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(toISODate(d).slice(0, 7));
  }
  return keys;
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function vehicleName(vehicle) {
  if (!vehicle) return 'Unknown vehicle';
  return `${vehicle.make} ${vehicle.model}`;
}
