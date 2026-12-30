// CR-05 prototype round 3 (D-127): serves this folder with the production CSP header on 127.0.0.1:5057 and tests the
// interactions: docked panel collapse (animated, aria-expanded, keyboard, reduced motion), status filter on the dashboard
// map, status bar animation on load only, dialogs (focus, Esc = Cancel), bottom-sheet tabs and handle (375), toast,
// Viewer pages, language switch, phone menu, and CSP violations.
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
  const R = async (url, w = 1440, h = 900, opts = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...opts }); const pg = await c.newPage();
    pg.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) csp++; });
    await pg.addInitScript(() => { window.__v = 0; document.addEventListener('securitypolicyviolation', () => window.__v++); });
    await pg.goto(U(url)); await pg.waitForTimeout(300); return [c, pg]; };
  const done = async (c, pg) => { csp += await pg.evaluate(() => window.__v || 0); await c.close(); };
  for (const lang of ['en', 'ar']) {
    // 1. docked panel collapse (pointer), then expand (keyboard)
    let [c, p] = await R(`scr02-default.${lang}`);
    const d0 = await p.locator('.dock').boundingBox();
    await p.click('.dock-toggle'); const mid = await p.evaluate(() => getComputedStyle(document.querySelector('.dock')).transform); await p.waitForTimeout(450);
    const st = await p.evaluate(() => { const t = document.querySelector('.dock-toggle'), r = t.getBoundingClientRect();
      return { exp: t.getAttribute('aria-expanded'), body: getComputedStyle(document.querySelector('.dock-body')).visibility, head: getComputedStyle(document.querySelector('.dock-head')).visibility,
        l: r.left, r: r.right, b: r.bottom, inView: r.left >= 0 && r.right <= innerWidth }; });
    const edgeOk = lang === 'ar' ? Math.abs(st.r - (d0.x + d0.width)) <= 21 : Math.abs(st.l - d0.x) <= 21; // the box left: the button + its 20 px padding at the panel's inline-start edge
    ok(`${lang} collapse: aria-expanded=false, content hidden, button stays at the inline-start edge`, st.exp === 'false' && st.body === 'hidden' && st.head === 'hidden' && st.inView && edgeOk, JSON.stringify(st));
    ok(`${lang} collapse is animated (transform in progress)`, mid !== 'none', mid);
    await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab');
    const foc = await p.evaluate(() => document.activeElement.classList.contains('dock-toggle'));
    await p.keyboard.press('Enter'); await p.waitForTimeout(450);
    const st2 = await p.evaluate(() => ({ exp: document.querySelector('.dock-toggle').getAttribute('aria-expanded'), body: getComputedStyle(document.querySelector('.dock-body')).visibility }));
    const d2 = await p.locator('.dock').boundingBox();
    ok(`${lang} expand with the keyboard: aria-expanded=true, panel back in place`, foc && st2.exp === 'true' && st2.body === 'visible' && Math.abs(d2.x - d0.x) < 1, JSON.stringify(st2));
    // 2. status filter on the dashboard map
    await p.click('.srow[data-filter="maint"]');
    const f1 = await p.evaluate(() => ({ pressed: document.querySelector('.srow[data-filter="maint"]').getAttribute('aria-pressed'),
      shown: [...document.querySelectorAll('.stage .mk')].filter((m) => getComputedStyle(m).display !== 'none').map((m) => m.classList.contains('maint')),
      popup: getComputedStyle(document.querySelector('.map-popup')).display, live: document.getElementById('map-live').textContent, url: location.href }));
    ok(`${lang} status row filters the map (only “needs maintenance” markers, popup hidden, announced)`,
      f1.pressed === 'true' && f1.shown.length === 2 && f1.shown.every(Boolean) && f1.popup === 'none' && f1.live.length > 0 && f1.url === U(`scr02-default.${lang}`), JSON.stringify(f1));
    await p.click('.srow[data-filter="maint"]');
    const f2 = await p.evaluate(() => ({ pressed: document.querySelector('.srow[data-filter="maint"]').getAttribute('aria-pressed'),
      shown: [...document.querySelectorAll('.stage .mk')].filter((m) => getComputedStyle(m).display !== 'none').length }));
    ok(`${lang} same row again: all markers back`, f2.pressed === 'false' && f2.shown === 9, JSON.stringify(f2));
    const anim = await p.evaluate(() => [...document.querySelectorAll('.sbar i')].map((i) => getComputedStyle(i).animationIterationCount + ' ' + getComputedStyle(i).animationName));
    ok(`${lang} status bar grows once on load`, anim.length === 3 && anim.every((a) => a === '1 grow'), anim.join(','));
    await done(c, p);
    // 3. dialogs: focus on the safe button / first field, stays inside, Esc = Cancel
    for (const [pageName, want] of [['scr05-delete', 'scr05-admin'], ['scr06-nearby', 'scr06-filled'], ['scr06-discard', 'scr06-edit'], ['scr07-delete', 'scr07-admin'], ['scr08-deactivate', 'scr08-default'], ['scr07-add', 'scr07-admin'], ['scr08-create', 'scr08-default']]) {
      [c, p] = await R(`${pageName}.${lang}`);
      const f0 = await p.evaluate(() => ({ inDlg: !!document.activeElement.closest('.dialog'), safe: document.activeElement.hasAttribute('data-cancel') || document.activeElement.tagName === 'INPUT' }));
      for (let i = 0; i < 6; i++) await p.keyboard.press('Tab');
      const f1x = await p.evaluate(() => !document.activeElement.closest('.dialog') && document.activeElement !== document.body ? document.activeElement.outerHTML.slice(0, 60) : 'inside');
      await p.keyboard.press('Escape'); await p.waitForLoadState(); await p.waitForTimeout(150);
      ok(`${lang} ${pageName}: focus starts on the safe button / first field, stays in the dialog, Esc = Cancel`, f0.inDlg && f0.safe && f1x === 'inside' && p.url().endsWith(U(`${want}.${lang}`).split('/').pop()), `${JSON.stringify(f0)} tab:${f1x} esc→${p.url().split('/').pop()}`);
      await done(c, p);
    }
    // 4. 375: bottom sheet tabs (click, arrow keys) and the handle; no collapse button on phones
    [c, p] = await R(`scr05-admin.${lang}`, 375, 812);
    await p.click('#tab-s-image'); const tabOk = await p.evaluate(() => document.getElementById('s-image').classList.contains('is-active') && getComputedStyle(document.getElementById('s-details')).display === 'none');
    await p.focus('#tab-s-image'); await p.keyboard.press(lang === 'ar' ? 'ArrowLeft' : 'ArrowRight'); const arrow = await p.evaluate(() => document.activeElement.id);
    ok(`${lang} 375 sheet tabs: click and arrow keys`, tabOk && arrow === 'tab-s-details', arrow);
    const h0 = (await p.locator('.dock').boundingBox()).height; await p.click('.dock-grip button');
    const h1 = (await p.locator('.dock').boundingBox()).height; const gexp = await p.getAttribute('.dock-grip button', 'aria-expanded');
    const tv = await p.locator('.dock-toggle').isVisible();
    ok(`${lang} 375 sheet handle shrinks the sheet (aria-expanded=false); no collapse button`, h1 < h0 / 2 && gexp === 'false' && !tv, `${Math.round(h0)} → ${Math.round(h1)}`);
    await done(c, p);
    // 5. toast: under the top bar, above the panel, closes with ✕ (the panel moves back up)
    [c, p] = await R(`scr05-saved.${lang}`);
    const tb = await p.locator('#toast-host .toast').boundingBox(), pb = await p.locator('.dock').boundingBox();
    const navB = await p.evaluate(() => document.querySelector('.nav').getBoundingClientRect().bottom);
    await p.click('.toast-close'); await p.waitForTimeout(400); const gone = await p.evaluate(() => !document.getElementById('toast-host'));
    const pb2 = await p.locator('.dock').boundingBox();
    ok(`${lang} toast below the top bar, above the panel, closes with ✕`, tb.y >= navB && tb.y + tb.height <= pb.y && gone && pb2.y < pb.y, `toast ${Math.round(tb.y)}-${Math.round(tb.y + tb.height)}, panel ${Math.round(pb.y)} → ${Math.round(pb2.y)}`);
    await done(c, p);
    // 6. Viewer pages: no Admin-only link or action
    for (const v of ['scr02-viewer', 'scr03-viewer', 'scr04-viewer', 'scr05-viewer', 'scr07-viewer']) {
      [c, p] = await R(`${v}.${lang}`);
      const bad = await p.evaluate(() => [...document.querySelectorAll('a')].filter((a) => /scr06-|scr08-|scr05-delete|scr07-(add|rename|delete)/.test(a.getAttribute('href'))).length);
      ok(`${lang} ${v}: no Admin-only link or action (design 1.4)`, bad === 0, `${bad} admin links`); await done(c, p);
    }
    // 7. language switch keeps the screen and state
    [c, p] = await R(`scr06-imgerr.${lang}`); const other = lang === 'ar' ? 'en' : 'ar';
    const href = await p.getAttribute('.nav .lang', 'href'); ok(`${lang} language switch keeps the screen and state`, href === H(`scr06-imgerr.${other}`), href); await done(c, p);
    // 8. 375 menu
    [c, p] = await R(`scr03-admin.${lang}`, 375, 812); await p.click('.menu-btn');
    const mv = await p.evaluate(() => [getComputedStyle(document.getElementById('mobile-menu')).display, document.activeElement.getAttribute('href')]); await p.keyboard.press('Escape');
    const mh = await p.evaluate(() => document.getElementById('mobile-menu').hidden);
    ok(`${lang} 375 menu opens (focus on first link), Esc closes`, mv[0] === 'block' && /scr02/.test(mv[1]) && mh, mv.join(' ')); await done(c, p);
    // 9. 1366 x 660: the page never scrolls; the panel body / table scroll inside
    for (const pg of ['scr05-viewer', 'scr03-admin', 'scr06-filled']) {
      [c, p] = await R(`${pg}.${lang}`, 1366, 660);
      const s = await p.evaluate(() => { const a = document.querySelector('.dock.wide .s-list') || document.querySelector('.dock-body');
        return { page: document.documentElement.scrollHeight - innerHeight, inner: a.scrollHeight > a.clientHeight, focusable: a.tabIndex === 0 || !!a.querySelector('a, button, input, select, textarea') }; });
      ok(`${lang} ${pg} at 1366 x 660: no page scroll, the inner area scrolls and is keyboard reachable`, s.page <= 0 && s.inner && s.focusable, JSON.stringify(s)); await done(c, p);
    }
  }
  // 10. reduced motion: collapse is instant
  let [c, p] = await R('scr02-default.en', 1440, 900, { reducedMotion: 'reduce' });
  await p.click('.dock-toggle'); const inst = await p.evaluate(() => [getComputedStyle(document.querySelector('.dock')).transitionDuration, getComputedStyle(document.querySelector('.sbar i')).animationName]);
  const coll = await p.evaluate(() => getComputedStyle(document.querySelector('.dock-body')).visibility);
  ok('reduced motion: collapse instant (no transition), no status bar animation', /^0s(, 0s)*$/.test(inst[0]) && inst[1] === 'none' && coll === 'hidden', inst.join(' / ')); await done(c, p);
  if (REVIEW) out.push('SKIP CSP violations: review copy, not CSP-compliant by design (the multi-file prototype is checked with the production header)');
  else ok('CSP violations (production header)', csp === 0, String(csp));
  console.log(out.join('\n')); await b.close(); srv.close();
})();
