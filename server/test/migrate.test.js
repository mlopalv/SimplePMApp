import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase } from '../src/db/connection.js';
import { getSchemaVersion, MigrationError, runMigrations } from '../src/db/migrate.js';

let dir;
let db;
const write = (name, sql) => writeFileSync(path.join(dir, name), sql);
const tables = () => db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").pluck().all();

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'spm-migrations-'));
  db = openDatabase(':memory:');
});
afterEach(() => {
  db.close();
  rmSync(dir, { recursive: true, force: true });
});

describe('runMigrations (F0-2, F0-8)', () => {
  it('starts at schema version 0 with no migrations', () => {
    expect(runMigrations(db, dir)).toEqual([]);
    expect(getSchemaVersion(db)).toBe(0);
  });

  it('applies migrations in numeric order, not alphabetical order', () => {
    write('10_second.sql', 'CREATE TABLE b (id INTEGER PRIMARY KEY, a_id INTEGER REFERENCES a(id));');
    write('2_first.sql', 'CREATE TABLE a (id INTEGER PRIMARY KEY);');
    expect(runMigrations(db, dir)).toEqual(['2_first.sql', '10_second.sql']);
    expect(getSchemaVersion(db)).toBe(10);
    expect(tables()).toEqual(['a', 'b', 'schema_migrations']);
  });

  it('does not re-run migrations that were already applied', () => {
    write('001_a.sql', 'CREATE TABLE a (id INTEGER PRIMARY KEY);');
    runMigrations(db, dir);
    expect(runMigrations(db, dir)).toEqual([]); // CREATE TABLE a would fail if it ran twice
    write('002_b.sql', 'CREATE TABLE b (id INTEGER PRIMARY KEY);');
    expect(runMigrations(db, dir)).toEqual(['002_b.sql']);
  });

  it('rolls back a failing migration completely and stops', () => {
    write('001_ok.sql', 'CREATE TABLE a (id INTEGER PRIMARY KEY);');
    write('002_bad.sql', 'CREATE TABLE half (id INTEGER); THIS IS NOT SQL;');
    write('003_never.sql', 'CREATE TABLE never (id INTEGER);');
    let error;
    try { runMigrations(db, dir); } catch (err) { error = err; }
    expect(error).toBeInstanceOf(MigrationError);
    expect(error.message).toMatch(/002_bad\.sql/);
    expect(tables()).toEqual(['a', 'schema_migrations']); // no "half", no "never"
    expect(getSchemaVersion(db)).toBe(1);
  });

  it('ignores files that are not numbered .sql migrations', () => {
    write('README.md', '# notes');
    write('draft.sql', 'CREATE TABLE draft (id INTEGER);');
    expect(runMigrations(db, dir)).toEqual([]);
  });

  it('runs the real migrations folder without errors', async () => {
    const { loadConfig } = await import('../src/config.js');
    expect(() => runMigrations(db, loadConfig({}).migrationsDir)).not.toThrow();
  });
});

describe('openDatabase', () => {
  it('turns on foreign key checks', () => {
    expect(db.pragma('foreign_keys', { simple: true })).toBe(1);
  });

  it('creates the database file and its folder (F0-2)', () => {
    const file = path.join(dir, 'nested', 'pm.db');
    const fileDb = openDatabase(file);
    runMigrations(fileDb, dir);
    fileDb.close();
    const reopened = openDatabase(file);
    expect(reopened.prepare("SELECT count(*) FROM sqlite_master WHERE name='schema_migrations'").pluck().get()).toBe(1);
    reopened.close();
  });
});
