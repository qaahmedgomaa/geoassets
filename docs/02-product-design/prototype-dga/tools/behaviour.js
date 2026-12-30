// CR-05 prototype (DC-13): serves this folder with the production CSP header on 127.0.0.1:5057 and tests drag (pointer + keyboard), clamping, sessionStorage, Reset layout, Hide / Show panels, animated collapse, reduced motion, 375 px and CSP violations.
// Run: node tools/behaviour.js <path to playwright> <path to this prototype folder>
// REVIEW=1: the same checks on the single-file review copy (review/GeoAssets-prototype-review.html, pages as #<page>);
// no CSP check there (the review copy is not CSP-compliant by design).
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require(process.argv[2]); const ROOT = process.argv[3];
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self' https://tile.openstreetmap.org; worker-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Content-Security-Policy': CSP }); r.end(d); }); }).listen(5057, '127.0.0.1');
const REVIEW = process.env.REVIEW ? 'file:///' + path.join(ROOT, 'review/GeoAssets-prototype-review.html').replace(/\\/g, '/') : null;
const U = (n) => REVIEW ? `${REVIEW}#${n}` : `http://127.0.0.1:5057/${n}.html`; // page URL
const H = (n) => REVIEW ? `#${n}` : `${n}.html`;                                  // page link as written in the page
const out = []; const ok = (name, cond, extra = '') => out.push(`${cond ? 'PASS' : 'FAIL'} ${name} ${extra}`);
(async () => {
  const b = await chromium.launch(); let csp = 0;
  for (const lang of ['en', 'ar']) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
    p.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) csp++; });
    await p.addInitScript(() => { window.__v = 0; document.addEventListener('securitypolicyviolation', () => window.__v++); });
    await p.goto(U(`scr02-default.${lang}`)); await p.waitForTimeout(300);
    const box = async (id) => p.evaluate((i) => { const r = document.getElementById(i).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, id);
    const h = async (id) => (await p.locator(`[data-drag="${id}"]`).boundingBox());
    // pointer drag
    const sx = lang === 'ar' ? -1 : 1; // towards the middle of the map
    const top = await p.evaluate(() => document.querySelector('.overlay').getBoundingClientRect().top);
    let bk0 = await box('p-kpi'), hb = await h('p-kpi'); await p.mouse.move(hb.x + 10, hb.y + 10); await p.mouse.down(); await p.mouse.move(hb.x + 10 - sx * 3000, hb.y + 3000, { steps: 6 }); await p.mouse.up();
    let bk = await box('p-kpi'); ok(`${lang} clamp KPI strip inside map area`, bk.l >= -0.5 && bk.r <= 1440.5 && bk.b <= 900.5 && Math.abs(bk.b - 900) < 1, `l ${bk.l} r ${bk.r} b ${bk.b}`);
    let b0 = await box('p-status'); hb = await h('p-status');
    await p.mouse.move(hb.x + 10, hb.y + 10); await p.mouse.down(); await p.mouse.move(hb.x + 10 + sx * 300, hb.y + 210, { steps: 8 }); await p.mouse.up();
    let b1 = await box('p-status'); ok(`${lang} drag filters 300 towards the map, 200 down`, Math.round(b1.l - b0.l) === sx * 300 && Math.round(b1.t - b0.t) === 200, `moved ${Math.round(b1.l - b0.l)},${Math.round(b1.t - b0.t)}`);
    // clamp: drag details far up and far out
    hb = await h('p-cats'); await p.mouse.move(hb.x + 10, hb.y + 10); await p.mouse.down(); await p.mouse.move(hb.x + 10 + sx * 3000, hb.y - 3000, { steps: 6 }); await p.mouse.up();
    let bd = await box('p-cats'); ok(`${lang} clamp details inside map area (not under the top bar)`, Math.abs(bd.t - top) < 1 && bd.l >= -0.5 && bd.r <= 1440.5, `top ${bd.t} l ${bd.l} r ${bd.r}`);
    // keyboard
    b0 = await box('p-status'); await p.focus('[data-drag="p-status"]'); for (let i = 0; i < 3; i++) await p.keyboard.press(lang === 'ar' ? 'ArrowLeft' : 'ArrowRight'); await p.keyboard.press('Shift+ArrowDown');
    b1 = await box('p-status'); ok(`${lang} keyboard move list (3 x 16 towards the map, 64 down)`, Math.round(b1.l - b0.l) === sx * 48 && Math.round(b1.t - b0.t) === 64, `${Math.round(b1.l - b0.l)},${Math.round(b1.t - b0.t)}`);
    const styleAttr = await p.evaluate(() => [...document.querySelectorAll('.float')].map((e) => e.style.transform).filter(Boolean).length);
    ok(`${lang} moved with style.transform`, styleAttr === 3, `${styleAttr} panels have a transform`);
    // session storage + reload
    const saved = await p.evaluate(() => sessionStorage.getItem('ga-proto-panels'));
    await p.reload(); await p.waitForTimeout(300); const b2 = await box('p-status');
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
    await p.click('[aria-controls=b-p-status]'); const mid = await p.evaluate(() => document.getElementById('b-p-status').hidden); await p.waitForTimeout(300);
    const after = await p.evaluate(() => document.getElementById('b-p-status').hidden); ok(`${lang} collapse animates then hides`, mid === false && after === true);
    csp += await p.evaluate(() => window.__v); await ctx.close();
  }
  // reduced motion
  const rc = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const rp = await rc.newPage(); await rp.goto(U('scr02-default.en'));
  await rp.click('[aria-controls=b-p-status]'); const inst = await rp.evaluate(() => document.getElementById('b-p-status').hidden);
  const tdur = await rp.evaluate(() => getComputedStyle(document.getElementById('p-status')).transitionDuration);
  ok('reduced motion: collapse instant, no transition', inst === true && /^0s(, 0s)*$/.test(tdur), tdur); await rc.close();
  // 375: no drag, toggle works
  const mc = await b.newContext({ viewport: { width: 375, height: 812 } }); const mp = await mc.newPage(); await mp.goto(U('scr02-default.ar'));
  const hv = await mp.locator('[data-drag="p-status"]').isVisible(); await mp.click('#toggle-panels'); await mp.waitForTimeout(350);
  const sv = await mp.evaluate(() => getComputedStyle(document.querySelector('.sheet')).visibility);
  ok('375: no drag handle; toggle hides the sheet', !hv && sv === 'hidden', `handle visible ${hv}, sheet ${sv}`);
  csp += await mp.evaluate(() => window.__v || 0); await mc.close();
  // round 2: dialogs, sheet tabs, toast, roles, language switch, menu (every check on the production CSP server)
  const R = async (url, w = 1440) => { const c = await b.newContext({ viewport: { width: w, height: w < 600 ? 812 : 900 } }); const pg = await c.newPage();
    await pg.addInitScript(() => { window.__v = 0; document.addEventListener('securitypolicyviolation', () => window.__v++); });
    await pg.goto(U(url)); await pg.waitForTimeout(250); return [c, pg]; };
  for (const lang of ['en', 'ar']) {
    for (const [pageName, want] of [['scr05-delete', 'scr05-admin'], ['scr06-nearby', 'scr06-filled'], ['scr06-discard', 'scr06-edit'], ['scr07-delete', 'scr07-admin'], ['scr08-deactivate', 'scr08-default'], ['scr07-add', 'scr07-admin'], ['scr08-create', 'scr08-default']]) {
      const [c, pg] = await R(`${pageName}.${lang}`);
      const f0 = await pg.evaluate(() => ({ inDlg: !!document.activeElement.closest('.dialog'), safe: document.activeElement.hasAttribute('data-cancel') || document.activeElement.tagName === 'INPUT' }));
      for (let i = 0; i < 6; i++) await pg.keyboard.press('Tab');
      const f1 = await pg.evaluate(() => !document.activeElement.closest('.dialog') && document.activeElement !== document.body ? document.activeElement.outerHTML.slice(0, 60) : 'inside');
      await pg.keyboard.press('Escape'); await pg.waitForLoadState(); await pg.waitForTimeout(150);
      ok(`${lang} ${pageName}: focus starts on the safe button / first field, stays in the dialog, Esc = Cancel`, f0.inDlg && f0.safe && f1 === 'inside' && pg.url().endsWith(U(`${want}.${lang}`).split('/').pop()), `${JSON.stringify(f0)} tab:${f1} esc→${pg.url().split('/').pop()}`);
      csp += await pg.evaluate(() => window.__v || 0); await c.close();
    }
    let [c, pg] = await R(`scr05-admin.${lang}`, 375);
    await pg.click('#tab-p-image'); const tabOk = await pg.evaluate(() => document.getElementById('p-image').classList.contains('is-active') && getComputedStyle(document.getElementById('p-details')).display === 'none');
    await pg.focus('#tab-p-image'); await pg.keyboard.press(lang === 'ar' ? 'ArrowLeft' : 'ArrowRight'); const arrow = await pg.evaluate(() => document.activeElement.id);
    ok(`${lang} 375 sheet tabs: click and arrow keys`, tabOk && arrow === 'tab-p-details', arrow); csp += await pg.evaluate(() => window.__v || 0); await c.close();
    [c, pg] = await R(`scr05-saved.${lang}`);
    const tb = await pg.locator('#toast-host .toast').boundingBox(), pb = await pg.locator('#p-details').boundingBox();
    await pg.click('.toast-close'); const gone = await pg.evaluate(() => !document.getElementById('toast-host'));
    ok(`${lang} toast below the top bar, above the panels, closes with ✕`, tb.y >= await pg.evaluate(() => document.querySelector('.nav').getBoundingClientRect().bottom) && tb.y + tb.height <= pb.y && gone, `toast ${Math.round(tb.y)}-${Math.round(tb.y + tb.height)}, panel top ${Math.round(pb.y)}`); await c.close();
    for (const v of ['scr02-viewer', 'scr03-viewer', 'scr04-viewer', 'scr05-viewer', 'scr07-viewer']) {
      [c, pg] = await R(`${v}.${lang}`);
      const bad = await pg.evaluate(() => [...document.querySelectorAll('a')].filter((a) => /scr06-|scr08-|scr05-delete|scr07-(add|rename|delete)/.test(a.getAttribute('href'))).length);
      ok(`${lang} ${v}: no Admin-only link or action (design 1.4)`, bad === 0, `${bad} admin links`); await c.close();
    }
    [c, pg] = await R(`scr06-imgerr.${lang}`); const other = lang === 'ar' ? 'en' : 'ar';
    const href = await pg.getAttribute('.nav .lang', 'href'); ok(`${lang} language switch keeps the screen and state`, href === H(`scr06-imgerr.${other}`), href); await c.close();
    [c, pg] = await R(`scr03-admin.${lang}`, 375); await pg.click('.menu-btn');
    const mv = await pg.evaluate(() => [getComputedStyle(document.getElementById('mobile-menu')).display, document.activeElement.getAttribute('href')]); await pg.keyboard.press('Escape');
    const mh = await pg.evaluate(() => document.getElementById('mobile-menu').hidden);
    ok(`${lang} 375 menu opens (focus on first link), Esc closes`, mv[0] === 'block' && /scr02/.test(mv[1]) && mh, mv.join(' ')); await c.close();
  }
  if (REVIEW) out.push('SKIP CSP violations: review copy, not CSP-compliant by design (the multi-file prototype is checked with the production header)');
  else ok('CSP violations (production header)', csp === 0, String(csp));
  console.log(out.join('\n')); await b.close(); srv.close();
})();
