# Visual approval package and visual baselines (Phase 02)

- **What:** 92 full-page screenshots of the prototype: 23 views (SCR-01 … SCR-09 with key states, DLG-01 … DLG-07,
  component gallery) × Arabic and English × 360 px and 1366 px. Taken 2026-12-13 (Chromium 156, Windows 11, system fonts).
- **Name:** `<view>_<ar|en>_<360|1366>.png`, e.g. `SCR-06-asset-form-add_ar_360.png`.
- **List of views and their Features:** `design.md` section 11. **How they are used later:** `design.md` section 10.2.
- **Check:** `capture-report.json` (no horizontal scrolling, no script errors in any screenshot).
- **Re-create:** `node docs/02-product-design/tools/capture-screens.js [chrome.exe]` (needs Playwright for Node).
  Re-create only through a design change (DC-NN) after approval; never overwrite baselines to make a test pass.
- The dark bar at the top is the prototype's demo control bar; dashed "Could · F-11" tags are prototype annotations.
  Neither is part of the product.
- **Status:** pending visual approval by the Business Owner (joint review).
- **Re-captured 2026-12-13 (user's visual review, D-72) — 12 files only**, chosen by comparing captures of the old and
  the new prototype on the same machine: `GALLERY-components_{ar,en}_{360,1366}` (C-07, C-21), and at 1366 px
  `SCR-03-asset-list`, `SCR-03-empty-state`, `SCR-04-asset-map`, `SCR-04-map-error` (`_ar`, `_en`) — the date filters
  now show the calendar button (DC-01, DC-02, BUG-01). The other 80 baselines are unchanged.
- **Note for visual regression (Phase 04/05):** a fresh capture of the *unchanged* prototype on the same machine differs
  slightly from the committed baselines in every image (rendering noise, e.g. anti-aliasing and the dialog backdrop).
  Comparisons therefore need a tolerance and masks (design.md 10.2); never compare old baselines with a new machine
  without a human look.
- **Re-captured 2026-12-13 for DC-03 (toast top center, D-73) — 4 files only:** `GALLERY-components_{ar,en}_{360,1366}`
  (C-21 description). No screen baseline shows a toast, so no other file changed (old-vs-new comparison).
