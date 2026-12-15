import { expect, test, type Page } from '@playwright/test';

// TC-61 (T-21, Refs #36; runs in CI from T-27): REQ-AST-01, REQ-MAP-01, REQ-MAP-06, BR-09 — add an asset about 6 m
// from an asset of the same category -> DLG-01 (MSG-09 with the nearby asset) -> Cancel keeps the data ->
// "Save anyway" -> SCR-05 with MSG-10. Written first (red until the asset form exists).
// The location is set with "Set location here" (the map centre, REQ-MAP-01 keyboard path, T-33); the nearby asset is
// created through the API 6 m north of the coordinates the form shows, so the test does not depend on pixel clicks.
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

async function api<T>(page: Page, method: string, url: string, body?: unknown): Promise<{ status: number; body: T }> {
  return page.evaluate(async ({ method, url, body }) => {
    const me = await (await fetch('/api/auth/me')).json();
    const r = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': me.csrfToken },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: r.status, body: r.status === 204 ? null : await r.json() };
  }, { method, url, body }) as Promise<{ status: number; body: T }>;
}

test('TC-61 add an asset 6 m from a same-category asset: DLG-01, Cancel keeps data, "Save anyway" -> details + MSG-10', async ({ page }) => {
  test.skip(!user || !password, 'GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD not set (CI set-up in T-27)');
  await login(page);
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); // unique across projects (TD-04)
  const cat = await api<{ id: number }>(page, 'POST', '/api/categories', { nameAr: `فئة ${stamp}`, nameEn: `TC-61 ${stamp}` });
  expect(cat.status).toBe(201);
  const catName = `TC-61 ${stamp}`;

  await page.goto('/assets/new');
  await expect(page.getByRole('heading', { name: 'Add asset' })).toBeVisible();
  // Add: asset number and registration date are not shown (DR-10).
  await expect(page.getByText('Asset number')).toHaveCount(0);

  const name = `TC-61 new ${stamp}`;
  await page.getByLabel(/^Asset name/).fill(name);
  await page.getByLabel(/^Category/).selectOption({ label: catName });
  await page.getByLabel(/^Status/).selectOption({ label: 'Needs maintenance' });
  await page.getByLabel(/^Notes/).fill('Next to the gate');

  // Location: the map centre. Runs never meet each other: the nearby rule is per category, and each run has its own.
  await expect(page.getByRole('group', { name: /Location/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Set location here' })).toBeEnabled({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Set location here' }).click();
  const coords = page.locator('#loc-coords');
  await expect(coords).toContainText(/\d+\.\d{6}, \d+\.\d{6}/);
  const [lat, lng] = (await coords.innerText()).match(/-?\d+\.\d{6}/g)!.map(Number);

  // The existing asset of the same category, about 6 m north.
  const near = await api<{ id: number; assetNumber: string }>(page, 'POST', '/api/assets', {
    name: `TC-61 existing ${stamp}`, categoryId: cat.body.id, status: 'GOOD', latitude: lat + 6 / 111195, longitude: lng, notes: null,
  });
  expect(near.status).toBe(201);

  // Save -> DLG-01 with the nearby asset and its distance; Cancel has the focus and keeps the data (REQ-MAP-06 AC2).
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Similar asset nearby' });
  await expect(dialog).toContainText('There are assets of the same category within 10 m. Is this a different asset?');
  const row = dialog.getByRole('row').filter({ hasText: near.body.assetNumber });
  await expect(row).toContainText(`TC-61 existing ${stamp}`);
  await expect(row.getByRole('cell').last()).toHaveText(/^[5-7] m$/);
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByLabel(/^Asset name/)).toHaveValue(name);
  await expect(coords).toContainText(lat.toFixed(6));

  // Save anyway -> details page of the new asset with MSG-10 (BR-09: the confirmed duplicate is saved).
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('dialog', { name: 'Similar asset nearby' }).getByRole('button', { name: 'Save anyway' }).click();
  await expect(page.getByText('Asset added.')).toBeVisible();
  await expect(page).toHaveURL(/\/assets\/\d+$/);
  await expect(page.getByRole('heading', { name })).toBeVisible();
  await expect(page.getByText('Next to the gate')).toBeVisible();

  // Clean-up: archive both assets (the category stays in use, BR-11).
  const newId = Number(page.url().split('/').pop());
  await api(page, 'DELETE', `/api/assets/${newId}`);
  await api(page, 'DELETE', `/api/assets/${near.body.id}`);
});
