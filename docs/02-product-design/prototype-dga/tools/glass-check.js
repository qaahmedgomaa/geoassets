// CR-05 prototype (DC-14): glass panels check. Computed backgrounds at rest / hover / focus-within, reduced transparency,
// reduced motion and 375 px; then a real render with the list panel dragged over the busiest map area (markers + the
// selected marker's ring): darkest backdrop pixel anywhere under the panel (its content hidden for the reading) and the
// contrast of the palest panel text on it.
// Run: node tools/glass-check.js <path to playwright> <path to this prototype folder>
const { chromium } = require(process.argv[2]); const ROOT = process.argv[3].replace(/\\/g, '/');
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const L = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const cr = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const out = []; const ok = (n, c, e = '') => out.push(`${c ? 'PASS' : 'FAIL'} ${n} ${e}`);
(async () => {
  const b = await chromium.launch();
  const bg = (p, sel) => p.evaluate((s) => getComputedStyle(document.querySelector(s)).backgroundColor, sel);
  for (const lang of ['en', 'ar']) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto(`file:///${ROOT}/scr02-default.${lang}.html`); await p.waitForTimeout(300);
    const rest = await bg(p, '#p-status'), bf = await p.evaluate(() => getComputedStyle(document.getElementById('p-status')).backdropFilter);
    ok(`${lang} rest: 80 % white + blur(8px)`, rest === 'rgba(255, 255, 255, 0.8)' && bf === 'blur(8px)', `${rest} ${bf}`);
    await p.hover('#p-cats'); await p.waitForTimeout(250); const hov = await bg(p, '#p-cats');
    ok(`${lang} hover: 96 %`, hov === 'rgba(255, 255, 255, 0.96)', hov);
    await p.mouse.move(700, 800); await p.focus('[data-drag="p-status"]'); await p.waitForTimeout(250); const foc = await bg(p, '#p-status');
    const kpiRest = await bg(p, '.kpi-strip .kpi.panel'); ok(`${lang} focus-within: 96 %; KPI card at rest 80 %`, foc === 'rgba(255, 255, 255, 0.96)' && kpiRest === 'rgba(255, 255, 255, 0.8)', `${foc} / ${kpiRest}`);
    const tr = await p.evaluate(() => getComputedStyle(document.getElementById('p-status')).transitionDuration);
    ok(`${lang} transition includes 150 ms background`, /0\.15s/.test(tr), tr);
    // busiest area: drag the list panel over the markers (selected marker's dark ring included)
    await p.evaluate(() => document.activeElement.blur()); await p.click('#reset-layout');
    const target = await p.locator('.mk.sel').boundingBox(); const lb = await p.locator('#p-status').boundingBox(); const hb = await p.locator('[data-drag="p-status"]').boundingBox();
    const dx = target.x - (lb.x + 40), dy = target.y - (lb.y + 8);
    await p.mouse.move(hb.x + 10, hb.y + 10); await p.mouse.down(); await p.mouse.move(hb.x + 10 + dx, hb.y + 10 + dy, { steps: 6 }); await p.mouse.up();
    await p.mouse.move(5, 890); await p.waitForTimeout(300);
    const box = await p.locator('#p-status').boundingBox();
    const shot = `screens/glass_busiest_${lang}_1440.png`; await p.screenshot({ path: `${ROOT}/${shot}`, clip: { x: Math.max(0, box.x - 40), y: Math.max(56, box.y - 40), width: box.width + 80, height: Math.min(box.height + 80, 840) } });
    // backdrop through the panel: hide the panel's own content (test only), read every pixel inside its rounded corners
    await p.addStyleTag({ content: '#p-status > *, .map-tools { visibility: hidden !important; }' }); await p.waitForTimeout(100);
    const buf = await p.screenshot({ clip: { x: box.x + 12, y: box.y + 12, width: box.width - 24, height: box.height - 24 } /* inside the 12 px corner radius */ });
    const buf2 = buf;
    const dark = await p.evaluate(async (imgs) => { let min = null; for (const b64 of imgs) { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data;
      for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; if (!min || l < min[3]) min = [d[i], d[i + 1], d[i + 2], l]; } } return min; }, [buf.toString('base64'), buf2.toString('base64')]);
    const c = cr([77, 87, 97], dark.slice(0, 3));
    ok(`${lang} busiest area: palest text #4D5761 on darkest backdrop pixel rgb(${dark.slice(0, 3).map(Math.round)})`, c >= 4.5, `${c.toFixed(2)}:1 (screenshot ${shot})`);
    await p.close();
  }
  const rt = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' }); const rp = await rt.newPage();
  const cdp = await rt.newCDPSession(rp); await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
  await rp.goto(`file:///${ROOT}/scr02-default.en.html`); const o = await bg(rp, '#p-status'); const obf = await rp.evaluate(() => getComputedStyle(document.getElementById('p-status')).backdropFilter);
  ok('prefers-reduced-transparency: opaque', o === 'rgb(255, 255, 255)' && obf === 'none', `${o} ${obf}`); await rt.close();
  const rm = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const mp = await rm.newPage(); await mp.goto(`file:///${ROOT}/scr02-default.en.html`);
  const d = await mp.evaluate(() => getComputedStyle(document.getElementById('p-status')).transitionDuration); ok('reduced motion: no transition', /^0s(, 0s)*$/.test(d), d); await rm.close();
  const ph = await b.newPage({ viewport: { width: 375, height: 812 } }); await ph.goto(`file:///${ROOT}/scr02-default.en.html`);
  const s = await ph.evaluate(() => [getComputedStyle(document.querySelector('.sheet')).backgroundColor, getComputedStyle(document.getElementById('p-status')).backgroundColor, getComputedStyle(document.getElementById('p-status')).backdropFilter]);
  ok('375 bottom sheet opaque, no blur', s[0] === 'rgb(255, 255, 255)' && s[2] === 'none', s.join(' / '));
  console.log(out.join('\n')); await b.close();
})();
