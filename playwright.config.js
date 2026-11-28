// @ts-check
import { defineConfig, devices } from '@playwright/test';
import os from 'os';
import config from './utilities/config.js';

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',

  /* Global hooks - run once before and after the whole run */
  globalSetup: './fixtures/globalSetup.js',
  globalTeardown: './fixtures/globalTeardown.js',

  /* Max time for one test */
  timeout: config.testTimeout,
  expect: { timeout: config.actionTimeout },

  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 1 : 0,
  /* Adactin is slow, too many workers make tests flaky */
  workers: process.env.CI ? 1 : 3,

  /* Reporters: console (list) + Playwright HTML + Allure (Part 04) */
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['allure-playwright', {
      resultsDir: 'allure-results',
      detail: true,
      suiteTitle: true,
      environmentInfo: {
        Application_UI: config.baseURL,
        Application_API: config.apiBaseURL,
        Framework: 'Playwright + JavaScript',
        OS: `${os.platform()} ${os.release()}`,
        Node_Version: process.version,
      },
    }],
  ],

  /* Shared settings for all the projects below. */
  use: {
    baseURL: config.baseURL,
    headless: true,
    /* Implicit wait for every action (click/fill) */
    actionTimeout: config.actionTimeout,
    navigationTimeout: config.navigationTimeout,
    /* Screenshot, video and trace on failure */
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  /* Projects: UI tests in browser, API tests without browser */
  projects: [
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'api',
      testDir: './tests/api',
    },

    /* Uncomment for cross browser testing */
    // {
    //   name: 'firefox',
    //   testDir: './tests/ui',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   testDir: './tests/ui',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
});
