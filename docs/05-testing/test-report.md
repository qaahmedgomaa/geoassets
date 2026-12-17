# GeoAssets — Test report (Phase 05, test-strategy 9.1 item 5)

| Item | Value |
|---|---|
| Task | T-40 (Refs #49) |
| Version | **1.2** — release regression for v1.0.0 accepted (D-110, 2026-12-17; section 11); TC-82 passed in T-32. 1.1 — BO decisions recorded (2026-12-17, D-98 … D-106). 1.0 — final for Phase 05 (0.1 draft 2026-12-16 1a8bb5e; 1.0 adds the user's runs of 2026-12-16: BUG-16 retest, TC-70, TC-80, TC-81, TC-83) |
| Date | 2026-12-16 |
| Author | AI (Claude), for the user (tester) and the Business Owner |
| Build under test | `main` at `0e3bbb6` (RC-1 `432065b` + fixes BUG-12 … BUG-16 + DC-06 / -07 / -09 documents). CI [#119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) green. Later commits change documents only (no app code) |
| Database | SQLite only. **Oracle: designed for, not yet tested** (T-34, after delivery, ADR-11) |
| Related | [`feature-acceptance.md`](feature-acceptance.md) (gate per Feature, 139 ACs) · [`results/`](results/) (runs, evidence) · [`results/known-issues.md`](results/known-issues.md) |

## 1. Scope

| In scope | Out of scope / not run |
|---|---|
| Features F-01 … F-10 (Must) on the built app; NFR-01 … NFR-10 checks of test-strategy 9.1 item 2; visual review against the approved prototype (TC-81a); volume with 10,000 assets (TC-74); exploratory session (T-38) | F-11 (Could) — deferred (D-75, CR-04), TC-85 Not run · TC-86 — only if TQ-05 is confirmed (not confirmed; no lockout built, technical-spec R-11) · TC-84 Postman — optional · Oracle (T-34) · concurrent-users load (removed, CR-01) · TC-90 clean machine — Phase 06 |

## 2. Test environments and conditions

| Level | Environment |
|---|---|
| Unit, repository, API | .NET 10, SQLite, GitHub Actions `ubuntu-latest` (CI) |
| Web unit (Vitest) | Node 22, jsdom (CI and local) |
| E2E gate | Playwright Chromium, projects `360-ar` and `1366-en`, live map tiles blocked (D-90, D-92); nightly `live-osm.yml` checks real tiles outside the gate |
| Manual (user) | Windows 11, Chrome 138.0.7204.184, localhost:5000, AR and EN, widths 360 / 400 / 768 / 1366 / 1920 (browser checklist 2026-12-15, retests 2026-12-15 / 16). TC-70 also on **Edge 140.0.3485.94** and **Firefox 159.0.1**. **Safari not tested** (no Mac or iPhone) |
| Volume (TC-74) | `seed-10k` (10,000 active + 200 archived, 50 users), port 5059, Chrome 138, DevTools "Disable cache". **Server and browser on the same machine — no real network latency** |

## 3. Results per test case

### 3.1 Automated (CI #119, commit 0e3bbb6)

| Suite | Result |
|---|---|
| .NET unit | 88 passed |
| .NET repository (SQLite) | 20 passed |
| .NET API (SQLite) | 109 passed |
| Web unit (Vitest) | 156 passed |
| E2E gate (Chromium) | 37 passed, 3 skipped — the 360-ar copies of tests that run once, in 1366-en (map-markers, map-retry, rtl-responsive) |
| Visual capture | 2 passed |
| Static checks | format, analyzers (warnings as errors), `tsc --noEmit`, ESLint, vulnerability gates — green |

Every automated TC of the traceability matrix (TC-01 … TC-64, TC-87 … TC-89, TC-91) is named in at least one test
(checked 2026-12-16 by search of `tests/` and `src/`); all passed in CI #119.

### 3.2 Manual and special

| TC | Title (short) | Result | Run / evidence |
|---|---|---|---|
| TC-70 | Main flows on Chrome, Edge, Firefox, Safari (NFR-01) | Passed on Chrome, Edge, Firefox · **Safari Not run (gap)** | [TC-70](results/TC-70.md), 2026-12-16 |
| TC-71 | Widths 360 … 1920, long text, touch targets | Passed | [TC-71](results/TC-71.md), 2026-12-15 |
| TC-72 | Every screen AR / EN, dates, digits | Passed | [TC-72](results/TC-72.md), 2026-12-15 |
| TC-73 | Keyboard: picker, dialogs, password toggle | Passed | [TC-73](results/TC-73.md), 2026-12-15 |
| TC-74 | Volume and performance, 10,000 assets | Passed (all ≤ 3 s / ≤ 2 s) | [TC-74](results/TC-74-performance.md), 2026-12-16 |
| TC-75 | Map look, markers, clusters, popup | Passed (after BUG-07 retest) | [TC-75](results/TC-75.md) |
| TC-76 | Users screen | Passed | [TC-76](results/TC-76.md) |
| TC-77 | Categories screen | Passed (after BUG-11 retest) | [TC-77](results/TC-77.md) |
| TC-78 | Asset form | Passed (after BUG-08 retest) | [TC-78](results/TC-78.md) |
| TC-79 | Dashboard look | Passed | [TC-79](results/TC-79.md) |
| TC-80 | Usability: one click from the menu; every error says what to do (NFR-09) | Passed | [TC-80](results/TC-80.md), 2026-12-16 |
| TC-81a | Visual review against the approved prototype | Passed (after the BUG-12 … BUG-16 retests, D-94) | [TC-81a](results/TC-81a-visual-review.md): 92 pairs, 58 Accepted, 28 DC, 6 Bug |
| TC-81 | Data protection (NFR-07, NFR-08) | Passed | [TC-81](results/TC-81.md), 2026-12-16 (manual part); automated part: TC-20 permission matrix, TC-30 … TC-34 (CI #119) |
| TC-82 | Map licence: attribution visible; no API key in package | **Passed — in T-32 (Phase 06, D-97):** package check 6 / 6 on the v1.0.0 release zip (`release.yml` run 50033839310) | Attribution: TC-75 / TC-81a screens show "Powered by Esri"; key search of the package belongs to T-32 (Phase 06); automated `AuthEndpointTests` checks `/api/config` has no `apiKey` |
| TC-83 | Unknown route → "Page not found" (MSG-40) | Passed | [TC-83](results/TC-83.md), 2026-12-16, AR and EN; automated: `frame.test.tsx` (CI #119) |
| TC-84 | Postman exploratory | Not run (optional) | — |
| TC-85 | Field-capture helpers (Could) | Not run | F-11 deferred (D-75) |
| TC-86 | Login lockout | Not applicable | Only if TQ-05 is confirmed |
| T-38 | Exploratory session (save, delete, sessions, inputs) | Passed, no bugs | [exploratory-2026-12-16](results/exploratory-2026-12-16.md); 2 observations → PRO-20, PRO-21 (BO list) |

## 4. Results per Feature (test-strategy 7.2)

Details and evidence per AC: [`feature-acceptance.md`](feature-acceptance.md).

| Feature | 1 Tasks Done | 2 Mandatory TCs Passed | 3 ACs verified | 4 No open Critical / High | 5 BO accepts | State |
|---|---|---|---|---|---|---|
| F-01 Sign-in and session | ✓ | ✓ | ✓ 9 / 9 | ✓ | — | Ready for BO acceptance |
| F-02 User management | ✓ | ✓ | ✓ | ✓ | — | Ready for BO acceptance |
| F-03 Asset categories | ✓ | ✓ | ✓ | ✓ | — | Ready for BO acceptance |
| F-04 Asset records | ✓ | ✓ | ✓ (1 Could AC not run) | ✓ | — | Ready for BO acceptance |
| F-05 Asset photo | ✓ | ✓ | ✓ (1 Could AC not run) | ✓ | — | Ready for BO acceptance |
| F-06 Nearby-asset warning | ✓ | ✓ | ✓ | ✓ | — | Ready for BO acceptance |
| F-07 List, details, search, filters | ✓ | ✓ | ✓ | ✓ | — | Ready for BO acceptance |
| F-08 Interactive map | ✓ | ✓ | ✓ | ✓ | — | Ready for BO acceptance |
| F-09 Dashboard | ✓ | ✓ | ✓ | ✓ | — | Ready for BO acceptance |
| F-10 Bilingual, Saudi context | ✓ | ✓ (TC-80 Passed 2026-12-16) | ✓ | ✓ | — | Ready for BO acceptance |
| F-11 Field-capture helpers (Could) | — | — | — | — | — | Deferred (D-75); does not block |

How ACs were ticked: 137 of 139 ACs have a Passed TC. Where a TC's catalogue row names the AC, the row says
**AC-level**; otherwise it says **REQ-level** (the REQ's TCs in traceability-matrix section 1). The 2 not ticked
are the Could ACs of F-11. The user may spot-check REQ-level rows.

## 5. Bugs

### 5.1 By severity (Phases 04 and 05; GitHub, 2026-12-16)

| Severity | Found | Open | Bugs |
|---|---|---|---|
| Critical | 0 | 0 | — |
| High | 2 | 0 | BUG-02 #61 (OSM tiles blocked), BUG-05 #66 (sideways scroll on long title) |
| Medium | 4 | 0 | BUG-01 #60, BUG-04 #63, BUG-07 #69, BUG-12 #74 |
| Low | 10 | 0 | BUG-03 #62, BUG-06 #67, BUG-08 #70, BUG-09 #71, BUG-10 #72, BUG-11 #73, BUG-13 #75, BUG-14 #76, BUG-15 #77, BUG-16 #82 |
| **Total** | **16** | **0** | |

Phase 02 design-review bugs (#55 VR-01, #58 VR-04, both Medium, closed) are counted in Phase 02, not here.

### 5.2 Defects found per phase

| Phase | Bugs | Found by |
|---|---|---|
| 04 Implementation | 11 (BUG-01 … BUG-11) | User's browser checklist and C1 / C2 review scripts |
| 05 Testing & QA | 5 (BUG-12 … BUG-16) | TC-81a visual review (BUG-12, -13, -15, -16 via DC-08), console check (BUG-14) |

Every bug was fixed test-first (a test that failed before the fix), retested by the user with evidence and closed
by the user. **No bug is open** (GitHub, 2026-12-16).

### 5.3 Documentation defects and test-data hygiene (Phase 05)

| Item | Severity | Found by | State |
|---|---|---|---|
| `technical-spec.md` header said version 1.2 while its change log had 1.3 and 1.4 | Low (document) | User's review | Fixed: header 1.5, log entry 1.5 |
| `technical-spec.md` section 13: stray `---|---|---|---|` line and 7 leftover duplicate rows P-13 … P-19 (old wording) | Low (document) | User's review | Fixed: removed; the decided table stays |
| 2 leftover active test accounts (`demo-viewer-095847`, `demo-viewer-100415`) from the early C1 review script on the tester's instance; `tc81user` from TC-81 | Hygiene (test data, not a product defect) | User, TC-81 | Deactivated by the user. Test scripts must clean up the accounts they create — note for future scripts |

## 6. Design changes from testing

| DC | Decision (user, D-96) | Next |
|---|---|---|
| DC-06 row links shown as links #78 | Accepted | **BO approval** (visible change) |
| DC-07 counter at the end of the line #79 | Accepted | **BO approval** |
| DC-08 location error under Coordinates #80 | Rejected → BUG-16 | BUG-16 fixed, retested, closed |
| DC-09 single action = primary button #81 | Accepted, with a C-01 rule | **BO approval** |

## 7. Known issues

| # | Issue | Severity | Workaround | Planned fix |
|---|---|---|---|---|
| KI-01 | 2 console errors "Refused to apply inline style … style-src 'self'" from the ArcGIS SDK on map pages | Not a defect — no visible effect (accepted by the user, D-81) | None needed | None: CSP stays strict (ADR-02 E11) |
| — | TC-74 timings measured with server and browser on one machine | Condition, not a defect | — | Re-measure on the organization's network if required |

## 8. Gaps

| Gap | Why | Effect |
|---|---|---|
| **Safari** (TC-70) | No Mac or iPhone available to the tester | NFR-01 met for Chrome, Edge and Firefox only. **Safari support is not claimed** (test report, release notes). Needs the BO's written acceptance of this gap (test-strategy 7.3 exit) |
| TC-82 package key search | ~~Needed the reviewer package~~ — **closed: passed in T-32** (section 11) | None |
| TC-84 Postman, TC-86 lockout, TC-85 (Could) | Optional / conditional (TQ-05 not confirmed) / F-11 deferred | None |
| Oracle | T-34 after delivery (D-67) | Release notes: "designed for, not yet tested" |
| TC-74 network | Server and browser on one machine | Timings exclude real network latency |

## 9. Planned vs actual test time (Phase 05)

| Task | Estimate (min) | Actual (min) | Source |
|---|---|---|---|
| T-35 start, RC-1, templates | 10 | 25 (AI) | WORKLOG 2026-12-15 |
| T-36 browsers, widths | 35 | TC-71 in the browser checklist (2026-12-15); TC-70 3 browsers (2026-12-16) — user's time not logged | WORKLOG |
| T-37 volume TC-74 | 20 | 22 (AI) + user's measurement | WORKLOG 2026-12-16 |
| T-38 exploratory | 20 | 14 (user) | WORKLOG 2026-12-16 |
| T-39 bug fixing, retest | 60 | 141 (AI: 113 BUG-12 … BUG-15 and findings, 8 DC analysis, ≈ 20 BUG-16) | WORKLOG 2026-12-16 |
| T-40 report, Feature evidence, gate | 20 | ≈ 50 (AI: draft ≈ 30, 1.0 ≈ 20) | WORKLOG 2026-12-16 |
| T-43 manual TCs, visual review | 45 | **150 (user's visual review, 10:00–12:30)** + manual TC runs; review page built by the AI (in T-35 time) | WORKLOG 2026-12-16 |
| **Total** | **210** | **≈ 250 AI + ≥ 164 user (150 visual review + 14 exploratory; other manual runs not timed)** | ≈ 2× the plan. Causes: T-39 (BUG-12 needed a second fix after it was reproduced on Chrome 138) and T-43 (the visual review of 92 pairs took 150 min against 45 planned) |

## 10. System acceptance gate (test-strategy 9.1) — re-checked by the AI, 2026-12-16

| # | Condition | State |
|---|---|---|
| 1 | All Must Features Done (F-01 … F-10) | **Met** — gate items 1–4 met; **accepted by the BO (D-98, 2026-12-17)** |
| 2 | NFR checks under documented conditions | **Met; Safari gap accepted by the BO (D-99); performance accepted within the documented conditions (D-101):** NFR-01 Chrome, Edge, Firefox (TC-70) — **Safari not tested**; NFR-02, -03, -04 (TC-71, -72, -75); NFR-05, -06 (TC-74, one machine); NFR-07, -08 (TC-20, TC-30 … TC-34, TC-81); NFR-09 (TC-80); NFR-10 attribution (TC-75, TC-81a) — **package key search (TC-82) in the release gate** |
| 3 | No open Critical or High bug; open Medium / Low only with BO agreement | **Met** — no open bug at all |
| 4 | Known issues listed | **Met** (section 7) |
| 5 | Test report written | **Met** (this document, 1.0) |
| 6 | BO accepts the system | **Met for Release & Delivery** (D-98 … D-104, 2026-12-17). **Final project acceptance pending** (D-106): after the BO tries the release and the personal discussion |

**Phase 05 exit** (test-strategy 7.3) = the gate above, or the BO accepts the listed gaps in writing. **BO decisions 2026-12-17:** D-98 … D-106 (`docs/reviews/review-04-2026-12-17.md`). Phase 05 is **closed**.

## 11. Release regression — v1.0.0 (Phase 06, test-strategy 9.2 item 5) — added 2026-12-17

**Scope decided by the BO (D-110):** full automated suite + package check + TC-90. Manual checklists TC-70 … TC-83 are
not repeated: since their last pass the only app-side change is BUG-17's fix (a045143, 6 lines in
`GeoAssets.Api.csproj`: the local `data` folder is no longer published), which changes how the package is built, not
the app's code or behaviour.

| Check | Build | Result | Evidence |
|---|---|---|---|
| Full automated suite (build, lint, unit, integration, E2E), NuGet vulnerable-package check, `npm audit` (high+) | Tag `v1.0.0` = 34f305c | **Passed** | `ci.yml` run [50033822454](https://github.com/qaahmedgomaa/geoassets/actions/runs/50033822454) (jobs build-test and e2e) and `release.yml` run [50033839310](https://github.com/qaahmedgomaa/geoassets/actions/runs/50033839310) green on 34f305c |
| Package check incl. **TC-82** (no data / key / log files, no API key, demo + localhost settings, no personal data, no test data) | Release zip | **Passed 6 / 6** | `package-check.txt` on the release; [`package-check.md`](../06-release/package-check.md) |
| **TC-90** clean machine (by the user, Windows Sandbox — accepted, D-109) | Draft release zip, SHA-256 `a8227311…3d252004` | **Passed**, steps 1–11 | [`TC-90-clean-machine.md`](../06-release/TC-90-clean-machine.md), [`evidence/TC-90/`](../06-release/evidence/TC-90/README.md) |
| Published zip = tested zip (D-111) | Public release asset | **Same** SHA-256 and size (AI download without sign-in, 2026-12-17) | `decisions-log.md` D-111 |

Bugs in Phase 06: **BUG-17** (#83, Medium) — found by the package check before any release, fixed, retested and closed
by the user. No open bug.
