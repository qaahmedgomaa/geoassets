import { expect, test, type Page } from '@playwright/test';

/**
 * Share of "blocked tile" pixels in a tile image. OSM answers a request it refuses (e.g. no Referer) with HTTP 200
 * and an "Access blocked" picture framed by yellow / black stripes (BUG-02 #61), so the status alone proves nothing.
 * Decoded in a blank page (no CSP); pure yellow does not occur in the standard OSM style.
 */
async function yellowShare(page: Page, png: Buffer): Promise<number> {
  const blank = await page.context().newPage();
  const share = await blank.evaluate(async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const g = c.getContext('2d')!;
    g.drawImage(bmp, 0, 0);
    const d = g.getImageData(0, 0, bmp.width, bmp.height).data;
    let yellow = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i]! > 230 && d[i + 1]! > 200 && d[i + 2]! < 60) yellow++;
    return yellow / (d.length / 4);
  }, png.toString('base64'));
  await blank.close();
  return share;
}

// T-20 / TC-18 (Refs #15): ArcGIS SDK + OSM tiles render without any key under the approved CSP (D-81);
// attribution visible; only the approved exception is used.
test('map renders OSM tiles without a key under the approved CSP @live-osm', async ({ page }) => {
  // TD-05 (D-90): every loaded live tile is decoded below; 30 s was too short on a busy machine.
  test.setTimeout(90_000);
  const violations: string[] = [];
  await page.exposeFunction('reportViolation', (v: string) => violations.push(v));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) =>
      (window as unknown as { reportViolation: (v: string) => void }).reportViolation(e.violatedDirective));
  });
  const tileResponses: number[] = [];
  const tiles: { referer: string | null; body: Promise<Buffer> }[] = [];
  page.on('response', (r) => {
    if (!r.url().startsWith('https://tile.openstreetmap.org/')) return;
    tileResponses.push(r.status());
    if (r.status() === 200) tiles.push({ referer: r.request().headers()['referer'] ?? null, body: r.body() });
  });
  const esriRequests: string[] = [];
  page.on('request', (r) => { if (/arcgis\.com|esri\.com/.test(new URL(r.url()).host)) esriRequests.push(r.url()); });

  await page.goto('http://localhost:5099/');
  await expect(page.locator('body')).toHaveAttribute('data-map-ready', 'true', { timeout: 60_000 });
  await expect(page.locator('.esri-attribution')).toContainText('OpenStreetMap');
  await expect.poll(() => tileResponses.filter((s) => s === 200).length).toBeGreaterThan(0);

  expect(esriRequests).toEqual([]);                         // no Esri CDN, no key

  // BUG-02 (#61): the check page uses the app's Referrer-Policy, every tile request carries the origin as Referer,
  // and the tiles are real map images, not OSM's "Access blocked" picture.
  const app = await page.request.get('/api/health');
  const check = await page.request.get('http://localhost:5099/');
  expect(check.headers()['referrer-policy']).toBe(app.headers()['referrer-policy']);
  expect(tiles.length).toBeGreaterThan(0);
  for (const t of tiles) expect(t.referer).toBe('http://localhost:5099/');
  // Measured 2026-12-14: real tiles 0.0000 (64 of 64), blocked tile 0.021.
  for (const t of tiles) expect(await yellowShare(page, await t.body)).toBeLessThan(0.005);
  // Known, accepted blocks with no visible effect (ADR-02 E11): one eval probe, inline style attributes.
  expect(violations.filter((v) => v !== 'script-src' && v !== 'style-src-attr')).toEqual([]);
});
