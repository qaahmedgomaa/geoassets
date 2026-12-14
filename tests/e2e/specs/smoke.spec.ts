import { expect, test } from '@playwright/test';

// T-01 (Refs #14): the published app serves the SPA on a client route and the API on /api.
// Fails on any console error (test-strategy 10.3).
test('built app loads the login route without console errors', async ({ page }) => {
  const errors: string[] = [];
  // The one expected browser message: the signed-out session probe GET /api/auth/me answers 401 (T-09).
  const expected401 = (m: { text(): string; location(): { url: string } }) =>
    m.text().includes('401') && m.location().url.endsWith('/api/auth/me');
  page.on('console', (m) => { if (m.type() === 'error' && !expected401(m)) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));

  const response = await page.goto('/login');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('main')).toBeVisible(); // T-08 app frame
  expect(errors).toEqual([]);
});

test('health endpoint answers', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ status: 'ok' });
});
