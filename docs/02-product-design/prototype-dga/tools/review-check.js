// Single-file review copy (review/GeoAssets-prototype-review.html): the same per-view checks as capture.js, on every page
// of tools/pages.json opened as #<page> (map-shell pages at 1440 / 1280 / 960 / 375, others at 1440 / 375): axe-core
// (WCAG 2.0 / 2.1 A + AA), overlaps (the review banner included), horizontal overflow, console errors, plus: zero requests
// outside the file and the banner text fits in the banner. No CSP check: the review copy is not CSP-compliant by design.
// Run: node docs/02-product-design/prototype-dga/tools/review-check.js   (PLAYWRIGHT_PATH, AXE_PATH as for capture.js)
const path = require('path'); const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const DIR = path.resolve(__dirname, '..'); const FILE = 'file:///' + path.join(DIR, 'review/GeoAssets-prototype-review.html').replace(/\\/g, '/');
const AXE = fs.readFileSync(process.env.AXE_PATH, 'utf8'); const SHOTS = path.join(DIR, 'screens/review'); fs.mkdirSync(SHOTS, { recursive: true });
const SAMPLE = ['index', 'scr01-inactive.ar', 'scr04-admin.en', 'scr04-admin.ar', 'scr06-nearby.ar', 'scr08-created.en'];
const pages = JSON.parse(fs.readFileSync(path.join(__dirname, 'pages.json'), 'utf8')).map((p) => ({ key: p.file.slice(0, -5), kind: p.kind }));
(async () => {
  const browser = await chromium.launch(); const report = [];
  const jobs = []; for (const p of pages) for (const width of (p.kind === 'float' ? [1440, 1280, 960, 375] : [1440, 375])) jobs.push([p, width]);
  const run = async ([p, width]) => {
    const page = await browser.newPage({ viewport: { width, height: width < 600 ? 812 : 900 } }); const errors = [], external = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', (e) => errors.push(String(e)));
    page.on('request', (r) => { const u = r.url(); if (!u.startsWith('data:') && u.split('#')[0] !== FILE) external.push(u); });
    await page.goto(`${FILE}#${p.key}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200);
    const rendered = await page.evaluate(() => document.title);
    const banner = await page.evaluate(() => { const b = document.querySelector('.rv-banner'); const r = b.getBoundingClientRect();
      return { visible: r.height > 0 && r.top === 0, fits: b.scrollHeight <= b.clientHeight + 1 }; });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    const overlaps = await page.evaluate((float) => {
      const vis = (e) => { if (!e) return false; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
      const box = (n, e) => [n, e.getBoundingClientRect()];
      let items = []; if (float) items = innerWidth >= 1024 ? [...document.querySelectorAll('.float, .map-msg')].filter(vis).map((e) => box(e.id || e.className, e))
        : [box('bottom sheet', document.querySelector('.sheet'))].concat([...document.querySelectorAll('.map-msg')].filter(vis).map((e) => box('map message', e)));
      const fixed = [['top bar', '.nav'], ['map controls', '.map-controls'], ['map tools', '.map-tools'], ['toast', '#toast-host .toast'], ['review banner', '.rv-banner']]
        .map(([n, s]) => [n, document.querySelector(s)]).filter(([, e]) => vis(e)).map(([n, e]) => box(n, e));
      const all = items.concat(fixed); const hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
      const out = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (hit(all[i][1], all[j][1])) out.push(`${all[i][0]} x ${all[j][0]}`);
      return out; }, p.kind === 'float');
    if (SAMPLE.includes(p.key) && (width === 1440 || width === 375)) await page.screenshot({ path: path.join(SHOTS, `${p.key.replace('.', '_')}_${width}.png`), animations: 'disabled' });
    await page.evaluate(AXE);
    const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }))
      .violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 4).map((n) => n.target.join(' ')) })));
    report.push({ view: `${p.key} @${width}`, title: rendered, banner, overflow, overlaps, external, errors, axe }); await page.close();
    if (overlaps.length || overflow || errors.length || external.length || axe.length || !banner.visible || !banner.fits)
      console.log(p.key, width, JSON.stringify({ banner, overflow, overlaps, external, errors, axe }));
  };
  const queue = jobs.slice(); await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await run(queue.shift()); }));
  report.sort((a, b) => a.view.localeCompare(b.view));
  const sum = { views: report.length, axeViolations: report.reduce((n, r) => n + r.axe.length, 0), viewsWithOverlap: report.filter((r) => r.overlaps.length).length,
    viewsWithOverflow: report.filter((r) => r.overflow).length, externalRequests: report.reduce((n, r) => n + r.external.length, 0),
    viewsWithErrors: report.filter((r) => r.errors.length).length, bannerProblems: report.filter((r) => !r.banner.visible || !r.banner.fits).length,
    fileSizeBytes: fs.statSync(path.join(DIR, 'review/GeoAssets-prototype-review.html')).size };
  fs.writeFileSync(path.join(DIR, 'screens/review-check.json'), JSON.stringify({ summary: sum, views: report }, null, 1));
  console.log(JSON.stringify(sum)); await browser.close();
})();
