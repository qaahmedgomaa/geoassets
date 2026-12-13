/*
  GeoAssets — automated accessibility and functional checks of the Phase 02 prototype (WCAG 2.1 AA basics, Step 5).
  No extra library: Playwright only. Results: docs/02-product-design/tools/check-report.json + console summary.
  Run: node docs/02-product-design/tools/check-prototype.js [path-to-chrome.exe]
  These checks support, and do not replace, the manual heuristic and accessibility review in review-findings.md.
*/
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const URL = 'file:///' + path.resolve(__dirname, '..', 'prototype', 'index.html').replace(/\\/g, '/');
const ROUTES = ['#/dashboard', '#/assets/list', '#/assets/map', '#/asset/3', '#/new', '#/edit/1', '#/categories', '#/users', '#/asset/999', '#/no-such-page'];
const results = [];
const rec = (id, check, pass, detail = '') => results.push({ id, check, pass, detail });

// Runs inside the page: labels, names, alt text, contrast of every visible text element.
function audit() {
  const vis = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const out = { unlabeled: [], unnamed: [], noAlt: [], lowContrast: [], smallTargets: [] };
  document.querySelectorAll('#app input:not([type=file]), #app select, #app textarea, #dialog-root input, #dialog-root select, #dialog-root textarea').forEach(e => {
    if (!vis(e)) return;
    const ok = (e.id && document.querySelector(`label[for="${e.id}"]`)) || e.getAttribute('aria-label') || e.closest('label');
    if (!ok) out.unlabeled.push(e.outerHTML.slice(0, 80));
  });
  document.querySelectorAll('#app button, #dialog-root button, #app a[href]').forEach(e => {
    if (!vis(e)) return;
    if (!(e.textContent.trim() || e.getAttribute('aria-label'))) out.unnamed.push(e.outerHTML.slice(0, 80));
    const r = e.getBoundingClientRect();
    const inline = e.tagName === 'A' && !e.classList.contains('btn') && getComputedStyle(e).display === 'inline';
    if (!inline && (r.height < 44 || r.width < 24) && !e.classList.contains('mk') && !e.closest('.skip')) out.smallTargets.push(`${e.tagName} "${e.textContent.trim().slice(0, 30)}" ${Math.round(r.width)}×${Math.round(r.height)}`);
  });
  document.querySelectorAll('#app img').forEach(e => { if (!e.hasAttribute('alt')) out.noAlt.push(e.outerHTML.slice(0, 80)); });
  const rgb = s => (s.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const bgOf = e => { for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length >= 3 && (c.length < 4 || c[3] > 0.9)) return c; if (getComputedStyle(n).backgroundImage !== 'none') return null; } return [255, 255, 255]; };
  document.querySelectorAll('#app *, #dialog-root *').forEach(e => {
    if (!vis(e) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
    if (e.closest('button:disabled') || e.matches(':disabled')) return;               // disabled controls are exempt (WCAG 1.4.3)
    const bg = bgOf(e); if (!bg) return;                                              // text on the map placeholder pattern: checked by hand
    const fg = rgb(getComputedStyle(e).color); const L1 = lum(fg), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(getComputedStyle(e).fontSize), bold = +getComputedStyle(e).fontWeight >= 700;
    const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
    if (ratio < need) out.lowContrast.push(`${e.tagName}.${e.className} "${e.textContent.trim().slice(0, 25)}" ${ratio.toFixed(2)}:1`);
  });
  return out;
}

