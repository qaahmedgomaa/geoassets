import { expect, test } from '@playwright/test';

// T-20 / TC-18 (Refs #15): ArcGIS SDK + OSM tiles render without any key under the approved CSP (D-81);
// attribution visible; only the approved exception is used.
test('map renders OSM tiles without a key under the approved CSP', async ({ page }) => {
  const violations: string[] = [];
  await page.exposeFunction('reportViolation', (v: string) => violations.push(v));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) =>
      (window as unknown as { reportViolation: (v: string) => void }).reportViolation(e.violatedDirective));
  });
  const tileResponses: number[] = [];
  page.on('response', (r) => { if (r.url().startsWith('https://tile.openstreetmap.org/')) tileResponses.push(r.status()); });
  const esriRequests: string[] = [];
  page.on('request', (r) => { if (/arcgis\.com|esri\.com/.test(new URL(r.url()).host)) esriRequests.push(r.url()); });

  await page.goto('http://localhost:5099/');
  await expect(page.locator('body')).toHaveAttribute('data-map-ready', 'true', { timeout: 60_000 });
  await expect(page.locator('.esri-attribution')).toContainText('OpenStreetMap');
  await expect.poll(() => tileResponses.filter((s) => s === 200).length).toBeGreaterThan(0);

  expect(esriRequests).toEqual([]);                         // no Esri CDN, no key
  // Known, accepted blocks with no visible effect (ADR-02 E11): one eval probe, inline style attributes.
  expect(violations.filter((v) => v !== 'script-src' && v !== 'style-src-attr')).toEqual([]);
});
