// Starts the real server for end-to-end tests with a fresh, empty database.
import { rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
rmSync(path.join(root, 'e2e', '.tmp'), { recursive: true, force: true });
await import('../server/src/index.js');
