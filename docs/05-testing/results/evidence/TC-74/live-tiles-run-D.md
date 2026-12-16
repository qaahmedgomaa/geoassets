# TC-74 AI run (live-tiles-run-D) — Playwright Chromium 160.0.8195.19, RC-1 432065b Release, seed-10k, user vol01 (1366x768, en)

| View / action | Limit | Run 1 | Run 2 | Run 3 | Slowest (s) | Result |
|---|---|---|---|---|---|---|
| 1 Asset list, first page (/assets) | 3 s | 0.09 | 0.07 | 0.25 | 0.25 | Passed |
| 2 Map, all assets (/assets/map): markers / clusters shown | 3 s | 1.28 | 1.59 | 1.57 | 1.59 | Passed |
| 3 Dashboard (/) | 3 s | 0.06 | 0.05 | 0.05 | 0.06 | Passed |
| 4 Search by name, Arabic word "نخيل" → results | 2 s | 0.12 | 0.10 | 0.11 | 0.12 | Passed |
| 5 Search by number "GA-0099" → results | 2 s | 0.11 | 0.12 | 0.12 | 0.12 | Passed |
| 6 Filter status + category → list | 2 s | 0.08 | 0.10 | 0.08 | 0.10 | Passed |
| 7 Same filter, switch to the map → markers | 3 s | 4.06 | 3.53 | 2.07 | 4.06 | Failed |
| 8 Last page of the list (page 500) | 3 s | 0.39 | 0.43 | 0.43 | 0.43 | Passed |
