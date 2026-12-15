import { expect, test, type Page } from '@playwright/test';

// Regression for the user's UI findings (2026-12-15): BUG-04 #63 (C-06 password toggle must sit at the field's end,
// where the field leaves room for it, in Arabic and English) and BUG-03 #62 (C-08 selects as high as text fields).
const user = process.env.GEOASSETS_E2E_USER;
const password = process.env.GEOASSETS_E2E_PASSWORD;

async function useLanguage(page: Page, lang: 'ar' | 'en') {
  await page.addInitScript((l) => localStorage.setItem('geoassets.lang', l), lang);
}

/** The toggle must be inside the padding the input keeps free for it, on the same side. */
async function toggleFits(page: Page, inputSelector: string) {
  return page.evaluate((sel) => {
    const input = document.querySelector<HTMLInputElement>(sel)!;
    const button = input.parentElement!.querySelector('button')!;
    const i = input.getBoundingClientRect(), b = button.getBoundingClientRect(), cs = getComputedStyle(input);
    const onLeft = b.left - i.left < i.right - b.right;
    const room = parseFloat(onLeft ? cs.paddingLeft : cs.paddingRight);
    return { onLeft, room, width: b.width, fits: room >= b.width, dir: cs.direction };
  }, inputSelector);
}

for (const lang of ['ar', 'en'] as const) {
  test(`BUG-04 password toggle does not cover the text (${lang})`, async ({ page }) => {
    await useLanguage(page, lang);
    await page.goto('/login');
    await page.locator('#login-password').fill('a-long-password-for-the-check');
    const r = await toggleFits(page, '#login-password');
    expect(r.fits, JSON.stringify(r)).toBe(true);
    expect(r.onLeft).toBe(lang === 'ar');                                 // the field's end follows the language
    expect(r.dir).toBe(lang === 'ar' ? 'rtl' : 'ltr');
  });

  test(`BUG-03 dropdowns are as high as text fields (${lang})`, async ({ page }) => {
    test.skip(!user || !password, 'GEOASSETS_E2E_USER / GEOASSETS_E2E_PASSWORD not set (CI set-up in T-27)');
    await useLanguage(page, lang);
    await page.goto('/login');
    await page.locator('#login-username').fill(user!);
    await page.locator('#login-password').fill(password!);
    await page.locator('button[type=submit]').click();
    await expect(page.locator('.big').first()).toBeVisible();                // dashboard loaded
    await page.goto('/assets');
    const toggle = page.locator('.filters-toggle');
    await expect(page.locator('#filters')).toBeAttached();
    if (await toggle.isVisible()) await toggle.click();                    // phone / tablet: open the panel
    await expect(page.locator('#f-cat')).toBeVisible();
    const heights = await page.evaluate(() =>
      ['f-q', 'f-cat', 'f-status', 'f-from', 'f-to'].map((id) => Math.round(document.getElementById(id)!.getBoundingClientRect().height)));
    expect(heights).toEqual([44, 44, 44, 44, 44]);
  });
}
