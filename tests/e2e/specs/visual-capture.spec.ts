import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { api, login, noCredentials, stamp } from '../helpers';

// T-27 visual comparison (design.md 10.2, D-52): screenshots of the built app under the same names as the approved
// prototype baselines (docs/02-product-design/screens, `<ID>_<ar|en>_<360|1366>.png`), for a person's side-by-side
// review. Not a gate (tag @visual): it never decides if a difference is right. 360-ar and 1366-en here (D-67); the other
// two combinations by hand. Not captured (cannot be produced on a running app with data, or prototype only):
// SCR-03-empty-state, SCR-04-map-error, GALLERY-components — reviewed by hand.
const OUT = 'visual-out';
// One screen that cannot be opened is recorded and the run goes on (no action may wait for the whole test time).
test.use({ actionTimeout: 15_000, navigationTimeout: 20_000 });
// CR-05 gate (optional): AXE_PATH=<axe.min.js> also runs axe-core (WCAG 2.0 / 2.1 A + AA rules) on every screen and
// records every CSP violation event and console error. axe-core is a test tool from a scratch folder, not a project
// dependency; it is injected with page.evaluate (DevTools protocol), so the app's CSP stays unchanged. Results:
// visual-out/audit_<lang>_<width>.json.
const AXE = process.env.AXE_PATH ? readFileSync(process.env.AXE_PATH, 'utf8') : null;
type Audit = { id: string; axe: { id: string; impact: string | null; nodes: number; targets: string[] }[]; csp: unknown[]; console: string[] };
const watch = async (p: Page, sink: string[]) => {
  await p.addInitScript(() => {
    const w = window as unknown as { __csp: unknown[] };
    w.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      w.__csp.push({ directive: e.violatedDirective, blocked: e.blockedURI, source: e.sourceFile, line: e.lineNumber, sample: e.sample }));
  });
  p.on('console', (m) => { if (m.type() === 'error') sink.push(m.text().slice(0, 300)); });
};
const catalog = (lang: string) =>
  JSON.parse(readFileSync(new URL(`../../../web/src/i18n/${lang}.json`, import.meta.url), 'utf8')) as Record<string, string>;

