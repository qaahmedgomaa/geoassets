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
