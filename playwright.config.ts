import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

const brave = 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe';
const executablePath =
  process.env.PLAYWRIGHT_EXECUTABLE_PATH || (existsSync(brave) ? brave : undefined);
const baseURL = 'http://127.0.0.1:3219';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 32000,
  expect: { timeout: 6000 },
  reporter: 'list',
  use: {
    baseURL,
    locale: 'pt-PT',
    timezoneId: 'Europe/Lisbon',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    viewport: { width: 1440, height: 900 },
    launchOptions: {
      executablePath,
      args: [
        '--disable-background-networking',
        '--disable-sync',
        '--disable-component-update',
        '--no-default-browser-check',
        '--no-first-run',
        '--disable-brave-update',
      ],
    },
  },
  webServer: {
    command: 'node --import tsx tests/support/server.ts',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60000,
  },
});
