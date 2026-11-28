import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrate.js';
import { loadConfig } from '../src/config.js';

let db;
let app;
beforeEach(() => {
  db = openDatabase(':memory:');
  runMigrations(db, loadConfig({}).migrationsDir);
  app = createApp({ db, version: '9.9.9' });
});
afterEach(() => { if (db.open) db.close(); });

describe('GET /api/health (F0-3)', () => {
  it('reports ok, the app version and the schema version', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body).toEqual({ status: 'ok', version: '9.9.9', database: { ok: true, schemaVersion: expect.any(Number) } });
  });

  it('reports 503 when the database is unavailable', async () => {
    db.close();
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('error');
    expect(res.body.database.ok).toBe(false);
  });
});

describe('unknown API routes (F0-4)', () => {
  it('return 404 with a JSON error, not HTML', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('also for other methods', async () => {
    const res = await request(app).post('/api/no-such-resource').send({});
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('error handling', () => {
  it('returns 400 JSON for malformed JSON bodies', async () => {
    const res = await request(app).post('/api/health').set('Content-Type', 'application/json').send('{"broken":');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('does not reveal the server technology', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
