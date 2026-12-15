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

test('10,000 markers: all in the layer; clustered at the Saudi view; single markers when zoomed in', async ({ page }, info) => {
  // Heavy (10,000 markers) and independent of language and width: one project only, so the parallel map checks of the
  // other project are not slowed past their timeouts.
  test.skip(info.project.name !== '1366-en', 'runs once, in 1366-en');
  test.setTimeout(90_000);
  const csp: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' && m.text().includes('static.arcgis.com')) csp.push(m.text()); });
  await page.goto('http://localhost:5099/?markers=10000');
  await expect(page.locator('body')).toHaveAttribute('data-map-ready', 'true', { timeout: 30_000 });
  const showMs = Number(await page.locator('body').getAttribute('data-show-ms'));
  test.info().annotations.push({ type: 'showAssets(10000) ms', description: String(showMs) });

  const saudi = await page.evaluate(() => window.markerInfo());
  expect(saudi.features).toBe(10_000);
  expect(saudi.clusters).toBeGreaterThan(0);
  expect(saudi.clusters).toBeLessThan(200);                 // grouped, not 10,000 separate symbols
  expect(saudi.clustered).toBeGreaterThan(9_000);

  // D-88 / DR-45: one button per cluster with its count as text and the name "N assets".
  const clusterButtons = page.locator('.map-buttons .mk-cluster');
  await expect(clusterButtons).toHaveCount(saudi.clusters);
  const texts = (await clusterButtons.allTextContents()).map((x) => Number(x.replace(/[^0-9]/g, '')));
  expect(texts.reduce((a, b) => a + b, 0)).toBe(saudi.clustered);
  await expect(clusterButtons.first()).toHaveAttribute('aria-label', /^\d+ assets$/);
  expect(csp).toEqual([]);                                 // no SDK label fonts requested (blocked host)

  // Keyboard: Tab reaches the buttons; Enter on a cluster zooms in.
  const zoom0 = await page.evaluate(() => (window as unknown as { mapZoom(): number }).mapZoom());
  await clusterButtons.first().focus();
  await expect(clusterButtons.first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => (window as unknown as { mapZoom(): number }).mapZoom())).toBeGreaterThan(zoom0);

  // Street level: mostly single markers; each marker is a button "number — status"; Enter opens the asset.
  await page.evaluate(() => window.mapGoTo(24.71, 46.68, 18));
  const street = await page.evaluate(() => window.markerInfo());
  expect(street.clusters).toBeLessThan(5);                // random test points: a pair can still be within 60 px
  await expect(page.locator('.map-buttons .mk').first()).toBeVisible();
  const marker = page.locator('.map-buttons .mk').first();
  await expect(marker).toHaveAttribute('aria-label', /^GA-\d{6} — (Good|Needs maintenance|Out of service)$/);
  await marker.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('body')).toHaveAttribute('data-opened', /^\d+$/);
});
