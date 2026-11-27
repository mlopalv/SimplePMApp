import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/*
 * Migrations are plain .sql files named "<number>_<description>.sql", e.g. "001_create_projects.sql".
 * They run once each, in file-name order, every one inside its own transaction.
 * Applied migrations are recorded in the schema_migrations table.
 */
const FILE_PATTERN = /^(\d+)_[\w-]+\.sql$/;

export class MigrationError extends Error {
  constructor(file, cause) {
    super(`Migration ${file} failed: ${cause.message}`);
    this.name = 'MigrationError';
    this.file = file;
    this.cause = cause;
  }
}

function listMigrationFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => FILE_PATTERN.test(f))
    .sort((a, b) => Number(FILE_PATTERN.exec(a)[1]) - Number(FILE_PATTERN.exec(b)[1]) || a.localeCompare(b));
}

function ensureTable(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name TEXT PRIMARY KEY,
    version INTEGER NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);
}

/** Runs pending migrations. Returns the names of the ones applied now. Throws MigrationError and stops on the first failure. */
export function runMigrations(db, dir) {
  ensureTable(db);
  const done = new Set(db.prepare('SELECT name FROM schema_migrations').pluck().all());
  const record = db.prepare('INSERT INTO schema_migrations (name, version) VALUES (?, ?)');
  const applied = [];
  for (const file of listMigrationFiles(dir)) {
    if (done.has(file)) continue;
    const sql = readFileSync(path.join(dir, file), 'utf8');
    try {
      db.transaction(() => {
        db.exec(sql);
        record.run(file, Number(FILE_PATTERN.exec(file)[1]));
      })();
    } catch (err) {
      throw new MigrationError(file, err);
    }
    applied.push(file);
  }
  return applied;
}

/** Highest applied migration number; 0 when none have run. */
export function getSchemaVersion(db) {
  ensureTable(db);
  return db.prepare('SELECT COALESCE(MAX(version), 0) FROM schema_migrations').pluck().get();
}
