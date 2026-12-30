// CR-05 prototype (DC-11): fits each logo lockup's viewBox to its rendered text (font embedded) and renders the
// favicon PNGs. Run after tools/logo.py:  PLAYWRIGHT_PATH=<path to playwright> node tools/logo-fit.js
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const dir = path.join(__dirname, '..', 'img', 'logo');
(async () => {
  const browser = await chromium.launch();
  for (const f of fs.readdirSync(dir).filter((n) => /^geoassets-(ar|en)(-white)?\.svg$/.test(n))) {
    const file = path.join(dir, f); const page = await browser.newPage();
    await page.goto('file:///' + file.replace(/\\/g, '/'));
    const b = await page.evaluate(async () => { await document.fonts.ready; const r = document.getElementById('lockup').getBBox(); return [r.x, r.y, r.width, r.height]; });
    const vb = [Math.floor(b[0]) - 2, 0, Math.ceil(b[2]) + 4, 58].join(' ');
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/viewBox="[^"]*"/, `viewBox="${vb}"`));
    console.log(f, 'viewBox', vb); await page.close();
  }
  for (const s of [32, 16]) {
    const page = await browser.newPage({ viewport: { width: s, height: s } });
    await page.goto('file:///' + path.join(dir, 'favicon.svg').replace(/\\/g, '/'));
    await page.screenshot({ path: path.join(dir, `favicon-${s}.png`), omitBackground: true }); await page.close();
  }
  console.log('favicon-32.png, favicon-16.png'); await browser.close();
})();