(async () => {
  const browser = await chromium.launch(process.argv[2] ? { executablePath: process.argv[2] } : {});
  for (const lang of ['ar', 'en']) for (const width of [320, 360, 1366]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 } });
    await ctx.addInitScript(l => localStorage.setItem('geoassets-lang', l), lang);
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(URL); await page.waitForTimeout(200);
    const tag = `${lang}/${width}`;
    // A1 login screen
    let a = await page.evaluate(audit);
    rec('A1', `Login labels, names, contrast (${tag})`, !a.unlabeled.length && !a.unnamed.length && !a.lowContrast.length, JSON.stringify(a));
    const html = await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir]);
    rec('A2', `lang/dir on <html> (${tag})`, html[0] === lang && html[1] === (lang === 'ar' ? 'rtl' : 'ltr'), html.join('/'));
    await page.evaluate(() => A.quickLogin('admin')); await page.waitForTimeout(450);
    const titles = new Set();
    for (const r of ROUTES) {
      await page.evaluate(h => go(h), r); await page.waitForTimeout(450);
      a = await page.evaluate(audit);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      titles.add(await page.title());
      rec('A3', `${r} labels + accessible names + alt (${tag})`, !a.unlabeled.length && !a.unnamed.length && !a.noAlt.length, JSON.stringify({ u: a.unlabeled, n: a.unnamed, i: a.noAlt }));
      rec('A4', `${r} text contrast ≥ 4.5:1 / 3:1 large (${tag})`, !a.lowContrast.length, a.lowContrast.join(' | '));
      rec('A5', `${r} no horizontal scroll (${tag})`, over <= 0, `${over}px`);
      if (width === 360) rec('A6', `${r} touch targets ≥ 44 px high (${tag})`, !a.smallTargets.length, a.smallTargets.join(' | '));
    }
    rec('A7', `Each screen has its own page title (${tag})`, titles.size === ROUTES.length, [...titles].join(' | '));
    if (width !== 1366) { await ctx.close(); continue; }
    // Keyboard and focus checks (desktop)
    await page.evaluate(() => go('#/assets/list')); await page.waitForTimeout(450);
    if (await page.locator('.rowlink').count()) { await page.focus('.rowlink'); await page.keyboard.press('Enter'); await page.waitForTimeout(200); }
    rec('K1', `Asset list row opens by keyboard (Enter on the row link) (${lang})`, (await page.evaluate(() => location.hash)).startsWith('#/asset/'));
    await page.evaluate(() => go('#/asset/1')); await page.waitForTimeout(300);
    await page.focus('.btn.danger'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
    const f1 = await page.evaluate(() => document.activeElement.textContent.trim());
    rec('K2', `Delete dialog: focus starts on the safe button (${lang})`, f1 === (lang === 'ar' ? 'إلغاء' : 'Cancel'), f1);
    for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
    rec('K3', `Dialog keeps Tab focus inside (${lang})`, await page.evaluate(() => !!document.activeElement.closest('.dialog')));
    await page.keyboard.press('Escape'); await page.waitForTimeout(150);
    const back = await page.evaluate(() => document.activeElement.getAttribute('onclick'));
    rec('K4', `Esc closes the dialog and focus returns to the opener (${lang})`, back === 'A.askDelete(1)', String(back));
    await page.evaluate(() => go('#/new')); await page.waitForTimeout(300);
    await page.click('button[type=submit]'); await page.waitForTimeout(700);
    const e1 = await page.evaluate(() => { const a = document.activeElement; const d = a.getAttribute('aria-describedby'); return [a.id, a.getAttribute('aria-invalid'), !!(d && document.getElementById(d))]; });
    rec('K5', `Form errors: focus on first wrong field, aria-invalid, error linked (${lang})`, e1[0] === 'fn' && e1[1] === 'true' && e1[2], e1.join(','));
    rec('K6', `F-11 controls carry the Could tag (${lang})`, (await page.locator('.could').count()) === 2);
    await page.evaluate(() => go('#/gallery')); await page.waitForTimeout(300);
    rec('G1', `Gallery shows 37 catalog components (${lang})`, (await page.locator('.gal section.cmp[id^=c-C-]').count()) === 37);
    rec('E1', `No script errors (${lang}/${width})`, errs.length === 0, errs.join(' | '));
    await ctx.close();
  }
  await browser.close();
  const fail = results.filter(r => !r.pass);
  fs.writeFileSync(path.join(__dirname, 'check-report.json'), JSON.stringify({ date: new Date().toISOString().slice(0, 10), total: results.length, failed: fail.length, results }, null, 1));
  console.log(`${results.length} checks, ${fail.length} failed`);
  fail.forEach(f => console.log(' FAIL', f.id, f.check, '→', f.detail.slice(0, 400)));
})();
