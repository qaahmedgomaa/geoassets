import { expect, test, type Page } from '@playwright/test';

// TC-63 (T-19, Refs #35; runs in CI from T-27): REQ-AST-06, REQ-AST-04 AC3, BR-04 — delete (archive) an asset with
// confirmation; it disappears from the list; its URL shows "Asset not found".
// Needs an Admin of the app under test: GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD (never committed).
const user = process.env.GEOASSETS_E2E_USER;
const password = process.env.GEOASSETS_E2E_PASSWORD;

async function login(page: Page) {
  await page.addInitScript(() => localStorage.setItem('geoassets.lang', 'en'));
  await page.goto('/login');
  await page.getByLabel(/^Username/).fill(user!);
  await page.getByLabel(/^Password/).fill(password!);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
}

/** Test data through the API (same session): one category, one asset with a unique name. */
async function createAsset(page: Page, name: string) {
  return page.evaluate(async (assetName) => {
    const me = await (await fetch('/api/auth/me')).json();
    const headers = { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': me.csrfToken };
    const post = async (url: string, body: unknown) => {
      const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
      return { status: r.status, body: await r.json() };
    };
    // Random part: both projects run this test at the same moment; one millisecond stamp made equal names (TD-04).
    const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const cat = await post('/api/categories', { nameAr: `فئة ${stamp}`, nameEn: `TC-63 ${stamp}` });
    // A random point in central Riyadh, so repeated runs do not meet the 10 m nearby rule.
    const lat = 24.6 + Math.random() * 0.1, lng = 46.6 + Math.random() * 0.1;
    const asset = await post('/api/assets', { name: assetName, categoryId: cat.body.id, status: 'GOOD', latitude: lat, longitude: lng, notes: null });
    return asset.body as { id: number; assetNumber: string };
  }, name);
}

test('TC-63 delete an asset with confirmation; gone from the list; its URL shows "Asset not found"', async ({ page }) => {
  test.skip(!user || !password, 'GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD not set (CI set-up in T-27)');
  await login(page);
  const name = `TC-63 asset ${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
  const asset = await createAsset(page, name);

  await page.goto(`/assets?q=${encodeURIComponent(name)}`);
  await page.getByRole('link', { name: asset.assetNumber }).or(page.getByRole('link', { name })).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(new RegExp(`/assets/${asset.id}$`));
  await expect(page.getByRole('heading', { name })).toBeVisible();

  // Cancel keeps the asset.
  await page.getByRole('button', { name: 'Delete' }).filter({ visible: true }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Delete asset' });
  // BUG-06 (#67): number and name are isolated for direction (FSI … PDI).
  await expect(dialog).toContainText(`Delete asset \u2068${asset.assetNumber}\u2069 – \u2068${name}\u2069?`);
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('heading', { name })).toBeVisible();

  // Delete: list with MSG-12, the asset is no longer found.
  await page.getByRole('button', { name: 'Delete' }).filter({ visible: true }).first().click();
  await page.getByRole('dialog', { name: 'Delete asset' }).getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Asset deleted.')).toBeVisible();
  await expect(page).toHaveURL(/\/assets\?q=/);                       // back to the list with the same search
  await expect(page.getByText('No results. Change the search or clear the filters.')).toBeVisible();

  await page.goto(`/assets/${asset.id}`);
  await expect(page.getByRole('heading', { name: 'Asset not found.' })).toBeVisible();
});
