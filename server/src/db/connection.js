import { mkdirSync } from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

/** Opens (and creates, if needed) the SQLite database file. Use ':memory:' for tests. */
export function openDatabase(dbPath) {
  if (dbPath !== ':memory:') mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  if (dbPath !== ':memory:') db.pragma('journal_mode = WAL'); // safer writes, better concurrency
  db.pragma('foreign_keys = ON'); // SQLite leaves foreign key checks off unless asked
  return db;
}
