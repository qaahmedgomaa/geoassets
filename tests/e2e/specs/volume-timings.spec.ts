import { expect, test, type Page } from '@playwright/test';
import { login, openFilters } from '../helpers';

// TC-74 (T-37, Refs #46): NFR-05, NFR-06, REQ-AST-03 AC2, REQ-MAP-02 AC2 — browser timings with the initial volume
// (`seed-10k`: 10,000 active + 200 archived assets, 50 users). Not part of the gate: it needs a volume instance and a
// volume user (GEOASSETS_VOLUME_USER / GEOASSETS_VOLUME_PASSWORD). Run with `npm run test:volume`.
// Time = from the action (navigation or "Apply") until the content is shown, measured by the test (includes a few ms
// of Playwright overhead). 3 runs each; the slowest counts. Limits: list / map / dashboard <= 3 s, search / filter <= 2 s.
const user = process.env.GEOASSETS_VOLUME_USER;
const password = process.env.GEOASSETS_VOLUME_PASSWORD;
const RUNS = 3;

type Row = { name: string; limitMs: number; runs: number[] };

const countText = (page: Page) => page.locator('main').getByText(/^Assets: \d+$/);
async function count(page: Page) {
  return Number((await countText(page).textContent())!.replace(/\D/g, ''));
}
async function openList(page: Page) {
  await page.goto('/assets');
  await expect(countText(page)).toBeVisible({ timeout: 30_000 });
  await openFilters(page);
}
async function applyAndWait(page: Page, before: number) {
  const t0 = Date.now();
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect.poll(() => count(page), { timeout: 30_000, intervals: [10] }).not.toBe(before);
  await expect(page.locator('main tbody tr').first()).toBeVisible();
  return Date.now() - t0;
}
const mapShown = (page: Page) => page.locator('.map-buttons .mk-cluster, .map-buttons .mk').first();

test('@volume TC-74 browser timings with 10,000 assets', async ({ page }, info) => {
  test.skip(!user || !password, 'GEOASSETS_VOLUME_USER / GEOASSETS_VOLUME_PASSWORD not set (volume instance only)');
  test.skip(info.project.name !== '1366-en', 'runs once, in 1366-en');
  test.setTimeout(600_000);
  await login(page, user!, password!);
  const rows: Row[] = [];
  const measure = async (name: string, limitMs: number, once: () => Promise<number>) => {
    const runs: number[] = [];
    for (let i = 0; i < RUNS; i++) runs.push(await once());
    rows.push({ name, limitMs, runs });
  };
  const nav = async (url: string, shown: () => Promise<void>) => {
    await page.goto('about:blank');
    const t0 = Date.now();
    await page.goto(url);
    await shown();
    return Date.now() - t0;
  };

  await measure('1 Asset list, first page (/assets)', 3000, () => nav('/assets', async () => {
    await expect(countText(page)).toHaveText('Assets: 10000', { timeout: 30_000 });
    await expect(page.locator('main tbody tr')).toHaveCount(20);
  }));
  await measure('2 Map, all assets (/assets/map): markers / clusters shown', 3000, () => nav('/assets/map', async () => {
    await expect(mapShown(page)).toBeVisible({ timeout: 30_000 });
  }));
  await measure('3 Dashboard (/)', 3000, () => nav('/', async () => {
    await expect(page.locator('main .card .big').first()).toHaveText(/^10,?000$/, { timeout: 30_000 });
  }));

  const search = (term: string) => async () => {
    await openList(page);
    await page.getByLabel('Search by asset name or number').fill(term);
    return applyAndWait(page, 10000);
  };
  await measure('4 Search by name, Arabic word "نخيل" → results', 2000, search('نخيل'));
  await measure('5 Search by number "GA-0099" → results', 2000, search('GA-0099'));
  await measure('6 Filter status + category → list', 2000, async () => {
    await openList(page);
    await page.getByLabel('Status', { exact: true }).selectOption({ index: 2 });
    await page.getByLabel('Category', { exact: true }).selectOption({ index: 1 });
    return applyAndWait(page, 10000);
  });
  await measure('7 Same filter, switch to the map → markers', 3000, async () => {
    await openList(page);
    await page.getByLabel('Status', { exact: true }).selectOption({ index: 2 });
    await page.getByLabel('Category', { exact: true }).selectOption({ index: 1 });
    await applyAndWait(page, 10000);
    const t0 = Date.now();
    await page.getByRole('main').getByRole('link', { name: 'Map', exact: true }).click();
    await expect(page).toHaveURL(/\/assets\/map\?/);
    await expect(mapShown(page)).toBeVisible({ timeout: 30_000 });
    return Date.now() - t0;
  });
  await measure('8 Last page of the list (page 500)', 3000, () => nav('/assets?page=500', async () => {
    await expect(countText(page)).toHaveText('Assets: 10000', { timeout: 30_000 });
    await expect(page.locator('main tbody tr').first()).toBeVisible();
    await expect(page.getByText(/500\s*\/\s*500|Page 500/).first()).toBeVisible();
  }));

  const lines = rows.map((r) => {
    const max = Math.max(...r.runs);
    return `| ${r.name} | ${r.limitMs / 1000} s | ${r.runs.map((x) => (x / 1000).toFixed(2)).join(' | ')} | ${(max / 1000).toFixed(2)} | ${max <= r.limitMs ? 'Passed' : 'Failed'} |`;
  });
  console.log(['', '| View / action | Limit | Run 1 | Run 2 | Run 3 | Slowest (s) | Result |', '|---|---|---|---|---|---|---|', ...lines].join('\n'));
  await info.attach('tc-74-timings.md', { body: lines.join('\n'), contentType: 'text/markdown' });
  for (const r of rows) expect.soft(Math.max(...r.runs), r.name).toBeLessThanOrEqual(r.limitMs);
});
