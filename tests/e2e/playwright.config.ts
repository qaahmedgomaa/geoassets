import { defineConfig, devices } from '@playwright/test';

// E2E smoke on the published app, 2 projects (D-67 O4): 360 px Arabic and 1366 px English.
// Evidence on failure (D-78): every failing test keeps a screenshot and a trace.
const baseURL = process.env.GEOASSETS_URL ?? 'http://localhost:5000';
// CI gate (D-90, D-92): the live OSM tile server is unreachable, so a gate test that needs live tiles fails at once.
// Live-tile tests carry `@live-osm` and run in the nightly / manual workflow (live-osm.yml) without this rule.
const blockLiveTiles = process.env.GEOASSETS_BLOCK_LIVE_TILES === '1';
// Optional: run on another Chromium build (e.g. an older version a tester uses, BUG-12). Not set in CI.
const chromiumPath = process.env.GEOASSETS_CHROMIUM_PATH;

export default defineConfig({
  testDir: './specs',
  forbidOnly: !!process.env.CI,
  retries: 0,
  // Map pages draw WebGL in software in headless Chromium: many at once overload the CPU (map timeouts seen with 10
  // workers on 20 logical processors, T-22). CI keeps Playwright's default.
  workers: process.env.CI ? undefined : 4,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: {
      ...(blockLiveTiles ? { args: ['--host-resolver-rules=MAP tile.openstreetmap.org ~NOTFOUND'] } : {}),
      ...(chromiumPath ? { executablePath: chromiumPath } : {}),
    },
  },
  projects: [
    { name: '360-ar', use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 800 }, locale: 'ar-SA' } },
    { name: '1366-en', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 }, locale: 'en-US' } },
  ],
  // Started by the build script (`build.ps1 -Run` / `build.sh --run`) or reused if already running.
  webServer: [{
    command: process.platform === 'win32'
      ? 'powershell -NoProfile -ExecutionPolicy Bypass -File ../../scripts/build.ps1 -Run -SkipBuild'
      : 'bash ../../scripts/build.sh --run --skip-build',
    url: `${baseURL}/api/health`,
    reuseExistingServer: true,
    timeout: 120_000,
  }, {
    // T-20 map check page (ArcGIS + OSM, no key) under the approved CSP (D-81).
    command: 'npx vite build --config map-check/vite.config.ts && node map-check/serve.mjs',
    url: 'http://localhost:5099/',
    reuseExistingServer: true,
    timeout: 300_000,
  }],
});
