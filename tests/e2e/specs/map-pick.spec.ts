import { expect, test, type Page } from '@playwright/test';

// T-33 (Refs #34): location picker of the map module in a real browser (ArcGIS + OSM, approved CSP) —
// REQ-MAP-01 AC1/AC2, DQ-04 (map only), DR-18 (keyboard method). Uses the map check page (port 5099).
const picked = async (page: Page) => {
  const v = await page.locator('body').getAttribute('data-picked');
  return v ? v.split(',').map(Number) as [number, number] : null;
};
const centre = (page: Page) => page.evaluate(() => (window as unknown as { mapCentre: () => [number, number] }).mapCentre());
const zoom = (page: Page) => page.evaluate(() => (window as unknown as { mapZoom: () => number }).mapZoom());

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:5099/?mode=pick');
  await expect(page.locator('body')).toHaveAttribute('data-map-ready', 'true', { timeout: 60_000 });
});

test('click places the pin, a second click moves it (inside the Saudi view)', async ({ page }) => {
  const box = (await page.locator('#map').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(() => picked(page)).not.toBeNull();
  const [lat1, lng1] = (await picked(page))!;
  expect(lat1).toBeGreaterThan(16); expect(lat1).toBeLessThan(33);
  expect(lng1).toBeGreaterThan(34); expect(lng1).toBeLessThan(56);
  expect(String(lng1).split('.')[1]?.length ?? 0).toBeLessThanOrEqual(6);  // saved with 6 decimals
  await page.mouse.click(box.x + box.width / 2 + 60, box.y + box.height / 2);
  await expect.poll(async () => (await picked(page))![1]).toBeGreaterThan(lng1);
});

test('keyboard: arrows pan, + zooms, Enter sets the centre; "Set location here" does the same', async ({ page }) => {
  const surface = page.locator('.esri-view-surface');
  await expect(surface).toHaveAttribute('aria-label', 'Location');
  await surface.focus();
  const z0 = await zoom(page);
  await page.keyboard.press('+');
  await expect.poll(() => zoom(page)).toBeGreaterThan(z0);
  const c0 = await centre(page);
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await centre(page))[1]).toBeGreaterThan(c0[1]);   // map moved east
  await page.waitForTimeout(500);                                                // pan animation finished
  await page.keyboard.press('Enter');
  await expect.poll(() => picked(page)).not.toBeNull();
  const c1 = await centre(page);
  const [lat, lng] = (await picked(page))!;
  expect(Math.abs(lat - c1[0])).toBeLessThan(1e-5);
  expect(Math.abs(lng - c1[1])).toBeLessThan(1e-5);
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(500);
  await page.locator('#set-here').click();
  await expect.poll(async () => (await picked(page))![0]).toBeGreaterThan(lat);  // moved north
});

test('drag moves the pin, not the map', async ({ page }) => {
  const box = (await page.locator('#map').boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.click(x, y);
  await expect.poll(() => picked(page)).not.toBeNull();
  const before = (await picked(page))!;
  const c0 = await centre(page);
  await page.mouse.move(x, y - 12);                       // on the pin head
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(x + i * 8, y - 12);
  await page.mouse.up();
  await expect.poll(async () => (await picked(page))![1]).toBeGreaterThan(before[1]);
  const c1 = await centre(page);
  expect(c1[1]).toBeCloseTo(c0[1], 6);                     // the map did not pan
});

test('dragging the map elsewhere pans it and keeps the pin', async ({ page }) => {
  const box = (await page.locator('#map').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(() => picked(page)).not.toBeNull();
  const before = (await picked(page))!;
  const c0 = await centre(page);
  const sx = box.x + box.width * 0.25, sy = box.y + box.height * 0.75;   // away from the pin and the zoom buttons
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(sx + i * 10, sy);
  await page.mouse.up();
  await expect.poll(async () => (await centre(page))[1]).toBeLessThan(c0[1]);
  expect(await picked(page)).toEqual(before);
});

test('small map: one pin at the given location, centred', async ({ page }) => {
  await page.goto('http://localhost:5099/?at=24.7136,46.6753');
  await expect(page.locator('body')).toHaveAttribute('data-map-ready', 'true', { timeout: 60_000 });
  await expect.poll(async () => (await centre(page))[0]).toBeCloseTo(24.7136, 3);
  expect((await centre(page))[1]).toBeCloseTo(46.6753, 3);
  expect(await zoom(page)).toBe(16);
});
