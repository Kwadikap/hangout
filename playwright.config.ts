import { defineConfig, devices } from '@playwright/test';

const CLIENT_URL = 'http://localhost:5173';
const SERVER_URL = 'http://localhost:2567';
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? 'github' : 'list',
  use: {
    baseURL: CLIENT_URL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Starts both apps (reuses ones you already have running locally).
  webServer: [
    {
      command: 'pnpm --filter @hangout/server start',
      url: SERVER_URL,
      reuseExistingServer: !isCI,
      timeout: 60_000,
    },
    {
      command: 'pnpm --filter @hangout/client dev',
      url: CLIENT_URL,
      reuseExistingServer: !isCI,
      timeout: 60_000,
    },
  ],
});
