// CR-05 prototype (DC-13): serves this folder with the production CSP header on 127.0.0.1:5057 and tests drag (pointer + keyboard), clamping, sessionStorage, Reset layout, Hide / Show panels, animated collapse, reduced motion, 375 px and CSP violations.
// Run: node tools/behaviour.js <path to playwright> <path to this prototype folder>
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require(process.argv[2]); const ROOT = process.argv[3];
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self' https://tile.openstreetmap.org; worker-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Content-Security-Policy': CSP }); r.end(d); }); }).listen(5057, '127.0.0.1');
const out = []; const ok = (name, cond, extra = '') => out.push(`${cond ? 'PASS' : 'FAIL'} ${name} ${extra}`);
(async () => {
  const b = await chromium.launch(); let csp = 0;
  for (const lang of ['en', 'ar']) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
    p.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) csp++; });
    await p.addInitScript(() => { window.__v = 0; document.addEventListener('securitypolicyviolation', () => window.__v++); });
    await p.goto(`http://127.0.0.1:5057/map.${lang}.html`); await p.waitForTimeout(300);
    const box = async (id) => p.evaluate((i) => { const r = document.getElementById(i).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, id);
    const h = async (id) => (await p.locator(`[data-drag="${id}"]`).boundingBox());
    // pointer drag
    const sx = lang === 'ar' ? -1 : 1; // towards the middle of the map
    let bk0 = await box('p-kpi'), hb = await h('p-kpi'); await p.mouse.move(hb.x + 10, hb.y + 10); await p.mouse.down(); await p.mouse.move(hb.x + 10 - sx * 3000, hb.y + 3000, { steps: 6 }); await p.mouse.up();
    let bk = await box('p-kpi'); ok(`${lang} clamp KPI strip inside map area`, bk.l >= -0.5 && bk.r <= 1440.5 && bk.b <= 900.5 && Math.abs(bk.b - 900) < 1, `l ${bk.l} r ${bk.r} b ${bk.b}`);
    let b0 = await box('p-filters'); hb = await h('p-filters');
    await p.mouse.move(hb.x + 10, hb.y + 10); await p.mouse.down(); await p.mouse.move(hb.x + 10 + sx * 300, hb.y + 210, { steps: 8 }); await p.mouse.up();
    let b1 = await box('p-filters'); ok(`${lang} drag filters 300 towards the map, 200 down`, Math.round(b1.l - b0.l) === sx * 300 && Math.round(b1.t - b0.t) === 200, `moved ${Math.round(b1.l - b0.l)},${Math.round(b1.t - b0.t)}`);
    // clamp: drag details far up and far out
    hb = await h('p-details'); await p.mouse.move(hb.x + 10, hb.y + 10); await p.mouse.down(); await p.mouse.move(hb.x + 10 + sx * 3000, hb.y - 3000, { steps: 6 }); await p.mouse.up();
    let bd = await box('p-details'); ok(`${lang} clamp details inside map area (not under the top bar)`, Math.abs(bd.t - 56) < 1 && bd.l >= -0.5 && bd.r <= 1440.5, `top ${bd.t} l ${bd.l} r ${bd.r}`);
    // keyboard
    b0 = await box('p-list'); await p.focus('[data-drag="p-list"]'); for (let i = 0; i < 3; i++) await p.keyboard.press(lang === 'ar' ? 'ArrowLeft' : 'ArrowRight'); await p.keyboard.press('Shift+ArrowDown');
    b1 = await box('p-list'); ok(`${lang} keyboard move list (3 x 16 towards the map, 64 down)`, Math.round(b1.l - b0.l) === sx * 48 && Math.round(b1.t - b0.t) === 64, `${Math.round(b1.l - b0.l)},${Math.round(b1.t - b0.t)}`);
    const styleAttr = await p.evaluate(() => [...document.querySelectorAll('.float')].map((e) => e.style.transform).filter(Boolean).length);
    ok(`${lang} moved with style.transform`, styleAttr === 4, `${styleAttr} panels have a transform`);
    // session storage + reload
    const saved = await p.evaluate(() => sessionStorage.getItem('ga-proto-panels'));
    await p.reload(); await p.waitForTimeout(300); const b2 = await box('p-list');
    ok(`${lang} positions kept after reload (sessionStorage)`, Math.abs(b2.l - b1.l) < 1 && Math.abs(b2.t - b1.t) < 1, saved ? 'saved' : 'not saved');
    // reset
    await p.click('#reset-layout'); const tr = await p.evaluate(() => [...document.querySelectorAll('.float')].map((e) => e.style.transform).join(''));
    ok(`${lang} reset layout`, tr === '', tr || 'all cleared');
    // toggle hide / show
    await p.click('#toggle-panels'); await p.waitForTimeout(350);
    const st = await p.evaluate(() => ({ pressed: document.getElementById('toggle-panels').getAttribute('aria-pressed'), label: document.querySelector('#toggle-panels span').textContent, vis: [...document.querySelectorAll('.float')].map((e) => getComputedStyle(e).visibility) }));
    ok(`${lang} hide panels`, st.pressed === 'true' && st.vis.every((v) => v === 'hidden'), `${st.label} / ${st.vis.join(',')}`);
    await p.keyboard.press('Tab'); const foc = await p.evaluate(() => document.activeElement.closest('.float') ? 'inside hidden panel' : document.activeElement.id || document.activeElement.className);
    ok(`${lang} hidden panels not focusable`, foc !== 'inside hidden panel', `next focus: ${foc}`);
    await p.focus('#toggle-panels'); await p.keyboard.press('Enter'); await p.waitForTimeout(350);
    const st2 = await p.evaluate(() => ({ pressed: document.getElementById('toggle-panels').getAttribute('aria-pressed'), label: document.querySelector('#toggle-panels span').textContent, vis: [...document.querySelectorAll('.float')].map((e) => getComputedStyle(e).visibility) }));
    ok(`${lang} show panels (keyboard)`, st2.pressed === 'false' && st2.vis.every((v) => v === 'visible'), st2.label);
    // animated collapse
    await p.click('[aria-controls=b-list]'); const mid = await p.evaluate(() => document.getElementById('b-list').hidden); await p.waitForTimeout(300);
    const after = await p.evaluate(() => document.getElementById('b-list').hidden); ok(`${lang} collapse animates then hides`, mid === false && after === true);
    csp += await p.evaluate(() => window.__v); await ctx.close();
  }
  // reduced motion
  const rc = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const rp = await rc.newPage(); await rp.goto('http://127.0.0.1:5057/map.en.html');
  await rp.click('[aria-controls=b-list]'); const inst = await rp.evaluate(() => document.getElementById('b-list').hidden);
  const tdur = await rp.evaluate(() => getComputedStyle(document.getElementById('p-list')).transitionDuration);
  ok('reduced motion: collapse instant, no transition', inst === true && /^0s(, 0s)*$/.test(tdur), tdur); await rc.close();
  // 375: no drag, toggle works
  const mc = await b.newContext({ viewport: { width: 375, height: 812 } }); const mp = await mc.newPage(); await mp.goto('http://127.0.0.1:5057/map.ar.html');
  const hv = await mp.locator('[data-drag="p-list"]').isVisible(); await mp.click('#toggle-panels'); await mp.waitForTimeout(350);
  const sv = await mp.evaluate(() => getComputedStyle(document.querySelector('.sheet')).visibility);
  ok('375: no drag handle; toggle hides the sheet', !hv && sv === 'hidden', `handle visible ${hv}, sheet ${sv}`);
  csp += await mp.evaluate(() => window.__v || 0); await mc.close();
  ok('CSP violations (production header)', csp === 0, String(csp));
  console.log(out.join('\n')); await b.close(); srv.close();
})();
