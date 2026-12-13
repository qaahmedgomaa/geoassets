/*
  GeoAssets — capture the visual approval screenshots (future visual baselines) from the Phase 02 prototype.
  Output: docs/02-product-design/screens/<ID>-<name>_<lang>_<width>.png  (AR + EN, 360 px and 1366 px)

  Run (Playwright for Node must be installed somewhere on the machine; it is not a project dependency):
    node docs/02-product-design/tools/capture-screens.js [path-to-chrome.exe]
  The optional argument is a Chromium executable (used on 2026-12-13: Playwright's cached Chromium 156).
*/
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const ROOT = path.resolve(__dirname, '..');
const URL = 'file:///' + path.join(ROOT, 'prototype', 'index.html').replace(/\\/g, '/');
const OUT = path.join(ROOT, 'screens');
const LANGS = ['ar', 'en'];
const WIDTHS = [360, 1366];

const wait = (page, ms = 450) => page.waitForTimeout(ms);
async function asAdmin(page) { await page.evaluate(() => A.quickLogin('admin')); await wait(page); }
async function asViewer(page) { await page.evaluate(() => A.quickLogin('viewer')); await wait(page); }
async function goto(page, hash) { await page.evaluate(h => go(h), hash); await wait(page); }

// One entry per screen / dialog of design.md (screen IDs) + the component gallery.
const SHOTS = [
  ['SCR-01-login', async p => { await p.evaluate(() => A.logout()); await wait(p); }],
  ['SCR-02-dashboard', async p => { await asAdmin(p); }],
  ['SCR-03-asset-list', async p => { await asAdmin(p); await goto(p, '#/assets/list'); }],
  ['SCR-04-asset-map', async p => { await asAdmin(p); await goto(p, '#/assets/map'); await p.evaluate(() => A.popup(1)); await wait(p, 150); }],
  ['SCR-05-asset-details', async p => { await asAdmin(p); await goto(p, '#/asset/3'); }],
  ['SCR-06-asset-form-add', async p => { await asAdmin(p); await goto(p, '#/new'); }],
  ['SCR-06-asset-form-edit', async p => { await asAdmin(p); await goto(p, '#/edit/1'); }],
  ['SCR-06-asset-form-errors', async p => { await asAdmin(p); await goto(p, '#/new'); await p.evaluate(() => A.saveAsset(false)); await wait(p, 150); }],
  ['SCR-07-categories', async p => { await asAdmin(p); await goto(p, '#/categories'); }],
  ['SCR-08-users', async p => { await asAdmin(p); await goto(p, '#/users'); }],
  ['SCR-09-asset-not-found', async p => { await asAdmin(p); await goto(p, '#/asset/999'); }],
  ['SCR-09-access-denied', async p => { await asViewer(p); await goto(p, '#/users'); }],
  ['SCR-09-page-not-found', async p => { await asAdmin(p); await goto(p, '#/no-such-page'); }],
  ['SCR-03-empty-state', async p => { await asAdmin(p); await p.evaluate(() => A.toggleEmpty()); await wait(p); await goto(p, '#/assets/list'); }],
  ['SCR-04-map-error', async p => { await asAdmin(p); await p.evaluate(() => A.toggleMapErr()); await wait(p); }],
  ['DLG-01-nearby-warning', async p => { await asAdmin(p); await goto(p, '#/new');
      await p.fill('#fn', 'عمود إنارة جديد'); await p.evaluate(() => { A.setF('name', document.getElementById('fn').value); A.setF('status', 'good'); A.demoNear(); });
      await wait(p, 100); await p.evaluate(() => A.saveAsset(false)); await wait(p, 150); }],
  ['DLG-02-delete-asset', async p => { await asAdmin(p); await goto(p, '#/asset/1'); await p.evaluate(() => A.askDelete(1)); await wait(p, 150); }],
  ['DLG-03-category-form', async p => { await asAdmin(p); await goto(p, '#/categories'); await p.evaluate(() => A.catForm(1)); await wait(p, 150); }],
  ['DLG-04-delete-category', async p => { await asAdmin(p); await goto(p, '#/categories'); await p.evaluate(() => A.askDelCat(5)); await wait(p, 150); }],
  ['DLG-05-user-form', async p => { await asAdmin(p); await goto(p, '#/users'); await p.evaluate(() => A.userForm(3)); await wait(p, 150); }],
  ['DLG-06-deactivate-user', async p => { await asAdmin(p); await goto(p, '#/users'); await p.evaluate(() => A.askDeact(3)); await wait(p, 150); }],
  ['DLG-07-unsaved-changes', async p => { await asAdmin(p); await goto(p, '#/edit/1'); await p.evaluate(() => { A.setF('notes', 'x'); });
      await p.evaluate(() => { location.hash = '#/dashboard'; }); await wait(p, 200); }],
  ['GALLERY-components', async p => { await goto(p, '#/gallery'); }],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(process.argv[2] ? { executablePath: process.argv[2] } : {});
  const report = [];
  for (const lang of LANGS) for (const width of WIDTHS) {
    for (const [name, setup] of SHOTS) {
      const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 780 : 900 }, reducedMotion: 'reduce' });
      await ctx.addInitScript(l => { try { localStorage.setItem('geoassets-lang', l); } catch (e) {} }, lang);
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(URL); await wait(page, 200);
      await setup(page);
      const file = `${name}_${lang}_${width}.png`;
      await page.screenshot({ path: path.join(OUT, file), fullPage: true, animations: 'disabled' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      report.push({ file, overflowPx: overflow, errors: errors.length });
      await ctx.close();
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'capture-report.json'), JSON.stringify(report, null, 1));
  const bad = report.filter(r => r.overflowPx > 0 || r.errors);
  console.log(`${report.length} screenshots; ${bad.length} with horizontal overflow or script errors`);
  bad.forEach(b => console.log(' ', b));
})();
