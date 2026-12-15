import { expect, test, type Page } from '@playwright/test';
import { api, login, noCredentials, stamp } from '../helpers';

// T-25 (Refs #39): automated part of TC-71 (widths, long text, touch targets; NFR-03, DR-01, DR-02, DR-48) and TC-72
// (Arabic / English on every screen; NFR-02, NFR-04, Q-17). Every screen and the main dialogs × AR / EN × 360 / 400 /
// 768 / 1366 / 1920 px. Problems are collected and reported together. The manual checklists judge the looks.
const WIDTHS = [360, 400, 768, 1366, 1920];
const TOUCH = 44;                                         // --size-touch (design-system 2.x)

type Problem = { lang: string; width: number; screen: string; problem: string };

/** Checks of one rendered screen; runs in the page. */
function inspect({ lang, touch }: { lang: string; touch: number }) {
  const out: string[] = [];
  const doc = document.documentElement;
  if (doc.scrollWidth > doc.clientWidth + 1) out.push(`horizontal scroll ${doc.scrollWidth} > ${doc.clientWidth}`);
  if (doc.dir !== (lang === 'ar' ? 'rtl' : 'ltr')) out.push(`html dir=${doc.dir}`);
  if (doc.lang !== lang) out.push(`html lang=${doc.lang}`);

  // Visible text outside user data (<bdi>), numbers (.num), the map (tiles, credits) and other-language elements.
  const skip = 'bdi, .num, .map, select, option, textarea, script, style, svg, [lang]:not(html), [aria-hidden="true"]';
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const texts: string[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    const t = n.textContent?.trim();
    if (!t || !el || el.closest(skip) || !el.checkVisibility()) continue;
    texts.push(t);
  }
  // Latin words in approved Arabic texts: the product name, file formats (MSG-08 hint), the Enter key (D-87).
  const allowLatin = /GeoAssets|JPG|PNG|Enter/g;
  for (const raw of texts) {
    const t = raw.replace(/\u2068[^\u2069]*\u2069/g, '');  // user data isolated inside a message (BUG-06)
    if (/^(MSG-\d+|[a-z]+[A-Z][A-Za-z]*)$/.test(t)) out.push(`catalog key shown: "${t}"`);
    if (lang === 'ar' && /[A-Za-z]{3,}/.test(t.replace(allowLatin, ''))) out.push(`English text in Arabic: "${t.slice(0, 60)}"`);
    if (lang === 'en' && /[؀-ۿ]/.test(t)) out.push(`Arabic text in English: "${t.slice(0, 60)}"`);
  }
  const all = document.body.innerText;
  if (/[٠-٩۰-۹]/.test(all)) out.push('Arabic-Indic digits');
  if (/\b\d{4}-\d{2}-\d{2}\b/.test(all)) out.push('ISO date shown');
  for (const m of all.match(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/g) ?? []) {
    const [d, mo] = m.split('/');
    if (d.length !== 2 || mo.length !== 2 || +mo > 12) out.push(`date not DD/MM/YYYY: ${m}`);
  }

  // Touch targets below 1024 px (phones / tablets). Map widgets and markers are checked by hand (TC-75).
  if (innerWidth < 1024) {
    const sel = 'button, a.btn, input:not([type=hidden]):not(.file-input), select, textarea, .file-btn';
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      if (!el.checkVisibility() || el.closest('.map, .toast')) continue;
      const r = el.getBoundingClientRect();
      if (r.height < touch - 0.5) {
        const name = (el.getAttribute('aria-label') ?? el.textContent ?? el.id).trim().slice(0, 30);
        out.push(`touch target ${Math.round(r.width)}×${Math.round(r.height)}: ${el.tagName.toLowerCase()} "${name}"`);
      }
    }
  }
  return out;
}

async function ready(page: Page) {
  await page.locator('main h1, h1').first().waitFor();
  await page.waitForTimeout(250);                           // fonts / late layout
}

