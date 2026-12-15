import { expect, test } from '@playwright/test';

// T-22 (Refs #37): REQ-MAP-02 AC2, NFR-04, NFR-06 — 10,000 markers display and cluster in a real browser (ArcGIS SDK,
// OSM tiles, approved CSP). Uses the map check page (port 5099); markers are drawn by the product's map module.
type Info = { features: number; clusters: number; clustered: number };
declare global {
  interface Window {
    markerInfo(): Promise<Info>;
    mapGoTo(lat: number, lng: number, zoom: number): Promise<void>;
  }
}

test('10,000 markers: all in the layer; clustered at the Saudi view; single markers when zoomed in', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('http://localhost:5099/?markers=10000');
  await expect(page.locator('body')).toHaveAttribute('data-map-ready', 'true', { timeout: 30_000 });
  const showMs = Number(await page.locator('body').getAttribute('data-show-ms'));
  test.info().annotations.push({ type: 'showAssets(10000) ms', description: String(showMs) });

  const saudi = await page.evaluate(() => window.markerInfo());
  expect(saudi.features).toBe(10_000);
  expect(saudi.clusters).toBeGreaterThan(0);
  expect(saudi.clusters).toBeLessThan(200);                 // grouped, not 10,000 separate symbols
  expect(saudi.clustered).toBeGreaterThan(9_000);

  // Street level in a quiet part of the test data: single markers, no cluster.
  await page.evaluate(() => window.mapGoTo(24.6, 46.58, 19));
  const street = await page.evaluate(() => window.markerInfo());
  expect(street.clusters).toBe(0);
});
