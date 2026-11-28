import { vi } from 'vitest';

export const healthy = { status: 'ok', version: '0.1.0', database: { ok: true, schemaVersion: 1 } };

export const json = (status, body) =>
  Promise.resolve(new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

/**
 * Replaces fetch with a fake API. `routes` maps "METHOD /api/path" to a handler (request info) => [status, body].
 * Unmatched requests return 404. /api/health is healthy unless overridden. Returns the vi.fn so tests can inspect calls.
 */
export function mockApi(routes = {}) {
  const all = { 'GET /api/health': () => [200, healthy], ...routes };
  const fetchMock = vi.fn((url, init = {}) => {
    const method = (init.method || 'GET').toUpperCase();
    const key = `${method} ${url}`;
    const handler = all[key];
    if (!handler) return json(404, { error: { code: 'NOT_FOUND', message: `No mock for ${key}` } });
    const result = handler({ url, method, body: init.body ? JSON.parse(init.body) : undefined });
    if (result instanceof Error) return Promise.reject(result);
    const [status, body] = result;
    return json(status, body);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

export const project = (overrides = {}) => ({
  id: 1,
  name: 'CRM Migration',
  scopeDescription: 'Move customer data and sales processes to the new cloud CRM.',
  budgetBaseline: 250000,
  budgetExecuted: 96512.75,
  budgetRemaining: 153487.25,
  budgetUsedPercent: 39,
  plannedStartDate: null,
  plannedEndDate: null,
  actualEndDate: null,
  createdAt: '2026-11-27T10:00:00',
  updatedAt: '2026-11-27T10:00:00',
  ...overrides,
});
