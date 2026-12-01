import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import dotenv from 'dotenv';
import path from 'node:path';

// Locally, optional overrides come from .env; in CI they come from the workflow environment.
if (!process.env.CI) {
  dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });
}

const IS_CI = !!process.env.CI;
const ACTION_TIMEOUT = Number(process.env.ACTION_TIMEOUT) || 10000;
const NAVIGATION_TIMEOUT = Number(process.env.NAVIGATION_TIMEOUT) || 20000;

const testDir = defineBddConfig({
  features: 'tests/acceptance/features/**/*.feature',
  steps: [
    'tests/acceptance/step_definitions/**/*.ts',
    'tests/support/**/*.ts',
  ],
  outputDir: 'tests/acceptance/.features-gen',
});

export default defineConfig({
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
    },
    // More browsers can be added here; Playwright runs the whole suite for each project.
  ],
  testDir,
  globalSetup: require.resolve('./bdd-global-setup'),
  forbidOnly: IS_CI,
  retries: IS_CI ? 1 : 0,
  workers: IS_CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'test-results/reports/html', open: 'never' }],
    [
      'allure-playwright',
      {
        resultsDir: 'test-results/reports/allure-results',
        environmentInfo: {
          node_version: process.version,
          os_platform: process.platform,
          ci: IS_CI ? 'GitHub Actions' : 'local',
        },
      },
    ],
  ],
  outputDir: 'test-results/artifacts',
  timeout: 60000,
  use: {
    actionTimeout: ACTION_TIMEOUT,
    navigationTimeout: NAVIGATION_TIMEOUT,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
});
