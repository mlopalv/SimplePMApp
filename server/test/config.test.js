import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadConfig, ROOT_DIR } from '../src/config.js';

describe('loadConfig', () => {
  it('defaults to port 3000 and data/pm.db in the project folder', () => {
    const c = loadConfig({}, []);
    expect(c.port).toBe(3000);
    expect(c.dbPath).toBe(path.join(ROOT_DIR, 'data', 'pm.db'));
  });

  it('uses PORT and DB_PATH from the environment', () => {
    const c = loadConfig({ PORT: '3100', DB_PATH: 'e2e/.tmp/x.db' }, []);
    expect(c.port).toBe(3100);
    expect(c.dbPath).toBe(path.join(ROOT_DIR, 'e2e', '.tmp', 'x.db'));
    expect(loadConfig({ DB_PATH: ':memory:' }, []).dbPath).toBe(':memory:');
  });

  it('lets --port on the command line win over PORT (dev mode must stay on 3000)', () => {
    expect(loadConfig({ PORT: '5173' }, ['node', 'index.js', '--port', '3000']).port).toBe(3000);
    expect(loadConfig({ PORT: '5173' }, ['node', 'index.js', '--port=3001']).port).toBe(3001);
  });
});
