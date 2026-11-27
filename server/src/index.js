import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { openDatabase } from './db/connection.js';
import { getSchemaVersion, runMigrations } from './db/migrate.js';

const config = loadConfig();

let db;
try {
  db = openDatabase(config.dbPath);
  const applied = runMigrations(db, config.migrationsDir);
  console.log(`Database: ${config.dbPath} (schema v${getSchemaVersion(db)}${applied.length ? `, applied ${applied.join(', ')}` : ''})`);
} catch (err) {
  console.error(`Could not start: ${err.message}`);
  process.exit(1);
}

const app = createApp({ db, version: config.version, clientDist: config.clientDist });
const server = app.listen(config.port, () => {
  console.log(`Simple PM v${config.version} running at http://localhost:${config.port}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
