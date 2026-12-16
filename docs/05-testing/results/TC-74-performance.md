# TC-74 — Volume and performance with the initial volume (NFR-05, NFR-06)

| Item | Value |
|---|---|
| Covers | NFR-05, NFR-06, REQ-AST-03 AC2, REQ-MAP-02 AC2 (test-strategy.md, TC-74) |
| Task | T-37 (#46), prepared in T-35 (#43) |
| Data | `seed-10k` on an **empty** data folder: 10,000 active + 200 archived assets, 50 users (`vol01` … `vol50`), 5 categories (README "Other commands") |
| Limits | List first page, map, dashboard **≤ 3 s**; search / filter **≤ 2 s** (NFR-06), measured in the browser |
| Server-side first timings | test-strategy section 13 (T-28, informative): all API calls < 0.2 s |
| Result values | Passed · Failed · Blocked · Not run |

## How to run (human part)
1. Stop the app. Start a volume instance on its own data folder:
   `$env:DataDir="$env:TEMP\geoassets-10k"; $env:GEOASSETS_SEED_PASSWORD="<choose one>"; dotnet run --project src\GeoAssets.Api -- seed-10k`,
   then `dotnet run --project src\GeoAssets.Api` (same window, same `DataDir`).
2. Log in as `vol01` in Chrome. DevTools → Network: "Disable cache" off, no throttling (write it down if you use any).
3. For each row below: reload the page, then read the time until the content is shown (DevTools Performance or a
   stopwatch; write which). Do each 3 times; record the slowest.
4. Check that every view works with this data (paging, clusters, counts).

## Conditions (fill in)
| Condition | Value |
|---|---|
| Date / build | |
| Machine (CPU, RAM) | |
| OS / browser + version | |
| Server | Kestrel on the same machine, SQLite, Release / Debug: |
| Network | localhost |

## Measurements
| # | View / action | Limit | Run 1 | Run 2 | Run 3 | Slowest | Result |
|---|---|---|---|---|---|---|---|
| 1 | Asset list, first page (`/assets`) | 3 s | | | | | |
| 2 | Map, all assets (`/assets/map`), markers and clusters shown | 3 s | | | | | |
| 3 | Dashboard (`/`) | 3 s | | | | | |
| 4 | Search by name (Arabic word, e.g. نخيل) → results | 2 s | | | | | |
| 5 | Search by number (`GA-0099`) → results | 2 s | | | | | |
| 6 | Filter status + category → list | 2 s | | | | | |
| 7 | Same filter, switch to the map → markers | 3 s | | | | | |
| 8 | Last page of the list (page 500) | 3 s | | | | | |

## AI run — T-37 AI part (2026-12-16 09:56–10:02) — informative, not the measurement of record

Automated with `tests/e2e/specs/volume-timings.spec.ts` (`npm run test:volume`, tag `@volume`, not in the gate). Time =
from the action (navigation or "Apply") until the content is shown (count text and 20 rows; dashboard total 10,000;
map: first marker / cluster button); includes a few ms of Playwright overhead. 3 runs per row, slowest counts.

| Condition | Value |
|---|---|
| Build | RC-1 `432065b`, **Release** publish from a clean clone (`out/app`), Production environment |
| Data | `seed-10k` on an empty data folder (loaded in 6.7 s incl. start-up): API dashboard total 10,000 (Good 5,714 / Needs maintenance 2,857 / Out of service 1,429), 200 archived, 50 users |
| Machine | Developer laptop: Intel Core i7-13650HX (14 cores / 20 threads), 24 GB RAM, Windows 11 Pro |
| Browser | Playwright Chromium 160.0.8195.19 (headless), 1366 × 768, English, user `vol01` (Admin) |
| Server / network | Kestrel on the same machine (localhost), SQLite; map tiles: **live** from `tile.openstreetmap.org` over the home internet connection, or **blocked** (grey map) |

| # | View / action | Limit | Tiles blocked (slowest of 3) | Live tiles: run B · C · D (slowest of 3) | Live tiles: runs over the limit |
|---|---|---|---|---|---|
| 1 | Asset list, first page | 3 s | 0.11 | 0.12 · 0.25 · 0.25 | 0 / 9 |
| 2 | Map, all 10,000 | 3 s | 1.84 | **3.92** · 1.71 · 1.59 | 2 / 9 (3.19, 3.92); run A (first, cold): 2.23, **5.22**, **4.82** |
| 3 | Dashboard | 3 s | 0.09 | 0.05 · 0.06 · 0.06 | 0 / 9 |
| 4 | Search, Arabic word | 2 s | 0.15 | 0.09 · 0.12 · 0.12 | 0 / 9 |
| 5 | Search by number | 2 s | 0.14 | 0.08 · 0.11 · 0.12 | 0 / 9 |
| 6 | Filter status + category | 2 s | 0.13 | 0.09 · 0.10 · 0.10 | 0 / 9 |
| 7 | Same filter → map | 3 s | 2.77 | 1.48 · 1.54 · **4.06** | 2 / 9 (4.06, 3.53) |
| 8 | Last page (500) | 3 s | 0.10 | 0.10 · 0.11 · 0.43 | 0 / 9 |

Evidence: `evidence/TC-74/` (one table per run; run A's rows 4–8 were not kept — the console output was cut).

**Diagnosis of the map time** (6 extra loads of `/assets/map`, live tiles, response timings): the map data API answers in
≈ 0.06 s (one 0.40 s); the first OSM tile arrives at 0.35–0.77 s; markers are shown at 1.35–1.63 s. Most of the map
time is the map library loading and grouping 10,000 points (≈ 1.3–1.8 s, also with tiles blocked); the runs over 3 s
happened only with live tiles (5 of 36 map timings over the limit with live tiles; 0 of 6 with tiles blocked).

**AI reading (not a result of record):** list, dashboard, search and filter are far inside NFR-06 in every run. The
map meets 3 s without the internet tile server, but with live OSM tiles it went over 3 s in some runs, and the slowest-
of-3 rule fails in 3 of 4 live runs. NFR-06 says the targets are "not absolute guarantees for every environment or
internet speed" and are verified "under suitable test conditions that are documented". **Whether these live-tile runs
count as a failure (→ bug) or as an internet condition is the user's decision**, together with the user's own browser
measurement below.

## Runs
| Date | Tester | Build / commit | Browser + version | Device | Result | Notes |
|---|---|---|---|---|---|---|
| 2026-12-16 | AI (automated, informative) | 432065b Release | Chromium 160.0.8195.19 headless | i7-13650HX laptop | — (see AI run; classification is the user's) | Map over 3 s in some live-tile runs |
| — | User | — | — | — | **Not run** | T-37 |
