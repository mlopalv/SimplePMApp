import { Router } from 'express';
import { getSchemaVersion } from '../db/migrate.js';

export function healthRouter({ db, version }) {
  const router = Router();
  router.get('/', (req, res) => {
    let database;
    try {
      db.prepare('SELECT 1').get();
      database = { ok: true, schemaVersion: getSchemaVersion(db) };
    } catch (err) {
      database = { ok: false, error: err.message };
    }
    res.status(database.ok ? 200 : 503).json({ status: database.ok ? 'ok' : 'error', version, database });
  });
  return router;
}
