/** Errors that map to a specific HTTP status and JSON body: { error: { code, message, fields? } }. */
export class HttpError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export const validationError = (fields) => new HttpError(400, 'VALIDATION', 'Some fields are not valid', fields);
export const notFound = (what) => new HttpError(404, 'NOT_FOUND', `${what} not found`);
export const conflict = (fields, message) => new HttpError(409, 'CONFLICT', message, fields);

/** Route ids must be positive integers; anything else is treated as "not found". */
export function parseId(raw, what) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0 || String(id) !== String(raw)) throw notFound(what);
  return id;
}
