import { expect, type Page } from '@playwright/test';

// Shared E2E helpers (T-23). Credentials of an Admin of the app under test come from the environment, never the repo.
export const adminUser = process.env.GEOASSETS_E2E_USER;
export const adminPassword = process.env.GEOASSETS_E2E_PASSWORD;
export const noCredentials = !adminUser || !adminPassword;

export async function login(page: Page, user = adminUser!, password = adminPassword!) {
  // English unless the test chose a language already (the sweep switches languages itself).
  await page.addInitScript(() => { if (!localStorage.getItem('geoassets.lang')) localStorage.setItem('geoassets.lang', 'en'); });
  await page.goto('/login');
  // By attributes, not label texts: the login also runs in Arabic (visual capture, sweep).
  await page.locator('input[autocomplete=username]').fill(user);
  await page.locator('input[type=password]').fill(password);
  await page.locator('button[type=submit]').click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
  await expect(page.locator('main h1')).toBeVisible();
}

/** JSON call with the session cookie and CSRF token of the logged-in page. */
export async function api<T>(page: Page, method: string, url: string, body?: unknown): Promise<{ status: number; body: T }> {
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

/** Unique across runs and parallel projects (TD-04). */
export const stamp = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** Phones and tablets keep the filters behind "Filters" (C-20, DR-35). */
export async function openFilters(page: Page) {
  // TD-06: isVisible() does not wait. Called while the app still shows its loading state (session check), it saw no
  // toggle and skipped the click (flaky TC-62, CI #86). Wait for the page heading first: it renders with the filter bar.
  await page.locator('main h1').first().waitFor();
  const toggle = page.locator('.filters-toggle');
  if (await toggle.isVisible() && (await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
}

/** A category and assets far apart (single markers at the Saudi view), created through the API. */
export async function seedAssets(page: Page, tag: string, statuses: string[]) {
  const places = [[24.7136, 46.6753], [21.5433, 39.1728], [28.3835, 36.5662], [18.2164, 42.5053], [26.4300, 50.0900]];
  const cat = await api<{ id: number }>(page, 'POST', '/api/categories', { nameAr: `فئة ${tag}`, nameEn: `Cat ${tag}` });
  expect(cat.status).toBe(201);
  const ids: number[] = [];
  for (const [i, status] of statuses.entries()) {
    const [latitude, longitude] = places[i];
    const r = await api<{ id: number }>(page, 'POST', '/api/assets',
      { name: `${tag} asset ${i + 1}`, categoryId: cat.body.id, status, latitude, longitude });
    expect(r.status).toBe(201);
    ids.push(r.body.id);
  }
  return { categoryId: cat.body.id, ids };
}
