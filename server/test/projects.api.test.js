import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDatabase } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrate.js';

let db;
let api;
const valid = { name: 'CRM Migration', scopeDescription: 'Move customer data\nto the new CRM', budgetBaseline: '250000', budgetExecuted: '96512.75' };
const create = (body = valid) => api.post('/api/projects').send(body);

beforeEach(() => {
  db = openDatabase(':memory:');
  runMigrations(db, loadConfig({}, []).migrationsDir);
  api = request(createApp({ db, version: 'test' }));
});
afterEach(() => db.close());

describe('POST /api/projects (F1-1)', () => {
  it('creates a project and returns it with calculated fields', async () => {
    const res = await create();
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      name: 'CRM Migration',
      scopeDescription: 'Move customer data\nto the new CRM',
      budgetBaseline: 250000,
      budgetExecuted: 96512.75,
      budgetRemaining: 153487.25,
      budgetUsedPercent: 39,
    });
    expect(res.body.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);
  });

  it('trims the name and treats an empty budget executed as $0.00', async () => {
    const res = await create({ ...valid, name: '  Office move  ', budgetExecuted: '' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Office move');
    expect(res.body.budgetExecuted).toBe(0);
  });
});

describe('validation (F1-2, F1-4, F1-11)', () => {
  it('returns 400 with a message per missing required field and saves nothing', async () => {
    const res = await create({});
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({ code: 'VALIDATION', fields: { name: 'Required', scopeDescription: 'Required', budgetBaseline: 'Required' } });
    expect((await api.get('/api/projects')).body).toEqual([]);
  });

  it('rejects invalid budget amounts', async () => {
    const res = await create({ ...valid, budgetBaseline: '-1', budgetExecuted: '10.555' });
    expect(res.status).toBe(400);
    expect(res.body.error.fields).toEqual({ budgetBaseline: 'Cannot be negative', budgetExecuted: 'Use at most 2 decimals' });
  });

  it('rejects names over 100 characters (F1-3)', async () => {
    const res = await create({ ...valid, name: 'x'.repeat(101) });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.name).toBe('At most 100 characters');
  });

  it('accepts budget executed above the baseline (F1-4)', async () => {
    const res = await create({ ...valid, budgetBaseline: '1000', budgetExecuted: '1500.50' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ budgetUsedPercent: 150, budgetRemaining: -500.5 });
  });

  it('returns null used % when the baseline is 0 (F1-7)', async () => {
    const res = await create({ ...valid, budgetBaseline: '0', budgetExecuted: '0' });
    expect(res.body.budgetUsedPercent).toBeNull();
  });
});

describe('unique names (F1-3, F1-11)', () => {
  it('returns 409 for a duplicate name, ignoring upper/lower case', async () => {
    await create();
    const res = await create({ ...valid, name: 'crm MIGRATION' });
    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({ code: 'CONFLICT', fields: { name: 'A project with this name already exists' } });
  });

  it('returns 409 when renaming to an existing name, but allows keeping your own name', async () => {
    await create();
    const other = (await create({ ...valid, name: 'Office move' })).body;
    expect((await api.put(`/api/projects/${other.id}`).send({ ...valid, name: 'CRM Migration' })).status).toBe(409);
    expect((await api.put(`/api/projects/${other.id}`).send({ ...valid, name: 'Office Move' })).status).toBe(200);
  });
});

describe('money is exact (F1-5)', () => {
  it('stores cents and returns exactly the amount entered', async () => {
    const { id } = (await create({ ...valid, budgetBaseline: '0.29', budgetExecuted: '96512.75' })).body;
    expect(db.prepare('SELECT budget_baseline_cents, budget_executed_cents FROM projects WHERE id = ?').get(id))
      .toEqual({ budget_baseline_cents: 29, budget_executed_cents: 9651275 });
    const res = await api.get(`/api/projects/${id}`);
    expect(res.body.budgetBaseline).toBe(0.29);
    expect(res.body.budgetExecuted).toBe(96512.75);
  });
});

describe('GET /api/projects (F1-6)', () => {
  it('lists projects sorted by name A→Z, ignoring case', async () => {
    for (const name of ['beta', 'Alpha', 'charlie']) await create({ ...valid, name });
    const res = await api.get('/api/projects');
    expect(res.status).toBe(200);
    expect(res.body.map((p) => p.name)).toEqual(['Alpha', 'beta', 'charlie']);
  });
});

describe('GET /api/projects/:id (F1-8, F1-11, F1-12)', () => {
  it('returns one project with null calculated dates while there are no activities', async () => {
    const { id } = (await create()).body;
    const res = await api.get(`/api/projects/${id}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id, plannedStartDate: null, plannedEndDate: null, actualEndDate: null });
  });

  it('returns 404 JSON for unknown or malformed ids', async () => {
    for (const bad of ['999', 'abc', '1.5', '0', '-1']) {
      const res = await api.get(`/api/projects/${bad}`);
      expect(res.status, bad).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    }
  });
});

describe('PUT /api/projects/:id (F1-9)', () => {
  it('updates all fields and the updated date', async () => {
    const created = (await create()).body;
    const res = await api.put(`/api/projects/${created.id}`).send({ name: 'CRM Migration v2', scopeDescription: 'New scope', budgetBaseline: '300000.10', budgetExecuted: '' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: created.id, name: 'CRM Migration v2', scopeDescription: 'New scope', budgetBaseline: 300000.1, budgetExecuted: 0 });
  });

  it('applies the same validation as create and changes nothing on error', async () => {
    const { id } = (await create()).body;
    const res = await api.put(`/api/projects/${id}`).send({ ...valid, name: '' });
    expect(res.status).toBe(400);
    expect((await api.get(`/api/projects/${id}`)).body.name).toBe('CRM Migration');
  });

  it('returns 404 for an unknown project', async () => {
    expect((await api.put('/api/projects/999').send(valid)).status).toBe(404);
  });
});

describe('DELETE /api/projects/:id (F1-10)', () => {
  it('deletes the project', async () => {
    const { id } = (await create()).body;
    expect((await api.delete(`/api/projects/${id}`)).status).toBe(204);
    expect((await api.get(`/api/projects/${id}`)).status).toBe(404);
    expect((await api.get('/api/projects')).body).toEqual([]);
  });

  it('returns 404 for an unknown project', async () => {
    expect((await api.delete('/api/projects/999')).status).toBe(404);
  });
});
