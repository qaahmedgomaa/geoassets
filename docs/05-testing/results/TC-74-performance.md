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

## Runs
| Date | Tester | Build / commit | Browser + version | Device | Result | Notes |
|---|---|---|---|---|---|---|
| — | User | — | — | — | **Not run** | T-37 |
