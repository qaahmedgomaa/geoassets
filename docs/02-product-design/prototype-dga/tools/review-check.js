// Single-file review copy (review/GeoAssets-prototype-review.html), round 3 (D-127): the same per-view checks as
// capture.js on every page of tools/pages.json opened as #<page>, at the views of check-lib.js (app screens 1440 x 900,
// 1366 x 660, 960 x 900, 375 x 812): axe-core (WCAG 2.0 / 2.1 A + AA), layout (overlaps incl. the review banner, no page
// scroll, nothing cut off), horizontal overflow, console errors, plus: zero requests outside the file and the banner
// text fits in the banner. No CSP check: the review copy is not CSP-compliant by design.
// Run: node docs/02-product-design/prototype-dga/tools/review-check.js   (PLAYWRIGHT_PATH, AXE_PATH as for capture.js)
const path = require('path'); const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const { VIEWS, viewName, layoutCheck } = require('./check-lib');
const DIR = path.resolve(__dirname, '..'); const FILE = 'file:///' + path.join(DIR, 'review/GeoAssets-prototype-review.html').replace(/\\/g, '/');
const AXE = fs.readFileSync(process.env.AXE_PATH, 'utf8'); const SHOTS = path.join(DIR, 'screens/review'); fs.mkdirSync(SHOTS, { recursive: true });
const SAMPLE = ['index', 'scr01-inactive.ar', 'scr02-default.en', 'scr02-default.ar', 'scr03-admin.ar', 'scr06-nearby.ar', 'scr08-created.en'];
const pages = JSON.parse(fs.readFileSync(path.join(__dirname, 'pages.json'), 'utf8')).map((p) => ({ key: p.file.slice(0, -5), kind: p.kind }));
(async () => {
  const browser = await chromium.launch(); const report = [];
  const jobs = []; for (const p of pages) for (const [w, h] of VIEWS[p.kind]) jobs.push([p, w, h]);
  const run = async ([p, width, height]) => {
    const page = await browser.newPage({ viewport: { width, height } }); const errors = [], external = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', (e) => errors.push(String(e)));
    page.on('request', (r) => { const u = r.url(); if (!u.startsWith('data:') && u.split('#')[0] !== FILE) external.push(u); });
    await page.goto(`${FILE}#${p.key}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800);
    const rendered = await page.evaluate(() => document.title);
    const banner = await page.evaluate(() => { const b = document.querySelector('.rv-banner'); const r = b.getBoundingClientRect();
      return { visible: r.height > 0 && r.top === 0, fits: b.scrollHeight <= b.clientHeight + 1 }; });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    const lay = p.kind === 'page' ? { overlaps: [], pageScroll: false, clipped: [] } : await page.evaluate(layoutCheck);
    if (SAMPLE.includes(p.key) && [1440, 1366, 375].includes(width)) await page.screenshot({ path: path.join(SHOTS, `${p.key.replace('.', '_')}_${viewName(width, height)}.png`), animations: 'disabled' });
    await page.evaluate(AXE);
    const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }))
      .violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 4).map((n) => n.target.join(' ')) })));
    report.push({ view: `${p.key} @${width}x${height}`, title: rendered, banner, overflow, ...lay, external, errors, axe }); await page.close();
    if (lay.overlaps.length || lay.pageScroll || lay.clipped.length || overflow || errors.length || external.length || axe.length || !banner.visible || !banner.fits)
      console.log(p.key, width, height, JSON.stringify({ banner, overflow, lay, external, errors, axe }));
  };
  const queue = jobs.slice(); await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await run(queue.shift()); }));
  report.sort((a, b) => a.view.localeCompare(b.view));
  const sum = { views: report.length, axeViolations: report.reduce((n, r) => n + r.axe.length, 0), viewsWithOverlap: report.filter((r) => r.overlaps.length).length,
    viewsWithPageScroll: report.filter((r) => r.pageScroll).length, viewsClipped: report.filter((r) => r.clipped.length).length,
    viewsWithOverflow: report.filter((r) => r.overflow).length, externalRequests: report.reduce((n, r) => n + r.external.length, 0),
    viewsWithErrors: report.filter((r) => r.errors.length).length, bannerProblems: report.filter((r) => !r.banner.visible || !r.banner.fits).length,
    fileSizeBytes: fs.statSync(path.join(DIR, 'review/GeoAssets-prototype-review.html')).size };
  fs.writeFileSync(path.join(DIR, 'screens/review-check.json'), JSON.stringify({ summary: sum, views: report }, null, 1));
  console.log(JSON.stringify(sum)); await browser.close();
})();
