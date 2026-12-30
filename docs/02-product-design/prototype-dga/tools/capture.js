// CR-05 DGA prototype round 3 (D-127): screenshots and checks of every page listed in tools/pages.json (written by
// build.py), AR + EN, at the views of check-lib.js (app screens 1440 x 900, 1366 x 660, 960 x 900, 375 x 812).
// Per view: axe-core (WCAG 2.0 / 2.1 A + AA), layout check (no overlap between the top bar, panel, popup, map message,
// map controls, attribution, toast; no page scroll and nothing cut off on app screens), horizontal overflow, largest
// visible text size, console errors.
// axe-core is not a project dependency: pass its path in AXE_PATH. Playwright from the root node_modules (PLAYWRIGHT_PATH).
// Run: node docs/02-product-design/prototype-dga/tools/capture.js   (ONLY=scr04 limits the run to page names starting so)
const path = require('path'); const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const { VIEWS, viewName, layoutCheck } = require('./check-lib');
const DIR = path.resolve(__dirname, '..'); const OUT = path.join(DIR, 'screens'); fs.mkdirSync(OUT, { recursive: true });
const AXE = process.env.AXE_PATH ? fs.readFileSync(process.env.AXE_PATH, 'utf8') : null;
const pages = JSON.parse(fs.readFileSync(path.join(__dirname, 'pages.json'), 'utf8')).filter((p) => !process.env.ONLY || p.file.startsWith(process.env.ONLY));
(async () => {
  const browser = await chromium.launch(); const report = [];
  const jobs = []; for (const p of pages) for (const [w, h] of VIEWS[p.kind])
    jobs.push([p, `${p.file.replace(/\.html$/, '').replace(/\.(ar|en)$/, '_$1')}_${viewName(w, h)}.png`, w, h]);
  const run = async ([p, file, width, height]) => {
    const page = await browser.newPage({ viewport: { width, height } }); const errors = [];
    page.on('console', (m) => { if (m.type() === 'error' && !/CORS|net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('file:///' + path.join(DIR, p.file).replace(/\\/g, '/'));
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(900); // the status bar grows once on load
    await page.screenshot({ path: path.join(OUT, file), fullPage: p.kind === 'page', animations: 'disabled' });
    const maxText = await page.evaluate(() => { let m = 0, where = ''; for (const el of document.querySelectorAll('body *')) {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue; const f = parseFloat(cs.fontSize); if (f > m) { m = f; where = el.tagName + '.' + el.className; } } return m + 'px ' + where; });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    const lay = p.kind === 'page' ? null : await page.evaluate(layoutCheck);
    let axe = null;
    if (AXE) {
      await page.evaluate(AXE);
      axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }))
        .violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 4).map((n) => n.target.join(' ')) })));
    }
    const overlaps = lay ? lay.overlaps : null, pageScroll = lay ? lay.pageScroll : false, clipped = lay ? lay.clipped : [];
    report.push({ file, page: p.file, width, height, maxText, overflow, pageScroll, clipped, overlaps, errors, axe }); await page.close();
    const bad = (overlaps && overlaps.length) || overflow || pageScroll || clipped.length || errors.length || (axe && axe.length);
    if (bad || process.env.VERBOSE) console.log(file, 'overlaps', overlaps ? (overlaps.join('; ') || 'none') : '-', 'scroll', pageScroll, 'clipped', clipped.join(',') || 'none',
      'maxText', maxText, 'overflow', overflow, 'errors', errors.join(' | ') || 0,
      'axe', axe ? axe.map((v) => `${v.impact}:${v.id}(${v.nodes}) ${v.targets.join(', ')}`).join(' ') || 'none' : 'not run');
  };
  const queue = jobs.slice(); await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await run(queue.shift()); }));
  report.sort((a, b) => a.file.localeCompare(b.file));
  const sum = { views: report.length, axeViolations: report.reduce((n, r) => n + (r.axe ? r.axe.length : 0), 0),
    viewsWithOverlap: report.filter((r) => r.overlaps && r.overlaps.length).length, viewsWithPageScroll: report.filter((r) => r.pageScroll).length,
    viewsClipped: report.filter((r) => r.clipped.length).length, viewsWithOverflow: report.filter((r) => r.overflow).length,
    viewsWithErrors: report.filter((r) => r.errors.length).length,
    views1366x660and1440x900: report.filter((r) => (r.width === 1366 && r.height === 660) || (r.width === 1440 && r.height === 900)).length,
    maxText: Math.max(...report.filter((r) => !/^logo|^index/.test(r.file)).map((r) => parseFloat(r.maxText))) + 'px (app pages)' };
  if (!process.env.ONLY) fs.writeFileSync(path.join(OUT, 'capture-report.json'), JSON.stringify({ summary: sum, views: report }, null, 1));
  console.log(JSON.stringify(sum)); await browser.close();
})();
