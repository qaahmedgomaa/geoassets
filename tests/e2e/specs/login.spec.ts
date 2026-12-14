import { expect, test } from '@playwright/test';

// TC-60 (T-09, Refs #29; runs in CI from T-27): REQ-USR-01 AC1-AC2, AC5-AC6, REQ-USR-02, BR-10, NFR-02, NFR-03.
// Needs an Admin of the app under test: GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD (never committed).
const user = process.env.GEOASSETS_E2E_USER;
const password = process.env.GEOASSETS_E2E_PASSWORD;

test('TC-60 first visit Arabic, switch to English, log in as upper case, log out, Back shows no data', async ({ page }) => {
  test.skip(!user || !password, 'GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD not set (CI set-up in T-27)');
  const errors: string[] = [];
  page.on('console', (m) => {
    const probe = m.text().includes('401') && m.location().url.endsWith('/api/auth/me'); // signed-out session probe
    if (m.type() === 'error' && !probe) errors.push(m.text());
  });

  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { name: 'تسجيل الدخول' })).toBeVisible();
  await expect(page.getByText(/sign up|register|forgot|إنشاء حساب|نسيت/i)).toHaveCount(0);

  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

  await page.getByLabel(/^Username/).fill(user!.toUpperCase());
  await page.getByLabel(/^Password/).fill(password!);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  // A second page in the history, so that Back after log out returns to a page that showed data.
  await page.goto('/categories');
  await expect(page.getByRole('main')).toBeVisible();

  const logout = page.getByRole('button', { name: 'Log out' });
  if (!(await logout.first().isVisible())) await page.getByRole('button', { name: 'Menu' }).click(); // phone: in the drawer
  await logout.filter({ visible: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();

  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toHaveCount(0);
  expect(errors).toEqual([]);
});
