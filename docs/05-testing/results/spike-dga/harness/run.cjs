// CR-05 spike harness: serve the spike build with OUR production CSP, load AR + EN, record CSP violations,
// console errors, external requests, axe results and screenshots. Throwaway code.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PATH);
const DIST = process.argv[2], OUT = process.argv[3], PORT = 5059;
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self' https://tile.openstreetmap.org; worker-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/spike.html';
  const f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404, { 'Content-Security-Policy': CSP }); return res.end('404'); }
  const h = { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' }; if (!process.env.NOCSP) h['Content-Security-Policy'] = CSP;   // NOCSP=1: comparison run only
  res.writeHead(200, h);
  fs.createReadStream(f).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  fs.mkdirSync(OUT, { recursive: true });
  const axeSrc = fs.readFileSync(process.env.AXE_PATH, 'utf8');
  const browser = await chromium.launch();
  const report = { csp: CSP, runs: [] };
  for (const lang of ['ar', 'en']) {
    for (const width of [1366, 360]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, bypassCSP: false });
      const page = await ctx.newPage();
      const run = { lang, width, cspViolations: [], consoleErrors: [], pageErrors: [], external: [], failedRequests: [], localRequests: 0 };
      await page.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push({ directive: e.violatedDirective, blocked: e.blockedURI, sample: (e.sample || '').slice(0, 80), source: (e.sourceFile || '').split('/').pop() + ':' + e.lineNumber })); });
      page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') run.consoleErrors.push(`[${m.type()}] ${m.text().slice(0, 300)}`); });
      page.on('pageerror', e => run.pageErrors.push(String(e).slice(0, 300)));
      page.on('request', r => { const u = new URL(r.url()); if (!['127.0.0.1', 'localhost'].includes(u.hostname) && !u.protocol.startsWith('data') && !u.protocol.startsWith('blob')) run.external.push(r.url()); else run.localRequests++; });
      page.on('requestfailed', r => run.failedRequests.push(`${r.url()} ${r.failure() && r.failure().errorText}`));
      await page.goto(`http://127.0.0.1:${PORT}/spike.html?lang=${lang}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);
      run.cspViolations = await page.evaluate(() => window.__csp);
      run.dir = await page.evaluate(() => document.documentElement.dir);
      run.headStyles = await page.evaluate(() => [...document.head.querySelectorAll('style')].map(st => (st.getAttribute('sty-id') || st.id || st.dataset.styles !== undefined ? 'data-styles ' : '') + (st.textContent || '').replace(/\s+/g,' ').slice(0, 140)));
      // which custom elements are defined and rendered something (shadow root or children)
      run.components = await page.evaluate(() => [...document.querySelectorAll('section[data-c]')].map(s => {
        const el = s.querySelector('*'); const r = el ? el.getBoundingClientRect() : { width: 0, height: 0 };
        return { c: s.dataset.c, tag: el && el.tagName.toLowerCase(), defined: !!(el && customElements.get(el.tagName.toLowerCase())), shadow: !!(el && el.shadowRoot), size: `${Math.round(r.width)}x${Math.round(r.height)}` };
      }));
      // styles: how the components got their CSS
      run.styleInfo = await page.evaluate(() => {
        const els = [...document.querySelectorAll('*')].filter(e => e.shadowRoot);
        const adopted = els.filter(e => e.shadowRoot.adoptedStyleSheets && e.shadowRoot.adoptedStyleSheets.length).length;
        const styleTagsInShadow = els.reduce((n, e) => n + e.shadowRoot.querySelectorAll('style').length, 0);
        const styleAttrs = document.querySelectorAll('[style]').length + els.reduce((n, e) => n + e.shadowRoot.querySelectorAll('[style]').length, 0);
        return { shadowHosts: els.length, withAdoptedSheets: adopted, styleTagsInShadow, headStyleTags: document.head.querySelectorAll('style').length, elementsWithStyleAttr: styleAttrs };
      });
      await page.addScriptTag({ url: '/__axe.js' })   // same-origin file: allowed by the CSP (harness only, not part of the package).catch(e => run.axeInjectError = String(e).slice(0, 200));
      if (!run.axeInjectError) {
        const ax = await page.evaluate(async () => { const r = await window.axe.run(document, { resultTypes: ['violations'] }); return r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })); });
        run.axe = ax;
      }
      await page.screenshot({ path: path.join(OUT, `spike_${lang}_${width}.png`), fullPage: true });
      report.runs.push(run); await ctx.close();
    }
  }
  await browser.close(); server.close();
  fs.writeFileSync(path.join(OUT, 'spike-report.json'), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report.runs.map(r => ({ lang: r.lang, width: r.width, dir: r.dir, csp: r.cspViolations.length, ext: r.external.length, consoleErr: r.consoleErrors.length, pageErr: r.pageErrors.length, axeInjectError: r.axeInjectError, axe: (r.axe || []).map(v => v.impact + ':' + v.id + '(' + v.nodes + ')').join(' ') })), null, 1));
})().catch(e => { console.error(e); process.exit(1); });
