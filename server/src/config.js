import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(here, '..', '..');

const rootPackage = JSON.parse(readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));

/** Reads "--port 3000" or "--port=3000" from the command line. */
function portArg(argv) {
  const i = argv.findIndex((a) => a === '--port' || a.startsWith('--port='));
  if (i === -1) return undefined;
  return Number(argv[i].includes('=') ? argv[i].split('=')[1] : argv[i + 1]) || undefined;
}

/** Settings come from command-line flags, then environment variables, then defaults for local use. */
export function loadConfig(env = process.env, argv = process.argv) {
  return {
    port: portArg(argv) || Number(env.PORT) || 3000,
    // Relative paths are resolved from the project root, so the app can be started from any folder.
    dbPath: env.DB_PATH === ':memory:' ? ':memory:' : path.resolve(ROOT_DIR, env.DB_PATH || 'data/pm.db'),
    clientDist: path.join(ROOT_DIR, 'client', 'dist'),
    migrationsDir: path.join(here, 'db', 'migrations'),
    version: rootPackage.version,
  };
}
