// CR-05 DGA prototype round 2 (D-126): screenshots and checks of every page listed in tools/pages.json (written by build.py).
// Map-shell pages at 1440 / 1280 / 960 / 375 px, other pages at 1440 / 375 px; AR + EN. Per view: axe-core (WCAG 2.0 /
// 2.1 A + AA), overlap check (no floating panel over another panel, the top bar, the map controls, the map tools or the
// toast), horizontal overflow, largest visible text size, console errors.
// axe-core is not a project dependency: pass its path in AXE_PATH. Playwright from the root node_modules (PLAYWRIGHT_PATH).
// Run: node docs/02-product-design/prototype-dga/tools/capture.js   (ONLY=scr04 limits the run to page names starting so)
const path = require('path'); const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const DIR = path.resolve(__dirname, '..'); const OUT = path.join(DIR, 'screens'); fs.mkdirSync(OUT, { recursive: true });
const AXE = process.env.AXE_PATH ? fs.readFileSync(process.env.AXE_PATH, 'utf8') : null;
const pages = JSON.parse(fs.readFileSync(path.join(__dirname, 'pages.json'), 'utf8')).filter((p) => !process.env.ONLY || p.file.startsWith(process.env.ONLY));
(async () => {
  const browser = await chromium.launch(); const report = [];
  const jobs = []; for (const p of pages) for (const width of (p.kind === 'float' ? [1440, 1280, 960, 375] : [1440, 375]))
    jobs.push([p, `${p.file.replace(/\.html$/, '').replace(/\.(ar|en)$/, '_$1')}_${width}.png`, width]);
  const run = async ([p, file, width]) => {
    const page = await browser.newPage({ viewport: { width, height: width < 600 ? 812 : 900 } }); const errors = [];
    page.on('console', (m) => { if (m.type() === 'error' && !/CORS|net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('file:///' + path.join(DIR, p.file).replace(/\\/g, '/'));
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT, file), fullPage: p.kind !== 'float', animations: 'disabled' });
    const maxText = await page.evaluate(() => { let m = 0, where = ''; for (const el of document.querySelectorAll('body *')) {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue; const f = parseFloat(cs.fontSize); if (f > m) { m = f; where = el.tagName + '.' + el.className; } } return m + 'px ' + where; });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    const overlaps = p.kind === 'float' ? await page.evaluate(() => {
      const vis = (e) => { if (!e) return false; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
      const box = (n, e) => [n, e.getBoundingClientRect()];
      const items = innerWidth >= 1024 ? [...document.querySelectorAll('.float, .map-msg')].filter(vis).map((e) => box(e.id || e.className, e))
        : [box('bottom sheet', document.querySelector('.sheet'))].concat([...document.querySelectorAll('.map-msg')].filter(vis).map((e) => box('map message', e)));
      const fixed = [['top bar', '.nav'], ['map controls', '.map-controls'], ['map tools', '.map-tools'], ['toast', '#toast-host .toast']]
        .map(([n, s]) => [n, document.querySelector(s)]).filter(([, e]) => vis(e)).map(([n, e]) => box(n, e));
      const all = items.concat(fixed);
      const hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
      const out = []; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (i < items.length && hit(all[i][1], all[j][1])) out.push(`${all[i][0]} x ${all[j][0]}`);
      return out; }) : null;
    let axe = null;
    if (AXE) {
      await page.evaluate(AXE);
      axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }))
        .violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 4).map((n) => n.target.join(' ')) })));
    }
    report.push({ file, page: p.file, width, maxText, overflow, overlaps, errors, axe }); await page.close();
    const bad = (overlaps && overlaps.length) || overflow || errors.length || (axe && axe.length);
    if (bad || process.env.VERBOSE) console.log(file, 'overlaps', overlaps ? (overlaps.join('; ') || 'none') : '-', 'maxText', maxText, 'overflow', overflow,
      'errors', errors.join(' | ') || 0, 'axe', axe ? axe.map((v) => `${v.impact}:${v.id}(${v.nodes}) ${v.targets.join(', ')}`).join(' ') || 'none' : 'not run');
  };
  const queue = jobs.slice(); await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await run(queue.shift()); }));
  report.sort((a, b) => a.file.localeCompare(b.file));
  const sum = { views: report.length, axeViolations: report.reduce((n, r) => n + (r.axe ? r.axe.length : 0), 0),
    viewsWithOverlap: report.filter((r) => r.overlaps && r.overlaps.length).length, viewsWithOverflow: report.filter((r) => r.overflow).length,
    viewsWithErrors: report.filter((r) => r.errors.length).length, maxText: Math.max(...report.filter((r) => !/^logo|^index/.test(r.file)).map((r) => parseFloat(r.maxText))) + 'px (app pages)' };
  if (!process.env.ONLY) fs.writeFileSync(path.join(OUT, 'capture-report.json'), JSON.stringify({ summary: sum, views: report }, null, 1));
  console.log(JSON.stringify(sum)); await browser.close();
})();