test('TC-71 / TC-72 sweep: every screen, AR / EN, 360 … 1920 px', async ({ page, browser }, info) => {
  test.skip(info.project.name !== '1366-en', 'runs once, in 1366-en (it sets the widths and languages itself)');
  test.skip(noCredentials, 'GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD not set (CI set-up in T-27)');
  test.setTimeout(600_000);

  // Long-text data (test-strategy 5): 100-character name and 1,000-character note without spaces, 50-character
  // category names, 100-character full name.
  await login(page);
  const s = stamp();
  const cat = await api<{ id: number }>(page, 'POST', '/api/categories',
    { nameAr: `تصنيف${s}`.padEnd(50, 'ط'), nameEn: `Category${s}`.padEnd(50, 'x') });
  expect(cat.status).toBe(201);
  const asset = await api<{ id: number }>(page, 'POST', '/api/assets', {
    name: `${s}`.padEnd(100, 'ن'), categoryId: cat.body.id, status: 'NEEDS_MAINTENANCE',
    latitude: 24.80, longitude: 46.60, notes: 'م'.repeat(500) + 'N'.repeat(500),
  });
  expect(asset.status).toBe(201);
  const id = asset.body.id;
  const viewerName = `v${stamp()}`;
  const viewerPw = `Vw-${stamp()}-${stamp()}`;
  const viewer = await api<{ id: number }>(page, 'POST', '/api/users',
    { fullName: `${s}`.padEnd(100, 'ع'), username: viewerName, password: viewerPw, role: 'VIEWER' });
  expect(viewer.status).toBe(201);

  const screens: [string, (p: Page) => Promise<void>][] = [
    ['SCR-02 dashboard', (p) => go(p, '/')],
    ['SCR-03 list', (p) => go(p, `/assets?q=${s}`)],
    ['SCR-04 map + popup', async (p) => {
      await go(p, `/assets/map?q=${s}`);
      const mk = p.locator('.map-buttons .mk').first();
      await mk.waitFor({ timeout: 30_000 });
      await mk.click();
      await p.locator('.popup').waitFor();
    }],
    ['SCR-05 details', (p) => go(p, `/assets/${id}`)],
    ['DLG-02 delete asset', async (p) => {
      await go(p, `/assets/${id}`);
      await p.locator('main').getByRole('button', { name: /^(Delete|حذف)$/ }).click();
      await p.getByRole('dialog').waitFor();
    }],
    ['SCR-06 add', (p) => go(p, '/assets/new')],
    ['SCR-06 edit', (p) => go(p, `/assets/${id}/edit`)],
    ['SCR-07 categories', (p) => go(p, '/categories')],
    ['DLG-03 category form', async (p) => {
      await go(p, '/categories');
      await p.locator('main').getByRole('button', { name: /^(Add category|إضافة تصنيف)$/ }).click();
      await p.getByRole('dialog').waitFor();
    }],
    ['SCR-08 users', (p) => go(p, '/users')],
    ['DLG-05 user form', async (p) => {
      await go(p, '/users');
      await p.locator('main').getByRole('button', { name: new RegExp(`^(Create user|إنشاء مستخدم)$`) }).click();
      await p.getByRole('dialog').waitFor();
    }],
    ['SCR-09 asset not found', (p) => go(p, '/assets/99999999')],
    ['SCR-09 page not found', (p) => go(p, '/no-such-page')],
  ];
  async function go(p: Page, path: string) {
    await p.goto(path);
    await ready(p);
  }

  const problems: Problem[] = [];
  const check = async (p: Page, lang: string, width: number, screen: string) => {
    for (const problem of await p.evaluate(inspect, { lang, touch: TOUCH })) problems.push({ lang, width, screen, problem });
  };

  const viewerCtx = await browser.newContext();
  const viewerPage = await viewerCtx.newPage();
  await login(viewerPage, viewerName, viewerPw);
  const outCtx = await browser.newContext();
  const out = await outCtx.newPage();

  for (const lang of ['ar', 'en']) {
    for (const p of [page, viewerPage, out]) {
      await p.goto('/login').catch(() => undefined);
      await p.evaluate((l) => localStorage.setItem('geoassets.lang', l), lang);
    }
    for (const width of WIDTHS) {
      for (const p of [page, viewerPage, out]) await p.setViewportSize({ width, height: 800 });
      for (const [name, open] of screens) {
        await open(page);
        await check(page, lang, width, name);
      }
      await go(viewerPage, '/users');
      await check(viewerPage, lang, width, 'SCR-09 access denied (Viewer)');
      await go(out, '/login');
      await check(out, lang, width, 'SCR-01 login');
    }
  }
  await viewerCtx.close();
  await outCtx.close();
  expect((await api(page, 'POST', `/api/users/${viewer.body.id}/deactivate`)).status).toBe(200);

  // One line per distinct problem with where it was seen.
  const grouped = new Map<string, string[]>();
  for (const p of problems) {
    const key = `${p.screen} — ${p.problem}`;
    grouped.set(key, [...(grouped.get(key) ?? []), `${p.lang} ${p.width}`]);
  }
  const report = [...grouped].map(([k, where]) => `${k}  [${where.join(', ')}]`);
  await info.attach('problems', { body: report.join('\n') || 'none', contentType: 'text/plain' });
  expect(report).toEqual([]);
});
