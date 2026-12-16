# GeoAssets — Test report (Phase 05, test-strategy 9.1 item 5)

| Item | Value |
|---|---|
| Task | T-40 (Refs #49) |
| Version | 0.1 — **draft**: written before the last manual runs (section 8). Final when they are recorded |
| Date | 2026-12-16 |
| Author | AI (Claude), for the user (tester) and the Business Owner |
| Build under test | `main` at `0e3bbb6` (RC-1 `432065b` + fixes BUG-12 … BUG-16 + DC-06 / -07 / -09 documents). CI [#119](https://github.com/qaahmedgomaa/geoassets/actions/runs/49798808546) green |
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
| Manual (user) | Windows 11, Chrome 138.0.7204.184, localhost:5000, AR and EN, widths 360 / 400 / 768 / 1366 / 1920 (browser checklist 2026-12-15, retests 2026-12-15 / 16) |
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
| TC-70 | Main flows on Chrome, Edge, Firefox, Safari (NFR-01) | **Not run** | T-36 #44 — needs the user |
| TC-71 | Widths 360 … 1920, long text, touch targets | Passed | [TC-71](results/TC-71.md), 2026-12-15 |
| TC-72 | Every screen AR / EN, dates, digits | Passed | [TC-72](results/TC-72.md), 2026-12-15 |
| TC-73 | Keyboard: picker, dialogs, password toggle | Passed | [TC-73](results/TC-73.md), 2026-12-15 |
| TC-74 | Volume and performance, 10,000 assets | Passed (all ≤ 3 s / ≤ 2 s) | [TC-74](results/TC-74-performance.md), 2026-12-16 |
| TC-75 | Map look, markers, clusters, popup | Passed (after BUG-07 retest) | [TC-75](results/TC-75.md) |
| TC-76 | Users screen | Passed | [TC-76](results/TC-76.md) |
| TC-77 | Categories screen | Passed (after BUG-11 retest) | [TC-77](results/TC-77.md) |
| TC-78 | Asset form | Passed (after BUG-08 retest) | [TC-78](results/TC-78.md) |
| TC-79 | Dashboard look | Passed | [TC-79](results/TC-79.md) |
| TC-80 | Usability: one click from the menu; every error says what to do (NFR-09) | **Not run** | Mandatory for F-10 — needs the user |
| TC-81a | Visual review against the approved prototype | **Failed until BUG-16 retest** (D-94) | [TC-81a](results/TC-81a-visual-review.md): 92 pairs, 58 Accepted, 28 DC, 6 Bug |
| TC-81 | Data protection (NFR-07, NFR-08) | **Not run** (manual part) | Automated part Passed: TC-20 permission matrix, TC-30 … TC-34 (CI #119); T-26 Viewer checks by the user (D-95) |
| TC-82 | Map licence: attribution visible; no API key in package | **Not run** | Attribution: TC-75 / TC-81a screens show "Powered by Esri"; key search of the package belongs to T-32 (Phase 06); automated `AuthEndpointTests` checks `/api/config` has no `apiKey` |
| TC-83 | Unknown route → "Page not found" (MSG-40) | **Not run** (manual) | Automated equivalent Passed: `frame.test.tsx` "unknown page shows MSG-40" (CI #119); SCR-09-page-not-found reviewed in TC-81a |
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
| F-04 Asset records | ✓ | ✓ | ✓ (1 Could AC not run) | ✓ (open Low: BUG-16, Retest) | — | Ready after BUG-16 retest |
| F-05 Asset photo | ✓ | ✓ | ✓ (1 Could AC not run) | ✓ | — | Ready for BO acceptance |
| F-06 Nearby-asset warning | ✓ | ✓ | ✓ | ✓ | — | Ready for BO acceptance |
| F-07 List, details, search, filters | ✓ | ✓ | ✓ | ✓ | — | Ready for BO acceptance |
| F-08 Interactive map | ✓ | ✓ | ✓ | ✓ | — | Ready for BO acceptance |
| F-09 Dashboard | ✓ | ✓ | ✓ | ✓ | — | Ready for BO acceptance |
| F-10 Bilingual, Saudi context | ✓ | **✗ TC-80 Not run** | ✓ | ✓ | — | **In Test** until TC-80 Passed |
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
| Low | 10 | **1** | BUG-03 #62, BUG-06 #67, BUG-08 #70, BUG-09 #71, BUG-10 #72, BUG-11 #73, BUG-13 #75, BUG-14 #76, BUG-15 #77, **BUG-16 #82 (Fixed → Retest)** |
| **Total** | **16** | **1** | |

Phase 02 design-review bugs (#55 VR-01, #58 VR-04, both Medium, closed) are counted in Phase 02, not here.

### 5.2 Defects found per phase

| Phase | Bugs | Found by |
|---|---|---|
| 04 Implementation | 11 (BUG-01 … BUG-11) | User's browser checklist and C1 / C2 review scripts |
| 05 Testing & QA | 5 (BUG-12 … BUG-16) | TC-81a visual review (BUG-12, -13, -15, -16 via DC-08), console check (BUG-14) |

Every bug was fixed test-first (a test that failed before the fix), retested by the user with evidence and closed
by the user — except BUG-16, which waits for the retest.

## 6. Design changes from testing

| DC | Decision (user, D-96) | Next |
|---|---|---|
| DC-06 row links shown as links #78 | Accepted | **BO approval** (visible change) |
| DC-07 counter at the end of the line #79 | Accepted | **BO approval** |
| DC-08 location error under Coordinates #80 | Rejected → BUG-16 | Retest |
| DC-09 single action = primary button #81 | Accepted, with a C-01 rule | **BO approval** |

## 7. Known issues

| # | Issue | Severity | Workaround | Planned fix |
|---|---|---|---|---|
| KI-01 | 2 console errors "Refused to apply inline style … style-src 'self'" from the ArcGIS SDK on map pages | Not a defect — no visible effect (accepted by the user, D-81) | None needed | None: CSP stays strict (ADR-02 E11) |
| — | TC-74 timings measured with server and browser on one machine | Condition, not a defect | — | Re-measure on the organization's network if required |

## 8. Gaps

| Gap | Why | Effect on the gate |
|---|---|---|
| TC-70 Edge, Firefox, Safari | Not run yet (T-36). **Safari needs a Mac or iPhone; none is available** (UNVERIFIED that the user has one) | NFR-01 not verified → gate item 2 open; a browser not tested must not be claimed as supported |
| TC-80 usability | Not run yet | F-10 stays In Test |
| TC-81, TC-83 manual parts | Not run yet; automated parts Passed | Gate item 2 (NFR-07 / NFR-08) open until run |
| TC-82 package key search | Needs the reviewer package (T-32, Phase 06) | Moves to the release gate (9.2 item 3) |
| Oracle | T-34 after delivery (D-67) | Release notes: "designed for, not yet tested" |

## 9. Planned vs actual test time (Phase 05)

| Task | Estimate (min) | Actual (min) | Source |
|---|---|---|---|
| T-35 start, RC-1, templates | 10 | 25 (AI) | WORKLOG 2026-12-15 |
| T-36 browsers, widths | 35 | TC-71 done in the browser checklist; TC-70 open | — |
| T-37 volume TC-74 | 20 | 22 (AI) + user's measurement | WORKLOG 2026-12-16 |
| T-38 exploratory | 20 | 14 (user) | WORKLOG 2026-12-16 |
| T-39 bug fixing, retest | 60 | 113 (AI: BUG-12 … BUG-15, findings) + 8 (DC analysis) + ≈ 20 (BUG-16) | WORKLOG 2026-12-16 |
| T-40 report, Feature evidence, gate | 20 | ≈ 30 (AI, this draft) | WORKLOG 2026-12-16 |
| T-43 manual TCs, visual review | 45 | Review page built by the AI; user's review time not logged | WORKLOG 2026-12-15 / 16 |
| **Total** | **210** | **≈ 230 AI + user time** | T-39 over its budget by ≈ 2× (BUG-12 needed a second fix after it was reproduced on Chrome 138) |

## 10. System acceptance gate (test-strategy 9.1) — checked by the AI, 2026-12-16

| # | Condition | State |
|---|---|---|
| 1 | All Must Features Done (F-01 … F-10) | **Not met** — F-10 needs TC-80; F-04 needs the BUG-16 retest; then **the BO accepts each Feature** |
| 2 | NFR checks under documented conditions | **Partly** — Met: NFR-02, -03, -04 (TC-71, -72, -75), NFR-05, -06 (TC-74), NFR-07 / -08 automated part (TC-20, TC-30 … TC-34). Open: NFR-01 (TC-70), NFR-07 / -08 manual part (TC-81), NFR-09 (TC-80), NFR-10 (TC-82 → Phase 06) |
| 3 | No open Critical or High bug; open Medium / Low only with BO agreement | **Met** for Critical / High. One open Low (BUG-16, Retest) — closes with the retest, or needs BO agreement |
| 4 | Known issues listed | **Met** (section 7) |
| 5 | Test report written | **Draft** (this document) — final after section 8 items are run |
| 6 | BO accepts the system | **Pending** — the AI never marks it accepted |

**Phase 05 exit** (test-strategy 7.3) = the gate above, or the BO accepts the listed gaps in writing.
