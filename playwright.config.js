import { defineConfig } from '@playwright/test';

const PORT = 3100; // separate from the normal app (3000) so tests never touch your real data

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: false,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the Microsoft Edge already installed on Windows, so no browser download is needed.
    channel: 'msedge',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    // Fresh, throw-away database for every run (see e2e/start-test-server.js)
    command: 'node e2e/start-test-server.js',
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 30_000,
    env: { PORT: String(PORT), DB_PATH: 'e2e/.tmp/e2e.db' },
  },
});
