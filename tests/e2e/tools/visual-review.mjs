// T-43 / TC-81a visual review page (design.md 10.2): approved prototype baseline vs the built app, per screen,
// AR / EN × 360 / 1366, differences highlighted. Not a test: a person classifies each difference (bug / accepted / DC).
// Usage (from tests/e2e, after `npm run test:visual` and the VISUAL_LANG runs for the other two combinations):
//   node tools/visual-review.mjs [captureDir=visual-out] [outDir=../../docs/05-testing/visual-review]
// Uses Playwright's Chromium (already a test tool) to compare the images; writes a static page that opens from disk.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { chromium } from '@playwright/test';

const here = resolve('.');
const capDir = resolve(process.argv[2] ?? 'visual-out');
const outDir = resolve(process.argv[3] ?? '../../docs/05-testing/visual-review');
const baseDir = resolve('../../docs/02-product-design/screens');
const combos = [['ar', 360], ['en', 360], ['ar', 1366], ['en', 1366]];
mkdirSync(join(outDir, 'new'), { recursive: true });
mkdirSync(join(outDir, 'diff'), { recursive: true });

const screens = [...new Set(readdirSync(baseDir).filter((f) => f.endsWith('.png')).map((f) => f.replace(/_(ar|en)_(360|1366)\.png$/, '')))].sort();
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');
const results = [];

for (const id of screens) {
  for (const [lang, w] of combos) {
    const name = `${id}_${lang}_${w}`;
    const base = join(baseDir, `${name}.png`);
    const cap = join(capDir, `${name}.png`);
    const r = { id, lang, w, name, base: existsSync(base), cap: existsSync(cap) };
    if (r.base && r.cap) {
      const out = await page.evaluate(async ([b64a, b64b]) => {
        const load = (b) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/png;base64,' + b; });
        const [a, b] = await Promise.all([load(b64a), load(b64b)]);
        const px = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, img.width, img.height); };
        const A = px(a), B = px(b);
        // The prototype baseline has a dark "prototype tools" bar on top that the app does not have: skip it.
        // Its rows have the bar's dark colour at both page edges (buttons and text sit in between).
        const at = (d, x, y) => { const i = (y * d.width + x) * 4; return [d.data[i], d.data[i + 1], d.data[i + 2]]; };
        const bar = at(A, 1, 1);
        const same = (p) => Math.abs(p[0] - bar[0]) + Math.abs(p[1] - bar[1]) + Math.abs(p[2] - bar[2]) < 30;
        const lum = 0.3 * bar[0] + 0.59 * bar[1] + 0.11 * bar[2];
        let top = 0;
        if (lum < 100) while (top < Math.min(260, A.height - 1) && same(at(A, 1, top)) && same(at(A, A.width - 2, top))) top++;
        const W = Math.min(A.width, B.width), hA = A.height - top, hB = B.height, H = Math.max(hA, hB), hMin = Math.min(hA, hB);
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const g = c.getContext('2d'); const D = g.createImageData(W, H);
        let changed = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const o = (y * W + x) * 4;
          if (y >= hMin) { D.data.set(y < hB ? [255, 170, 0, 255] : [255, 210, 120, 255], o); continue; }   // only in one image
          const i = ((y + top) * A.width + x) * 4, j = (y * B.width + x) * 4;
          const d = Math.max(Math.abs(A.data[i] - B.data[j]), Math.abs(A.data[i + 1] - B.data[j + 1]), Math.abs(A.data[i + 2] - B.data[j + 2]));
          if (d > 40) { changed++; D.data.set([220, 0, 60, 255], o); }
          else { const l = 0.3 * B.data[j] + 0.59 * B.data[j + 1] + 0.11 * B.data[j + 2]; const v = 200 + l * 0.2; D.data.set([v, v, v, 255], o); }
        }
        g.putImageData(D, 0, 0);
        const jpg = (cv, q) => cv.toDataURL('image/jpeg', q).split(',')[1];
        const nc = document.createElement('canvas'); nc.width = b.width; nc.height = b.height; nc.getContext('2d').drawImage(b, 0, 0);
        return { diff: jpg(c, 0.6), cap: jpg(nc, 0.75), pct: (100 * changed) / (W * hMin), top, hA, hB };
      }, [readFileSync(base).toString('base64'), readFileSync(cap).toString('base64')]);
      writeFileSync(join(outDir, 'diff', `${name}.jpg`), Buffer.from(out.diff, 'base64'));
      writeFileSync(join(outDir, 'new', `${name}.jpg`), Buffer.from(out.cap, 'base64'));
      Object.assign(r, { pct: Math.round(out.pct * 10) / 10, top: out.top, hBase: out.hA, hNew: out.hB });
    }
    results.push(r);
  }
}
await browser.close();

const baseRel = relative(outDir, baseDir).split('\\').join('/');
const data = JSON.stringify(results);
const meta = JSON.stringify({ built: new Date().toISOString(), commit: process.env.REVIEW_COMMIT ?? '', source: process.env.REVIEW_SOURCE ?? '' });
writeFileSync(join(outDir, 'results.json'), JSON.stringify({ meta: JSON.parse(meta), results }, null, 2));
writeFileSync(join(outDir, 'index.html'), readFileSync(join(here, 'tools', 'visual-review.template.html'), 'utf8')
  .replace('/*DATA*/[]', data).replace('/*META*/{}', meta).replaceAll('%BASE%', baseRel));
const both = results.filter((r) => r.base && r.cap).length;
console.log(`${screens.length} screens, ${results.length} combinations, ${both} compared -> ${join(outDir, 'index.html')}`);
console.log('Missing capture:', results.filter((r) => r.base && !r.cap).map((r) => r.name).join(', ') || 'none');
console.log('Missing baseline:', readdirSync(capDir).filter((f) => !existsSync(join(baseDir, f))).map((f) => basename(f)).join(', ') || 'none');
