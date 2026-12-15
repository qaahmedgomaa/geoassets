# DC-05 — count line texts (evidence)

Real app, my instance on port 5055, Playwright Chromium, 2026-12-15 (T-22 / T-23 checks). Before the change.

| File | Shows |
|---|---|
| `01-before-count-285-ar-360.png` | Map view, Arabic, 360 px: "285 أصل" (correct Arabic would be "285 أصلًا"; the form changes with the number) |
| `02-before-count-1-en-1366.png` | Map view, English, 1366 px: "1 assets" |

Decision (user, 2026-12-15, D-91): count-neutral texts — Arabic "عدد الأصول: {n}", English "Assets: {n}".