test('@visual capture the app screens under the baseline names', async ({ page, browser }, info) => {
  test.skip(noCredentials, 'GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD not set');
  test.setTimeout(300_000);
  // VISUAL_LANG=ar|en overrides the project's language: the T-43 review page needs AR / EN at both widths.
  const lang = process.env.VISUAL_LANG ?? (info.project.name.endsWith('ar') ? 'ar' : 'en');
  const width = page.viewportSize()!.width;
  const t = catalog(lang);
  mkdirSync(OUT, { recursive: true });
  const failed: string[] = [];
  const audits: Audit[] = [];
  const consoleErrors: string[] = [];
  const audit = async (p: Page, id: string) => {
    if (!AXE) return;
    await p.evaluate(AXE);
    const axe = await p.evaluate(async () => {
      const a = (window as unknown as { axe: { run: (c: Document, o: object) => Promise<{ violations: { id: string; impact: string | null; nodes: { target: string[] }[] }[] }> } }).axe;
      const r = await a.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
      return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 5).map((n) => n.target.join(' ')) }));
    });
    const csp = await p.evaluate(() => (window as unknown as { __csp?: unknown[] }).__csp ?? []);
    audits.push({ id, axe, csp, console: consoleErrors.splice(0) });
  };
  const shot = async (p: Page, id: string, open: () => Promise<void>) => {
    try {
      await open();
      await p.waitForTimeout(400);                                   // fonts, late layout
      await p.screenshot({ path: `${OUT}/${id}_${lang}_${width}.png`, fullPage: true, animations: 'disabled' });
      await audit(p, id);
    } catch (e) {
      failed.push(`${id}: ${(e as Error).message.split('\n')[0]}`);
    }
  };
  const ready = (p: Page) => p.locator('main h1, h1').first().waitFor();
  const go = async (p: Page, path: string) => { await p.goto(path); await ready(p); };

  // Logged out first.
  const outCtx = await browser.newContext({ viewport: page.viewportSize() ?? undefined });
  const out = await outCtx.newPage();
  await watch(out, consoleErrors);
  await out.addInitScript((l) => localStorage.setItem('geoassets.lang', l), lang);
  await shot(out, 'SCR-01-login', () => go(out, '/login'));
  await outCtx.close();

  await watch(page, consoleErrors);
  // Small, readable data set (each run its own; on a fresh CI database it is all there is).
  await page.addInitScript((l) => localStorage.setItem('geoassets.lang', l), lang);
  await login(page);
  const s = stamp();
  const cat = await api<{ id: number }>(page, 'POST', '/api/categories', { nameAr: `أعمدة الإنارة ${s}`, nameEn: `Street lights ${s}` });
  expect(cat.status).toBe(201);
  const places: [string, string, number, number][] = [
    ['عمود إنارة – طريق الملك فهد', 'GOOD', 24.7136, 46.6753],
    ['عمود إنارة – حي النخيل', 'NEEDS_MAINTENANCE', 24.7550, 46.6300],
    ['Light Pole 12', 'OUT_OF_SERVICE', 21.5433, 39.1728],
    ['عمود إنارة – الكورنيش', 'GOOD', 26.4460, 50.1170],
  ];
  const ids: number[] = [];
  for (const [name, status, latitude, longitude] of places) {
    const r = await api<{ id: number }>(page, 'POST', '/api/assets',
      { name, categoryId: cat.body.id, status, latitude: latitude + Math.random() / 1000, longitude, notes: 'قرب البوابة الشمالية' });
    expect(r.status).toBe(201);
    ids.push(r.body.id);
  }
  const viewerName = `v${stamp()}`;
  const viewerPw = `Vw-${stamp()}-${stamp()}`;
  const viewer = await api<{ id: number }>(page, 'POST', '/api/users',
    { fullName: lang === 'ar' ? 'سارة العتيبي' : 'Sara Alotaibi', username: viewerName, password: viewerPw, role: 'VIEWER' });
  expect(viewer.status).toBe(201);
  const main = page.locator('main');

  await shot(page, 'SCR-02-dashboard', () => go(page, '/'));
  await shot(page, 'SCR-03-asset-list', () => go(page, '/assets'));
  await shot(page, 'SCR-04-asset-map', async () => {
    await go(page, `/assets/map?categoryId=${cat.body.id}`);
    const mk = page.locator('.map-buttons .mk').first();
    await mk.waitFor({ timeout: 30_000 });
    await mk.click();
    await page.locator('.popup').waitFor();
  });
  await shot(page, 'SCR-05-asset-details', () => go(page, `/assets/${ids[0]}`));
  await shot(page, 'DLG-02-delete-asset', async () => {
    await go(page, `/assets/${ids[0]}`);
    await main.getByRole('button', { name: t.del, exact: true }).click();
    await page.getByRole('dialog').waitFor();
  });
  await shot(page, 'SCR-06-asset-form-add', () => go(page, '/assets/new'));
  await shot(page, 'SCR-06-asset-form-errors', async () => {
    await go(page, '/assets/new');
    await main.locator('button[type=submit]').click();
    await page.locator('.err, [role=alert]').first().waitFor();
  });
  await shot(page, 'SCR-06-asset-form-edit', () => go(page, `/assets/${ids[1]}/edit`));
  await shot(page, 'DLG-07-unsaved-changes', async () => {
    await go(page, `/assets/${ids[1]}`);                             // then Edit inside the app, so Back stays in it
    await main.getByRole('link', { name: t.edit, exact: true }).click();
    await page.locator('#f-name').fill('عمود إنارة – حي النخيل 2');
    await page.goBack();                                             // leaving by Back: the same at every width
    await page.getByRole('dialog').waitFor();
  });
  await shot(page, 'DLG-01-nearby-warning', async () => {
    await go(page, '/assets/new');
    await page.locator('#f-name').fill('عمود إنارة – مدخل الحديقة');
    await page.locator('#f-cat').selectOption(String(cat.body.id));
    await page.locator('#f-status').selectOption('GOOD');
    const here = main.getByRole('button', { name: t.setHere });
    await expect(here).toBeEnabled({ timeout: 30_000 });
    await here.click();
    const [lat, lng] = (await page.locator('#loc-coords').innerText()).match(/-?\d+\.\d{6}/g)!.map(Number);
    const near = await api(page, 'POST', '/api/assets',
      { name: 'عمود إنارة – البوابة', categoryId: cat.body.id, status: 'GOOD', latitude: lat + 6 / 111195, longitude: lng });
    expect(near.status).toBe(201);
    await main.locator('button[type=submit]').click();
    await page.getByRole('dialog').waitFor();
  });
  await shot(page, 'SCR-07-categories', () => go(page, '/categories'));
  await shot(page, 'DLG-03-category-form', async () => {
    await go(page, '/categories');
    await main.getByRole('button', { name: t.addCat, exact: true }).click();
    await page.getByRole('dialog').waitFor();
  });
  await shot(page, 'DLG-04-delete-category', async () => {
    await go(page, '/categories');
    await main.getByRole('button', { name: `${t.del} ${lang === 'ar' ? `أعمدة الإنارة ${s}` : `Street lights ${s}`}` }).click();
    await page.getByRole('dialog').waitFor();
  });
  await shot(page, 'SCR-08-users', () => go(page, '/users'));
  await shot(page, 'DLG-05-user-form', async () => {
    await go(page, '/users');
    await main.getByRole('button', { name: t.createUser, exact: true }).click();
    await page.getByRole('dialog').waitFor();
  });
  await shot(page, 'DLG-06-deactivate-user', async () => {
    await go(page, '/users');
    await main.getByRole('button', { name: `${t.deactivate} ${lang === 'ar' ? 'سارة العتيبي' : 'Sara Alotaibi'}` }).first().click();
    await page.getByRole('dialog').waitFor();
  });
  await shot(page, 'SCR-09-asset-not-found', () => go(page, '/assets/99999999'));
  await shot(page, 'SCR-09-page-not-found', () => go(page, '/no-such-page'));

  const vCtx = await browser.newContext({ viewport: page.viewportSize() ?? undefined });
  const v = await vCtx.newPage();
  await watch(v, consoleErrors);
  await v.addInitScript((l) => localStorage.setItem('geoassets.lang', l), lang);
  await login(v, viewerName, viewerPw);
  await shot(v, 'SCR-09-access-denied', () => go(v, '/users'));
  await vCtx.close();
  expect((await api(page, 'POST', `/api/users/${viewer.body.id}/deactivate`)).status).toBe(200);

  if (AXE) writeFileSync(`${OUT}/audit_${lang}_${width}.json`, JSON.stringify(audits, null, 1));
  await info.attach('not captured', { body: failed.join('\n') || 'none', contentType: 'text/plain' });
  expect(failed).toEqual([]);
});
