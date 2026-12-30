// CR-05 DGA prototype round 1 (new layout DC-10, revision 2 DC-11): screenshots (1440 / 375 px, AR + EN) and an axe-core check (WCAG 2.0 / 2.1 A + AA)
// of every page. axe-core is not a project dependency: pass its path in AXE_PATH (optional). Playwright from the root
// node_modules (PLAYWRIGHT_PATH). Run: node docs/02-product-design/prototype-dga/tools/capture.js
const path = require('path'); const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const DIR = path.resolve(__dirname, '..'); const OUT = path.join(DIR, 'screens'); fs.mkdirSync(OUT, { recursive: true });
const AXE = process.env.AXE_PATH ? fs.readFileSync(process.env.AXE_PATH, 'utf8') : null;
(async () => {
  const browser = await chromium.launch(); const report = [];
  const jobs = []; for (const name of ['login', 'map', 'users', 'components']) for (const lang of ['ar', 'en']) for (const width of (name === 'map' ? [1440, 1280, 960, 375] : [1440, 375])) jobs.push([`${name}.${lang}.html`, `${name}_${lang}_${width}.png`, width]);
  for (const width of [1440, 375]) jobs.push(['logo.html', `logo_${width}.png`, width]);
  for (const [html, file, width] of jobs) {
    const page = await browser.newPage({ viewport: { width, height: width < 600 ? 812 : 900 } }); const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('file:///' + path.join(DIR, html).replace(/\\/g, '/'));
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, file), fullPage: true, animations: 'disabled' });
    // font check skipped: IBM Plex Sans Arabic verified by the user on 2026-12-30 (DC-12). Largest visible text size instead.
    const maxText = await page.evaluate(() => { let m = 0, where = ''; for (const el of document.querySelectorAll('body *')) {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue; const f = parseFloat(cs.fontSize); if (f > m) { m = f; where = el.tagName + '.' + el.className; } } return m + 'px ' + where; });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    // DC-13: no floating panel may overlap another panel, the top bar, the map controls or the map tools
    const overlaps = html.startsWith('map.') ? await page.evaluate(() => {
      const vis = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
      const box = (n, e) => [n, e.getBoundingClientRect()];
      const items = innerWidth >= 1024 ? [...document.querySelectorAll('.float')].filter(vis).map((e) => box(e.id, e)) : [box('bottom sheet', document.querySelector('.sheet'))];
      const all = items.concat([box('top bar', document.querySelector('.nav')), box('map controls', document.querySelector('.map-controls')), box('map tools', document.querySelector('.map-tools'))]);
      const hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
      const out = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (hit(all[i][1], all[j][1])) out.push(`${all[i][0]} x ${all[j][0]}`);
      return out; }) : null;
    let axe = null;
    if (AXE) {
      await page.evaluate(AXE);
      axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }))
        .violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 4).map((n) => n.target.join(' ')) })));
    }
    report.push({ file, maxText, overflow, overlaps, errors, axe }); await page.close();
    console.log(file, 'overlaps', overlaps ? (overlaps.join('; ') || 'none') : '-', 'maxText', maxText, 'overflow', overflow, 'errors', errors.length, 'axe', axe ? axe.map((v) => `${v.impact}:${v.id}(${v.nodes})`).join(' ') || 'none' : 'not run');
  }
  fs.writeFileSync(path.join(OUT, 'capture-report.json'), JSON.stringify(report, null, 1)); await browser.close();
})();
