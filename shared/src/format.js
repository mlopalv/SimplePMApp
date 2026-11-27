// Formatting helpers shared by the server (reports) and the client (UI).
// Dates are stored as ISO strings "YYYY-MM-DD" and shown as "dd-Mmm, yyyy" (e.g. "22-Nov, 2026").

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/;

/** True when `value` starts with a real calendar date in YYYY-MM-DD form. */
export function isIsoDate(value) {
  if (typeof value !== 'string') return false;
  const m = ISO_DATE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

/** "2026-11-22" (or "2026-11-22T10:15:00") -> "22-Nov, 2026". Empty or invalid input -> "". */
export function formatDate(iso) {
  if (!isIsoDate(iso)) return '';
  const [, y, m, d] = ISO_DATE.exec(iso);
  return `${d}-${MONTHS[Number(m) - 1]}, ${y}`;
}

/** Local calendar date as "YYYY-MM-DD" (not UTC, so it doesn't jump a day in the evening). */
export function todayIso(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 96512.75 -> "$96,512.75". Non-numeric input -> "". */
export function formatUsd(amount) {
  if (amount === null || amount === undefined || amount === '') return '';
  const n = Number(amount);
  return Number.isFinite(n) ? usd.format(n) : '';
}

/** Money is stored in integer cents to avoid rounding errors. 96512.75 -> 9651275. */
export function toCents(amount) {
  return Math.round(Number(amount) * 100);
}

/** 9651275 -> 96512.75 */
export function fromCents(cents) {
  return Number(cents) / 100;
}
