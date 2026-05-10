// @ts-check
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: true,
  reporter: [['list']],

  use: {
    baseURL: 'http://localhost:9123',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  // Spin up our own static server for the duration of the test run
  webServer: {
    command: 'python -m http.server 9123',
    port: 9123,
    timeout: 10_000,
    reuseExistingServer: true,
  },

  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'chromium-tablet',  use: { ...devices['Desktop Chrome'], viewport: { width: 820,  height: 1180 } } },
    {
      name: 'chromium-mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      },
    },
  ],
});
