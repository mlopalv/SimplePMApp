// Project rules shared by the server (authoritative) and the client (instant feedback in the form).

export const NAME_MAX = 100;
export const SCOPE_MAX = 10_000;
export const MONEY_MAX_CENTS = 99_999_999_999_999; // $999,999,999,999.99

const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;

/**
 * Parses a USD amount typed by a person or sent by the API.
 * Accepts numbers or strings like "96512.75", "96,512.75", "$96,512.75". Returns { cents } or { error }.
 * Empty input returns { empty: true } so callers decide whether the field is required.
 */
export function parseMoney(input) {
  if (input === null || input === undefined) return { empty: true };
  const text = String(input).trim().replace(/^\$/, '').replace(/,/g, '');
  if (text === '') return { empty: true };
  if (text.startsWith('-')) return { error: 'Cannot be negative' };
  if (!MONEY_PATTERN.test(text)) {
    return /^\d+\.\d{3,}$/.test(text) ? { error: 'Use at most 2 decimals' } : { error: 'Enter an amount in USD, e.g. 96512.75' };
  }
  const [whole, fraction = ''] = text.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents > MONEY_MAX_CENTS) return { error: 'Must be at most $999,999,999,999.99' };
  return { cents };
}

/**
 * Validates project input. Returns { value, errors } where errors maps field -> message (empty object when valid).
 * value: { name, scopeDescription, budgetBaselineCents, budgetExecutedCents }
 */
export function validateProject(input = {}) {
  const errors = {};
  const value = {};

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name) errors.name = 'Required';
  else if (name.length > NAME_MAX) errors.name = `At most ${NAME_MAX} characters`;
  value.name = name;

  const scope = typeof input.scopeDescription === 'string' ? input.scopeDescription.trim() : '';
  if (!scope) errors.scopeDescription = 'Required';
  else if (scope.length > SCOPE_MAX) errors.scopeDescription = `At most ${SCOPE_MAX.toLocaleString('en-US')} characters`;
  value.scopeDescription = scope;

  const baseline = parseMoney(input.budgetBaseline);
  if (baseline.empty) errors.budgetBaseline = 'Required';
  else if (baseline.error) errors.budgetBaseline = baseline.error;
  value.budgetBaselineCents = baseline.cents ?? null;

  const executed = parseMoney(input.budgetExecuted);
  if (executed.error) errors.budgetExecuted = executed.error;
  value.budgetExecutedCents = executed.empty ? 0 : executed.cents ?? null; // optional: empty means $0.00

  return { value, errors };
}

/** Budget used, rounded to a whole percent. null when the baseline is 0 (no meaningful percentage). */
export function budgetUsedPercent(baselineCents, executedCents) {
  if (!baselineCents) return null;
  return Math.round((executedCents / baselineCents) * 100);
}
