# Automated tests — evidence (test-strategy 6.2)

## RC-1 — release candidate at the start of Phase 05 (T-35, Refs #43)

| Item | Value |
|---|---|
| Commit | `432065b` (main, 2026-12-15 ≈20:10) |
| CI run | [#97](https://github.com/qaahmedgomaa/geoassets/actions/runs/49611742807) — **success**: build-test, e2e |
| Web (Vitest) | 147 passed |
| .NET | unit 88 · repository 20 · API 109 — all passed (SQLite; Oracle only from T-34) |
| E2E gate (Chromium, 360-ar and 1366-en, live tiles blocked, D-92) | 34 passed, 2 skipped (TD-free) |
| Visual capture | 2 passed; artifact `visual-capture`; review page `docs/05-testing/visual-review/index.html` (TC-81a) |
| Live-tile check | nightly `live-osm.yml` (not part of the gate, D-90) |
| Artefacts | Playwright report and coverage in the CI run |

## Phase 05 entry (test-strategy 7.3) — checked by the AI on RC-1, 2026-12-15

| # | Entry condition | State | Evidence |
|---|---|---|---|
| 1 | Phase 04 tasks of plan.md done | **Not met yet** (re-checked 2026-12-15 after D-95): 12 tasks moved to Done on the user's checks (T-08, T-09, T-10, T-12, T-18, T-19, T-21, T-22, T-23, T-24, T-25, T-33). Still **In Review**: T-26 (#40, permission matrix: no user check), T-27 (#41, "visual diffs reviewed by a person" = visual review page), T-28 (#42, `build.ps1 -Run -Demo` from a clean clone by the user). Steps are in each issue's comment | GitHub Project; D-95 |
| 2 | CI green on main | Met | run #97 |
| 3 | Clean clone runs with one command | Met with a port change — fresh `git clone` of 432065b → `scripts/build.sh` (npm ci, lint, typecheck, all tests, publish) **exit 0 in 5 min 4 s**; the published app started like `--run --demo` but on port 5057 (5000 was in use by the user's app): health ok, `/login` 200, demo `admin` log in 200, dashboard total 45, demo data loaded on first start. Node 22 first in PATH (`.nvmrc`) | this file; WORKLOG |
| 4 | Demo and 10k seeds work | Met | T-28: `DemoModeTests` (TC-91), seed-10k 10,200 assets in 2.0 s (test-strategy 13) |
| 5 | No known open Critical defect | Met — no open bug at all (BUG-01 … BUG-11 closed) | GitHub Issues |
