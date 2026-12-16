# TC-74 AI run (live-tiles-run-B) — Playwright Chromium 160.0.8195.19, RC-1 432065b Release, seed-10k, user vol01 (1366x768, en)

| View / action | Limit | Run 1 | Run 2 | Run 3 | Slowest (s) | Result |
|---|---|---|---|---|---|---|
| 1 Asset list, first page (/assets) | 3 s | 0.12 | 0.11 | 0.10 | 0.12 | Passed |
| 2 Map, all assets (/assets/map): markers / clusters shown | 3 s | 1.79 | 3.19 | 3.92 | 3.92 | Failed |
| 3 Dashboard (/) | 3 s | 0.05 | 0.04 | 0.05 | 0.05 | Passed |
| 4 Search by name, Arabic word "نخيل" → results | 2 s | 0.09 | 0.08 | 0.09 | 0.09 | Passed |
| 5 Search by number "GA-0099" → results | 2 s | 0.07 | 0.08 | 0.08 | 0.08 | Passed |
| 6 Filter status + category → list | 2 s | 0.09 | 0.08 | 0.09 | 0.09 | Passed |
| 7 Same filter, switch to the map → markers | 3 s | 0.99 | 1.48 | 1.01 | 1.48 | Passed |
| 8 Last page of the list (page 500) | 3 s | 0.10 | 0.09 | 0.09 | 0.10 | Passed |
