import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
const [app, protoFile, outRoot] = process.argv.slice(2);
const PROTO = 'file:///' + protoFile.replace(/\\/g, '/');
const b = await chromium.launch();
const wait = (p, ms = 450) => p.waitForTimeout(ms);
const NAME = 'عمود إنارة – البوابة';

// Union box of several elements (by CSS or function) + padding; returns a clip for a full-page screenshot.
async function clipOf(p, fn, pad = 10) {
  const r = await p.evaluate(fn);
  if (!r) throw new Error('no element');
  const vw = await p.evaluate(() => document.documentElement.clientWidth);
  const x = Math.max(0, r.l - pad), y = Math.max(0, r.t - pad);
  return { x, y, width: Math.min(vw - x, r.r - r.l + 2 * pad), height: r.b - r.t + 2 * pad };
}
const U = `(els) => { els = els.filter(Boolean); if (!els.length) return null; const bs = els.map(e => e.getBoundingClientRect());
  return { l: Math.min(...bs.map(b=>b.left)) + scrollX, t: Math.min(...bs.map(b=>b.top)) + scrollY, r: Math.max(...bs.map(b=>b.right)) + scrollX, b: Math.max(...bs.map(b=>b.bottom)) + scrollY }; }`;
const union = (expr) => new Function(`return (${U})(${expr});`);

const DCS = {
  'DC-06': {
    proto: async (p, w) => { await p.evaluate(() => A.quickLogin('admin')); await wait(p); await p.evaluate(() => go('#/assets/list')); await wait(p);
      return clipOf(p, w < 600 ? union(`[...document.querySelectorAll('.only-mobile .item')].slice(0,2)`) : union(`[document.querySelector('table thead'), ...[...document.querySelectorAll('table tbody tr')].slice(0,3)]`)); },
    app: async (p, w) => { await p.goto(app + '/assets'); await p.locator('main h1').waitFor(); await p.locator(w < 600 ? '.cards li' : 'table tbody tr').first().waitFor();
      return clipOf(p, w < 600 ? union(`[...document.querySelectorAll('.cards li')].slice(0,2)`) : union(`[document.querySelector('table thead'), ...[...document.querySelectorAll('table tbody tr')].slice(0,3)]`)); },
  },
  'DC-07': {
    proto: async (p) => { await p.evaluate(() => A.quickLogin('admin')); await wait(p); await p.evaluate(() => go('#/new')); await wait(p);
      await p.fill('#fn', NAME); await p.dispatchEvent('#fn', 'input'); await wait(p, 150);
      return clipOf(p, union(`[document.querySelector('label[for=fn]'), document.getElementById('fn'), document.getElementById('fncount')]`)); },
    app: async (p) => { await p.goto(app + '/assets/new'); await p.locator('main h1').waitFor();
      const id = await p.locator('main input[type=text]').first().getAttribute('id');
      await p.locator('#' + id).fill(NAME); await wait(p, 150);
      return clipOf(p, union(`[document.querySelector('label[for=${id}]'), document.getElementById('${id}'), document.querySelector('#${id}').closest('div').parentElement.querySelector('.counter')]`)); },
  },
  'DC-08': {
    proto: async (p) => { await p.evaluate(() => A.quickLogin('admin')); await wait(p); await p.evaluate(() => go('#/new')); await wait(p);
      await p.evaluate(() => A.saveAsset(false)); await wait(p, 200);
      return clipOf(p, union(`(() => { const m = document.querySelector('.map.pick'); const lab = m.parentElement.querySelector('label, .label'); const e = document.getElementById('loc-err'); let n = e?.nextElementSibling; const extra = []; for (let i=0;i<3&&n;i++){ extra.push(n); n=n.nextElementSibling; } return [lab, m, e, ...extra]; })()`)); },
    app: async (p) => { await p.goto(app + '/assets/new'); await p.locator('main h1').waitFor(); await p.locator('.map.pick').waitFor();
      await p.locator('main form button[type=submit]').first().click(); await p.locator('#loc-err').waitFor();
      return clipOf(p, union(`[document.getElementById('loc-label'), document.querySelector('.map.pick'), document.getElementById('loc-err')]`)); },
  },
  'DC-09': {
    proto: async (p) => { await p.evaluate(() => A.quickLogin('admin')); await wait(p); await p.evaluate(() => go('#/asset/999')); await wait(p);
      return clipOf(p, union(`[document.querySelector('main .card, .content .card, .card')]`)); },
    app: async (p) => { await p.goto(app + '/assets/99999999'); await p.locator('main h1').waitFor(); await wait(p, 300);
      return clipOf(p, union(`[document.querySelector('main .card')]`)); },
  },
};

const pairs = [];
for (const lang of ['ar', 'en']) for (const w of [360, 1366]) {
  const vp = { width: w, height: w < 600 ? 780 : 900 };
  // prototype
  const pc = await b.newContext({ viewport: vp, reducedMotion: 'reduce' });
  await pc.addInitScript((l) => { try { localStorage.setItem('geoassets-lang', l); } catch {} }, lang);
  // app (logged in once per combination)
  const ac = await b.newContext({ viewport: vp, locale: lang === 'ar' ? 'ar-SA' : 'en-US', reducedMotion: 'reduce' });
  await ac.route(/tile\.openstreetmap\.org/, (r) => r.abort());
  const ap = await ac.newPage();
  await ap.goto(app + '/login'); await ap.fill('input[autocomplete=username]', 'admin'); await ap.fill('input[type=password]', 'admin1234');
  await ap.click('button[type=submit]'); await ap.waitForURL((u) => !u.pathname.startsWith('/login')); await ap.locator('main h1').waitFor();
  await ap.evaluate((l) => localStorage.setItem('geoassets.lang', l), lang);
  for (const [dc, f] of Object.entries(DCS)) {
    mkdirSync(`${outRoot}/${dc}`, { recursive: true });
    const pp = await pc.newPage(); await pp.goto(PROTO); await wait(pp, 200);
    const pclip = await f.proto(pp, w); const pbuf = await pp.screenshot({ clip: pclip, fullPage: true }); await pp.close();
    const aclip = await f.app(ap, w); const abuf = await ap.screenshot({ clip: aclip, fullPage: true });
    pairs.push({ dc, lang, w, pbuf, abuf });
  }
  await pc.close(); await ac.close();
}
// Compose: prototype | app, with labels.
const cp = await (await b.newContext({ viewport: { width: 1600, height: 400 } })).newPage();
for (const { dc, lang, w, pbuf, abuf } of pairs) {
  const html = `<html><body style="margin:0;font:14px system-ui;background:#fff"><div style="display:flex;gap:16px;padding:10px;align-items:flex-start">
    ${[['Approved prototype', pbuf], ['Built app', abuf]].map(([t, buf]) => `<div style="border:1px solid #ccc"><div style="background:#333;color:#fff;padding:4px 8px">${dc} · ${t} · ${lang.toUpperCase()} · ${w} px</div><img src="data:image/png;base64,${buf.toString('base64')}" style="display:block;max-width:${w < 600 ? 380 : 760}px"></div>`).join('')}
  </div></body></html>`;
  await cp.setContent(html); await cp.waitForTimeout(100);
  await cp.locator('body > div').screenshot({ path: `${outRoot}/${dc}/${dc}_${lang}_${w}.png` });
}
await b.close();
console.log(pairs.length, 'pairs');
