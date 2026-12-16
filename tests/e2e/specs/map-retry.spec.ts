import { expect, test } from '@playwright/test';
import { login, noCredentials } from '../helpers';

// BUG-12 (Refs #74): REQ-MAP-02, C-33 error state, MSG-29. When the map module failed to load, "Try again" must load
// it again: a NEW request for the map module, then the map. Older Chrome (138) keeps a failed dynamic import() for the
// life of the page, so a plain retry sends no request at all (the user's report); newer Chromium retries by itself.
// Run on an older Chromium with GEOASSETS_CHROMIUM_PATH to see the difference.
const mapModule = /\/assets\/ArcGisAssetMap-[^/]*\.js(\?|$)/;

test('BUG-12: "Try again" after the map module failed sends a new request for it and shows the map', async ({ page }, info) => {
  test.skip(noCredentials, 'GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD not set');
  test.skip(info.project.name !== '1366-en', 'runs once, in 1366-en');
  await login(page);
  const block = (r: { abort: () => Promise<void> }) => r.abort();
  await page.route(/ArcGis/, block);                                 // the user's DevTools pattern *ArcGis*
  await page.goto('/assets/map');
  const retry = page.getByRole('button', { name: 'Try again' });
  await expect(retry).toBeVisible();

  await page.unroute(/ArcGis/, block);
  const newLoad = page.waitForRequest((r) => mapModule.test(new URL(r.url()).pathname + new URL(r.url()).search), { timeout: 10_000 });
  await retry.click();
  await newLoad;                                                     // red before the fix on Chrome 138: no request
  await expect(page.locator('.map-failed')).toHaveCount(0);
  await expect(page.locator('.map-buttons .mk-cluster, .map-buttons .mk').first()).toBeVisible({ timeout: 30_000 });
});
