import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:8788';
const startLocalServer = process.env.START_LOCAL_SERVER === '1';
const recordHar = process.env.RECORD_HAR === '1';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: recordHar ? 1 : process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'artifacts/playwright-report' }],
    ['json', { outputFile: 'artifacts/sentinel-results.json' }],
  ],
  outputDir: 'artifacts/test-results',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    ignoreHTTPSErrors: false,
    ...(recordHar
      ? {
          contextOptions: {
            recordHar: {
              path: 'artifacts/njdpa-zero-adtech-audit.har',
              mode: 'minimal',
            },
          },
        }
      : {}),
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
  ...(startLocalServer
    ? {
        webServer: {
          command: 'node ./scripts/run-local-sentinel.mjs --serve-only --port 8788',
          url: 'http://127.0.0.1:8788/',
          reuseExistingServer: !process.env.CI,
          timeout: 15_000,
        },
      }
    : {}),
});
