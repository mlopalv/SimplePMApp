import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import { HttpError } from './errors.js';
import { healthRouter } from './routes/health.js';
import { projectsRouter } from './routes/projects.js';

/**
 * Builds the Express app. Kept separate from index.js so tests can create it with an in-memory database.
 * @param {{ db: import('better-sqlite3').Database, version: string, clientDist?: string }} deps
 */
export function createApp({ db, version, clientDist }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // ---- API ----
  app.use('/api/health', healthRouter({ db, version }));
  app.use('/api/projects', projectsRouter({ db }));
  app.use('/api', (req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: `No API route for ${req.method} ${req.originalUrl}` } });
  });

  // ---- Browser app (built React client), with fallback to index.html for client-side routes ----
  if (clientDist && existsSync(path.join(clientDist, 'index.html'))) {
    app.use(express.static(clientDist));
    app.get('/{*path}', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
  }

  // ---- Errors: always JSON, no stack traces to the browser ----
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: { code: err.code, message: err.message, ...(err.fields && { fields: err.fields }) } });
    }
    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: { code: status >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST', message: status >= 500 ? 'Unexpected server error' : err.message } });
  });

  return app;
}
