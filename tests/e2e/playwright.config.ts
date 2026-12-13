import { defineConfig, devices } from '@playwright/test';

// E2E smoke on the published app, 2 projects (D-67 O4): 360 px Arabic and 1366 px English.
// Evidence on failure (D-78): every failing test keeps a screenshot and a trace.
const baseURL = process.env.GEOASSETS_URL ?? 'http://localhost:5000';

export default defineConfig({
  testDir: './specs',
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: '360-ar', use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 800 }, locale: 'ar-SA' } },
    { name: '1366-en', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 }, locale: 'en-US' } },
  ],
  // Started by the build script (`build.ps1 -Run` / `build.sh --run`) or reused if already running.
  webServer: {
    command: process.platform === 'win32'
      ? 'powershell -NoProfile -File ../../scripts/build.ps1 -Run -SkipBuild'
      : 'bash ../../scripts/build.sh --run --skip-build',
    url: `${baseURL}/api/health`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
