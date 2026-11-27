import { describe, expect, it } from 'vitest';
import { formatDate, formatUsd, fromCents, isIsoDate, toCents, todayIso } from '../src/format.js';

describe('formatDate (F0-7)', () => {
  it('formats an ISO date as dd-Mmm, yyyy', () => {
    expect(formatDate('2026-11-22')).toBe('22-Nov, 2026');
    expect(formatDate('2026-12-05')).toBe('05-Dec, 2026');
    expect(formatDate('2027-01-01')).toBe('01-Jan, 2027');
  });

  it('accepts a date-time and uses only the date part', () => {
    expect(formatDate('2026-11-20T17:00:00')).toBe('20-Nov, 2026');
  });

  it('returns an empty string for empty or invalid input', () => {
    for (const bad of ['', null, undefined, 'abc', '2026-13-01', '2026-02-30', '22-11-2026', 20261122]) {
      expect(formatDate(bad)).toBe('');
    }
  });
});

describe('todayIso', () => {
  it('uses the local calendar date, not UTC', () => {
    expect(todayIso(new Date(2026, 10, 27, 23, 30))).toBe('2026-11-27'); // 11:30 pm local
    expect(todayIso(new Date(2027, 0, 5, 0, 5))).toBe('2027-01-05');
  });
});

describe('isIsoDate', () => {
  it('accepts real calendar dates, including leap days', () => {
    expect(isIsoDate('2028-02-29')).toBe(true);
    expect(isIsoDate('2027-02-29')).toBe(false);
  });
});

describe('formatUsd (F0-7)', () => {
  it('formats USD with 2 decimals and thousands separators', () => {
    expect(formatUsd(96512.75)).toBe('$96,512.75');
    expect(formatUsd(250000)).toBe('$250,000.00');
    expect(formatUsd(0)).toBe('$0.00');
    expect(formatUsd('1234.5')).toBe('$1,234.50');
  });

  it('returns an empty string for missing or non-numeric input', () => {
    expect(formatUsd(null)).toBe('');
    expect(formatUsd(undefined)).toBe('');
    expect(formatUsd('')).toBe('');
    expect(formatUsd('abc')).toBe('');
  });
});

describe('cents conversion', () => {
  it('round-trips amounts without floating point drift', () => {
    expect(toCents(96512.75)).toBe(9651275);
    expect(toCents(0.1 + 0.2)).toBe(30);
    expect(fromCents(9651275)).toBe(96512.75);
  });
});
