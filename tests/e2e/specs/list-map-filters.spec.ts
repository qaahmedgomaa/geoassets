import { expect, test } from '@playwright/test';
import { login, noCredentials, openFilters, seedAssets, stamp } from '../helpers';

// TC-62 (T-23, Refs #38; runs in CI from T-27): REQ-AST-08, REQ-AST-09, REQ-MAP-05 — search + filter in the list,
// switch to the map: the same set of assets; "Clear filters" restores all. Written first (red until T-23).
test('TC-62 search + status filter in the list, switch to the map: same set; Clear filters restores all', async ({ page }) => {
  test.skip(noCredentials, 'GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD not set (CI set-up in T-27)');
  await login(page);
  const tag = `TC62 ${stamp()}`;
  const { ids } = await seedAssets(page, tag, ['GOOD', 'GOOD', 'OUT_OF_SERVICE']);

  await page.goto('/assets');
  await openFilters(page);
  await page.getByLabel('Search by asset name or number').fill(tag);
  await page.getByLabel('Status', { exact: true }).selectOption('GOOD');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('Assets: 2')).toBeVisible();
  const listNames = (await page.locator('main').getByText(new RegExp(`^${tag} asset \\d$`)).allTextContents()).sort();
  expect(new Set(listNames)).toEqual(new Set([`${tag} asset 1`, `${tag} asset 2`]));

  // Map view keeps the search and filters; its data are the same assets.
  const mapData = page.waitForResponse((r) => r.url().includes('/api/map/assets?'));
  await page.getByRole('main').getByRole('link', { name: 'Map', exact: true }).click();   // the view switch, not the menu
  await expect(page).toHaveURL(/\/assets\/map\?.*status=GOOD/);
  const body = await (await mapData).json() as { total: number; items: { id: number; name: string }[] };
  expect(body.total).toBe(2);
  expect(body.items.map((i) => i.id).sort()).toEqual(ids.slice(0, 2).sort());
  await expect(page.getByText('Assets: 2')).toBeVisible();
  await openFilters(page);
  await expect(page.getByLabel('Search by asset name or number')).toHaveValue(tag);
  await expect(page.getByLabel('Status', { exact: true })).toHaveValue('GOOD');

  // Clear filters: every active asset again (more than the 2 found).
  const all = page.waitForResponse((r) => /\/api\/map\/assets(\?)?$/.test(new URL(r.url()).pathname + new URL(r.url()).search));
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  await expect(page).toHaveURL(/\/assets\/map$/);
  expect(((await (await all).json()) as { total: number }).total).toBeGreaterThanOrEqual(3);
});
