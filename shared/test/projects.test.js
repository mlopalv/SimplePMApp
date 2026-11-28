import { describe, expect, it } from 'vitest';
import { budgetUsedPercent, parseMoney, validateProject } from '../src/projects.js';

const valid = { name: 'CRM Migration', scopeDescription: 'Move to the new CRM', budgetBaseline: '250000', budgetExecuted: '96512.75' };

describe('parseMoney (F1-4)', () => {
  it('accepts plain numbers, decimals, thousands separators and a $ sign', () => {
    expect(parseMoney('96512.75')).toEqual({ cents: 9651275 });
    expect(parseMoney('96,512.75')).toEqual({ cents: 9651275 });
    expect(parseMoney('$96,512.75')).toEqual({ cents: 9651275 });
    expect(parseMoney(250000)).toEqual({ cents: 25000000 });
    expect(parseMoney('0.5')).toEqual({ cents: 50 });
    expect(parseMoney('0')).toEqual({ cents: 0 });
  });

  it('is exact: no floating point rounding (F1-5)', () => {
    expect(parseMoney('0.29')).toEqual({ cents: 29 }); // 0.29 * 100 = 28.999999999999996 in floating point
    expect(parseMoney('999999999999.99')).toEqual({ cents: 99999999999999 });
  });

  it('reports empty input separately', () => {
    expect(parseMoney('')).toEqual({ empty: true });
    expect(parseMoney('  ')).toEqual({ empty: true });
    expect(parseMoney(null)).toEqual({ empty: true });
  });

  it('rejects negative, non-numeric, too precise and too large amounts', () => {
    expect(parseMoney('-1').error).toBe('Cannot be negative');
    expect(parseMoney('abc').error).toMatch(/Enter an amount/);
    expect(parseMoney('1.234').error).toBe('Use at most 2 decimals');
    expect(parseMoney('1e5').error).toMatch(/Enter an amount/);
    expect(parseMoney('1000000000000').error).toMatch(/at most \$999,999,999,999\.99/);
  });
});

describe('validateProject (F1-2, F1-3, F1-4)', () => {
  it('accepts a valid project and converts money to cents', () => {
    const { value, errors } = validateProject(valid);
    expect(errors).toEqual({});
    expect(value).toEqual({ name: 'CRM Migration', scopeDescription: 'Move to the new CRM', budgetBaselineCents: 25000000, budgetExecutedCents: 9651275 });
  });

  it('requires name, scope description and budget baseline (F1-2)', () => {
    const { errors } = validateProject({});
    expect(errors).toEqual({ name: 'Required', scopeDescription: 'Required', budgetBaseline: 'Required' });
  });

  it('treats a name of only spaces as missing and trims names (F1-3)', () => {
    expect(validateProject({ ...valid, name: '   ' }).errors.name).toBe('Required');
    expect(validateProject({ ...valid, name: '  Office move  ' }).value.name).toBe('Office move');
  });

  it('limits names to 100 characters (F1-3)', () => {
    expect(validateProject({ ...valid, name: 'x'.repeat(100) }).errors).toEqual({});
    expect(validateProject({ ...valid, name: 'x'.repeat(101) }).errors.name).toBe('At most 100 characters');
  });

  it('limits the scope to 10,000 characters', () => {
    expect(validateProject({ ...valid, scopeDescription: 'x'.repeat(10001) }).errors.scopeDescription).toBe('At most 10,000 characters');
  });

  it('makes budget executed optional (empty = $0.00) and allows it above the baseline (F1-4)', () => {
    expect(validateProject({ ...valid, budgetExecuted: '' }).value.budgetExecutedCents).toBe(0);
    expect(validateProject({ ...valid, budgetExecuted: undefined }).value.budgetExecutedCents).toBe(0);
    expect(validateProject({ ...valid, budgetExecuted: '300000' }).errors).toEqual({});
  });

  it('reports invalid budget amounts per field (F1-4)', () => {
    const { errors } = validateProject({ ...valid, budgetBaseline: '-5', budgetExecuted: '1.999' });
    expect(errors).toEqual({ budgetBaseline: 'Cannot be negative', budgetExecuted: 'Use at most 2 decimals' });
  });
});

describe('budgetUsedPercent (F1-7)', () => {
  it('rounds to a whole percent', () => {
    expect(budgetUsedPercent(25000000, 9651275)).toBe(39);
    expect(budgetUsedPercent(100, 100)).toBe(100);
    expect(budgetUsedPercent(100, 150)).toBe(150);
  });

  it('returns null when the baseline is 0', () => {
    expect(budgetUsedPercent(0, 0)).toBeNull();
    expect(budgetUsedPercent(0, 500)).toBeNull();
  });
});
