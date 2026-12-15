import { expect, test } from '@playwright/test';
import { api, login, noCredentials, seedAssets, stamp } from '../helpers';

// TC-64 (T-23, Refs #38; runs in CI from T-27): BR-12, REQ-AST-01 AC5, REQ-AST-05 AC6, REQ-MAP-04 AC2, REQ-CAT-01 AC2,
// REQ-USR-03 AC4 — a Viewer sees no Add / Edit / Delete / Users; /users and /assets/new show "Access denied"; the map
// popup has "View details" and no Edit / Delete. The Admin creates the Viewer (random password, this run only).
test('TC-64 Viewer: read only; /users and /assets/new denied; map popup without Edit / Delete', async ({ page, browser }) => {
  test.skip(noCredentials, 'GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD not set (CI set-up in T-27)');
  await login(page);
  const tag = `TC64 ${stamp()}`;
  const { ids } = await seedAssets(page, tag, ['NEEDS_MAINTENANCE']);
  const username = `v${stamp()}`;
  const password = `Vw-${stamp()}-${stamp()}`;
  const created = await api(page, 'POST', '/api/users', { fullName: `Viewer ${tag}`, username, password, role: 'VIEWER' });
  expect(created.status).toBe(201);

  const ctx = await browser.newContext({ viewport: page.viewportSize() ?? undefined });
  const viewer = await ctx.newPage();
  await login(viewer, username, password);
  await expect(viewer.getByRole('link', { name: 'Users' })).toHaveCount(0);
  await expect(viewer.getByRole('link', { name: 'Add asset' })).toHaveCount(0);

  for (const path of ['/users', '/assets/new', `/assets/${ids[0]}/edit`]) {
    await viewer.goto(path);
    await expect(viewer.getByText('You do not have permission to open this page.')).toBeVisible();
  }

  await viewer.goto(`/assets/${ids[0]}`);
  await expect(viewer.getByRole('heading', { name: `${tag} asset 1` })).toBeVisible();
  await expect(viewer.getByRole('button', { name: /^(Edit|Delete)$/ })).toHaveCount(0);
  await expect(viewer.getByRole('link', { name: /^(Edit|Delete)$/ })).toHaveCount(0);

  // Map: the one matching asset is a single marker; Enter opens the popup.
  await viewer.goto(`/assets/map?q=${encodeURIComponent(tag)}`);
  await expect(viewer.getByText(/^1 assets?$/)).toBeVisible();          // catalog text "{n} assets" (see the T-23 note)
  await expect(viewer.getByRole('link', { name: 'Add asset' })).toHaveCount(0);
  const marker = viewer.locator('.map-buttons .mk').first();
  await expect(marker).toHaveAttribute('aria-label', /^GA-\d{6} — Needs maintenance$/, { timeout: 30_000 });
  await marker.focus();
  await viewer.keyboard.press('Enter');
  const popup = viewer.getByRole('dialog');
  await expect(popup.getByText(`${tag} asset 1`)).toBeVisible();
  await expect(popup.getByText('No image')).toBeVisible();
  await expect(popup.getByRole('link', { name: 'View details' })).toBeVisible();
  await expect(popup.getByRole('button', { name: /edit|delete/i })).toHaveCount(0);
  await expect(popup.getByRole('link', { name: /edit|delete/i })).toHaveCount(0);
  await viewer.keyboard.press('Escape');
  await expect(popup).toHaveCount(0);
  await ctx.close();

  // Leave no usable account behind.
  const id = (created.body as { id: number }).id;
  expect((await api(page, 'POST', `/api/users/${id}/deactivate`)).status).toBe(200);
});
