# SPIKE — DGA Platforms Code React package under our CSP (CR-05, D-120)

| Item | Value |
|---|---|
| Purpose | Evidence for the user's choice **B1** (use the package) or **B2** (own components from official DGA specs). The AI does not choose (D-120) |
| Package | `platformscode-new-react` **0.1.45** (ISC) → `@platformscode/core` **0.0.52** (MIT, Stencil web components) → `@platformscode/icons` 0.0.11, `apexcharts` 4.7.0, `@stencil/react-output-target` 1.9.0 (+ `html-react-parser`) |
| Where | Scratch copy of `web/` (outside the repository), `npm install --ignore-scripts`; branch `spike/dga-package`, **nothing merged** |
| Stack | React 19.3.1, Vite 8.4.2, TypeScript 6.0.3 (same versions as `web/package.json`) |
| CSP | **Our production CSP, unchanged** (copied from `SecurityHeadersMiddleware.BuildCsp`, OSM tile host): `default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self' https://tile.openstreetmap.org; worker-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` |
| Runs | Chromium (Playwright), Arabic RTL and English LTR, 1366 px and 360 px; axe-core 4.14.1 (MPL-2.0, scratch only); one comparison run **without** the CSP to separate CSP effects from other problems |
| Date / time box | 2026-12-29, AI, ≈ 20:51–21:00 by the machine clock (within the 60-min box) |
| Evidence | [`spike-dga/with-our-csp/`](spike-dga/with-our-csp/) (screenshots + `spike-report.json` with every console line, CSP event and axe result), [`spike-dga/without-csp-comparison/`](spike-dga/without-csp-comparison/), [`spike-dga/harness/`](spike-dga/harness/) (page, build config, harness) |

## Result against the criteria

| Criterion | Result | Evidence |
|---|---|---|
| **Zero CSP violations** under our CSP | **FAIL — 5 violations per page** (all 4 runs): `style-src-elem`, blocked `inline` `<style>` elements inserted into `<head>` by the bundle (`spike-*.js:25`). Content: the package's global CSS reset (`html,body,div,span,…`) | `with-our-csp/spike-report.json` → `cspViolations`, `headStyles`. Comparison run without CSP: 0 |
| **Zero external requests** | **PASS — 0** (all requests to our origin; fonts are bundled: IBM Plex Sans Arabic woff + woff2 from the package). Note: `dga-carousel-v2.js` contains a `fonts.googleapis.com/css2` reference (component not used here) | `external: []` in every run |
| **No axe serious / critical** | **FAIL** — **critical** `button-name` (1 node), **critical** `label` (4 form elements without a label although `label` was set), **serious** `role-img-alt` (6 icons with `role="img"` and no text); also moderate `heading-order` (1, may come partly from the spike page's own `h1`) and minor `empty-table-header` (1). Same with and without CSP | `axe` in both reports |
| **Works RTL + LTR** | **FAIL (partly works)** — direction mirrors correctly for labels, inputs, the dropdown chevron, the table checkboxes and the dialog buttons. But: **header does not render** (`TypeError: Class constructors cannot be invoked without 'new'`, also without CSP; a second error `Cannot read properties of undefined (reading 'name')` without CSP); side menu (`dga-slideout-menu`, `open`) not visible; card and KPI show **fixed English texts** on the Arabic page ("Primary Action", "Secondary Action", "View Report", "vs last month"); without CSP, Arabic text is **cut off at the right edge** (RTL overflow) | Screenshots `spike_ar_*.png`, `spike_en_*.png` in both folders; `consoleErrors` |

**Overall: FAIL** (3 of 4 criteria fail).

## Other findings

| Topic | Finding |
|---|---|
| How styles load | 19 shadow-DOM components use **adopted stylesheets** (allowed by our CSP). Non-shadow components (header, text input, data table, metric, inline alert, slide-out menu) and the global reset rely on `<style>` elements → **blocked** → those components lose their styles under our CSP (compare the two screenshot folders: alert and KPI frames appear only without CSP). 23 elements carry `style` attributes set from script (no violation reported for those) |
| Bundle size | Spike page JS **4,106 KB (659 KB gzip)** vs. the same React shell without the package **219 KB (68 KB gzip)** → the package adds **≈ 3,887 KB JS (≈ 591 KB gzip)** + **123 KB CSS (16 KB gzip)** + 8 font files (≈ 820 KB woff / woff2; partly duplicates our own Plex files, D-117). The package's entry imports all ≈ 120 components (incl. charts) |
| React / Vite compatibility | Builds with Vite 8 / React 19 without errors (one chunk-size warning). Runtime: the header error above. Custom elements are defined and render (button, inputs, dropdown, card, metric, alert, modal) |
| Icons | 14 "GDS Icons Warning: Could not load icon …" per page: icons must be registered (`addIcons`) — DGA icons come inside the package (relevant to D-116) |
| Documentation | `platformscode-new-react` ships **no README**; props had to be read from the TypeScript declarations (`components.d.ts`). The data table showed placeholder headers ("Test") and empty rows with the `columns` / `data` props given — usage or bug, not decidable without docs |
| Publisher | npm repository field of `@platformscode/core` points to the public Ionic `stencil-component-starter` template, not a DGA repository; maintainers' e-mails are at azmx.sa (addresses not reproduced here). Relation to DGA **UNVERIFIED** from npm; the user read on `/developing` that DGA lists this package |
| Install | No install / post-install scripts in either package (checked with `npm view … scripts` before installing); installed with `--ignore-scripts` anyway |
| Accessibility note | axe checks only what it can detect; a manual check (keyboard, screen reader) was not done in the spike |

## What would be needed to use the package (B1) — facts, not a recommendation

1. Every `<style>` injection would have to stop or move to a same-origin file, **or** our CSP would have to allow inline styles (`'unsafe-inline'` or nonces / hashes) — the CSP is not relaxed without the user's decision (D-114).
2. The critical / serious axe findings would need fixes or wrappers (labels, button names, icon alternatives).
3. The header error, the hidden side menu, the fixed English texts and the RTL clipping would need fixes or workarounds — in a package at version 0.x without documentation.
4. ≈ 0.6 MB gzip more JavaScript per page load.

## Not done (time box / scope)

Pagination, breadcrumbs, toast and empty / error states were not rendered (listed for B, not required in the spike's list). No Firefox / Edge run. No keyboard or screen-reader check.

**Stop:** the user decides B1 or B2 from this result (D-120).
