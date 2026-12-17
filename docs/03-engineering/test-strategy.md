# GeoAssets — Test Strategy (Phase 03, Step 3)

| Item | Value |
|---|---|
| Version | 1.7 |
| Date | 2026-12-13 |
| Inputs | `requirements.md` v1.4 · `features.md` v1.0 · `design.md` v1.6 · `technical-spec.md` v1.2 · ADR-08 rev 7 · ADR-11 · `plan.md` v2.1 · qa-testing skill |
| Status | **Approved** — Manager (Business Owner of this assignment), 2026-12-13 (decisions-log D-80). |

| Version | Change |
|---|---|
| 0.1 | First version (Step 3). |
| 0.2 | User review: XSS (TC-19, TC-65), boundary pairs for every limit (TC-87), security negatives (TC-88), Arabic search normalization (TC-89, TQ-11), load test with autocannon in TC-74; defects tracked as GitHub Issues (7.2). |
| 0.3 | Stack corrected to ASP.NET Core (ADR-01 rev 3, ADR-08 rev 4): server unit + API tests with **xUnit + `WebApplicationFactory` on SQLite + coverlet**; front-end unit tests with Vitest; Playwright and autocannon unchanged. Tools, environments, CI and a few TC wordings updated (TC-03, TC-04, TC-13, TC-21, TC-26, TC-74). **All TC IDs, scope and gates unchanged.** |
| **1.7** | **2026-12-17** | TC-90 exe name corrected to `GeoAssets.Api.exe` (the assembly name; the docs said `GeoAssets.exe`, T-32, 2026-12-17); TC-82 runs on the package in T-32 (D-97). Header version corrected from 1.3 to 1.7 (it was not raised with 1.4 … 1.6). |
| **1.6** | **2026-12-15** | **T-28:** `seed-10k`, `seed-demo`, demo mode guard built; TC-91 automated (`DemoModeTests`); first 10k server timings (section 13). |
| **1.5** | **2026-12-15** | **T-27 (D-92):** gate without live tiles, per-run E2E Admin, nightly `live-osm.yml`, visual capture artifact (section 11); DR-50 states covered by Vitest. |
| **1.4** | **2026-12-15** | **D-90 (user):** tests that depend on live OSM tiles leave the CI gate (tag `@live-osm`, manual / nightly check); the gate keeps fixture-based map tests (section 11). TD-05: `map-check` timeout 90 s. |
| **1.3** | **2026-12-13** | **Reviewer feedback (D-77) and bug-evidence rule (D-78):** new **2.1 test-level matrix** (unit, integration, API, E2E — tool, why, when it runs; why Playwright and not Cypress / Selenium here); 6.2 bug and retest evidence (`docs/evidence/bugs/BUG-NN/`); 11 Playwright settings `screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`. Scope, TC IDs and gates unchanged. |
| **1.2** | **2026-12-13** | **Manager review 3 (D-70):** Plan A scope (v1.1) now written into every section (E2E 2 projects, TC-90 by hand, Oracle only in T-34); **Oracle wording:** tests run on SQLite in this delivery, Oracle is "designed for, not tested" until T-34; **result values** Passed / Failed / Blocked / Not run — a cut never makes a test Passed; Feature and system gates fail on a mandatory test Not run / Failed or a Must requirement not met; **bugs never closed by a commit or PR** (`Refs #N`, Fixed → Retest → Closed by the tester with evidence); actual time and AI usage recorded. |
| 1.1 | 2026-12-13 | **Plan A scope (D-67):** E2E smoke on **2 projects** (360 px AR, 1366 px EN; the other two by hand in T-43); Oracle repository / API job **after delivery** (T-34) — tests stay provider-independent; TC-90 clean-machine check **by hand** on one other Windows PC; TC-85 not run (F-11 not built). Where sections 2, 9.2, 10 and 11 say otherwise, this row applies. |
| **1.0** | **2026-12-13** | **Batch 4 (Step 3), following the qa-testing skill:** levels for SQLite **and Oracle**, service unit tests with mocks, visual comparison (D-52); new section 4 **test design rules**; 6.2 **evidence**; section 7 **quality gates** (task, Feature acceptance, Phase 05 entry/exit); bug lifecycle in 8.3; section 9 **system acceptance and release conditions**; TC catalogue moved to section 10, task IDs from `plan.md`; TC-18 / TC-82 follow D-61 (one map engine, no key in any package). Scope options that touch tests: plan.md 7 (O1, O3, O4, O5, O9, O10). |
| 0.5 | Batch 1 (2026-12-13): CR-01 — load test with concurrent connections removed (no source); "Load" level → "Volume"; TC-74 rewritten. CR-02 — camera capture is Could: moved from TC-78 to TC-85 (F-11). TC-89 now covers BR-23. |
| 0.4 | Simple, reliable delivery (ADR-09 rev 4): **TC-90** clean-machine check of the reviewer package (Phase 06 gate), **TC-91** demo-mode guard; release level added to section 2; CI section 9 extended. |

---

## 1. Goals
- Prove every REQ, BR and NFR with at least one planned test (`traceability-matrix.md`).
- Prove that **security and business rules are enforced on the server** (NFR-07, DR-17): this is the main automated gate.
- Keep the automated suite fast and stable so it runs on every push; use manual testing where a human eye is better
  (layout, RTL, maps, browsers, performance under documented conditions).
- Accept work **per Feature** (Feature gate) and then the **system** (system acceptance gate), with evidence that
  another person can check.
- Keep the BO's priority words: F-11 is **Could** — its test (TC-85) runs only if it is built.

## 2. Test levels and tools (ADR-08)

| Level | What | Tool (licence) | Where it runs | Gate |
|---|---|---|---|---|
| **Unit — server** | Rules and **services with mocked repositories / ports**: text keys, lengths, passwords, ticket store, boundary, nearby, BR-17/18, BR-21 change detection, dates, filters, images | xUnit (Apache-2.0) + **NSubstitute (BSD-3-Clause)** + coverlet (MIT) + `FakeTimeProvider` (MIT) | Local + CI, every push | **Task gate** |
| **Repository** | Queries and constraints on a real `GeoAssetsDbContext`: unique / FK / check, counter and last-Admin transactions, empty string → NULL | xUnit | **SQLite** every push; **Oracle only in T-34** (after delivery, D-67) | **Task gate** |
| **Unit — front end** | Catalog parity, DD/MM/YYYY parsing, basemap config, i18n renders no HTML | Vitest (MIT) + jsdom + Testing Library (MIT) | Local + CI, every push | **Phase 04 gate** |
| **API** | Every endpoint in-process through **`WebApplicationFactory`** on a fresh **SQLite** file per test class (the same classes run on Oracle in T-34, `TEST_DB_PROVIDER`) (not EF Core InMemory, which ignores constraints and transactions): status codes, envelopes, MSG IDs, business rules, security headers, CSRF, sessions, and the **full permission matrix** | xUnit + Microsoft.AspNetCore.Mvc.Testing (MIT) | Local + CI, every push | **Task gate** |
| **E2E smoke** | Smoke flows on the published app, **2 projects: 360 px AR and 1366 px EN** (D-67 O4; 360 EN and 1366 AR are checked by hand in T-43); fail on console errors or CSP violations | Playwright Test (Apache-2.0), Chromium | Local + CI, every push | Task gate for T-27; Feature gate |
| **Visual comparison** (D-52) | Same views as `docs/02-product-design/screens/`; **first run = human side-by-side review** against the prototype baselines; after the BO accepts the screens, Playwright screenshot assertions guard against regressions | Playwright screenshot assertion | CI after acceptance; human review in Phase 05 (TC-81a) | Feature gate (F-10) |
| **Manual** | Browsers, all widths, RTL review, keyboard, map behaviour, screen flows, performance with 10,000 assets, usability, data protection review | Checklists below; browsers; optional Postman collection (`tests/postman/`, the organization's usual format) for exploratory API checks (not a gate) | Phase 05 | Phase 05 exit |
| **Volume** | All Features with the initial volume of NFR-05 (50 user accounts, 10,000 assets seeded) and NFR-06 timings measured on it (TC-74). No concurrent-users test: the input gives no such figure (CR-01) | `seed-10k`, Playwright timings | Phase 04 T-28 (first run), Phase 05 (measured) | Phase 05 exit (NFR-05 / NFR-06) |
| **Static** | Lint, format, vulnerable dependencies | `dotnet format --verify-no-changes` + .NET analyzers (warnings as errors); ESLint (MIT); `dotnet list package --vulnerable --include-transitive`; `npm audit --omit=dev --audit-level=high` | CI | Task gate |
| **Release** | Reviewer package on **another Windows PC** without .NET / Node (D-67 O5): download from the GitHub Release, unzip, start, smoke check (TC-90) | By hand, checklist TC-90 | Once per release | **Phase 06 gate** "runs from a clean setup" |

### 2.1 Test-level matrix (summary of the table above, D-77)

| Level | Proves | Tool | When it runs |
|---|---|---|---|
| **Unit** | Rules and services in isolation (mocked repositories); front-end pure logic | xUnit + NSubstitute; Vitest | Every push (local + CI job 1) |
| **Integration** | Repository code on a real `GeoAssetsDbContext`: constraints, transactions | xUnit on **SQLite** (Oracle only from T-34) | Every push (CI job 1); Oracle job after delivery (T-34) |
| **API** | Every endpoint in-process: status codes, MSG IDs, business rules, permissions, security headers | xUnit + `WebApplicationFactory` on SQLite | Every push (CI job 1) |
| **E2E** | Main flows in the real browser on the published app (2 projects: 360 px AR, 1366 px EN) + visual comparison | Playwright Test | Every push (CI job 2); visual assertions after the BO accepts the screens |
| Manual / volume / release | What tools cannot judge; NFR timings; clean machine | Checklists, `seed-10k`, TC-90 | Phase 05; once per release |

**Why Playwright for E2E here, and not Cypress or Selenium** (official pages checked 2026-12-13):
- **Playwright** runs Chromium, Firefox and WebKit from one runner ("Playwright can run tests on Chromium, WebKit
  and Firefox browsers" — https://playwright.dev/docs/browsers), so the same tests can later cover the Safari
  engine named in NFR-01. It has its own test runner, screenshot assertions (D-52 visual comparison) and a **trace
  viewer** with log, network, console and DOM snapshot per step (https://playwright.dev/docs/trace-viewer-intro) —
  the failure evidence of 6.2. Apache-2.0 (technical-decisions.md section 2). It is already used for the prototype
  checks in Phase 02.
- **Cypress:** "Chrome-family browsers (including Edge and Chrome for Testing) and Firefox, plus experimental WebKit"
  (https://docs.cypress.io/app/guides/cross-browser-testing; "WebKit support is experimental" —
  https://docs.cypress.io/app/references/launching-browsers). Safari-engine coverage would rest on an experimental feature.
- **Selenium WebDriver** is "an umbrella project for a range of tools and libraries" (https://www.selenium.dev/documentation/):
  it drives browsers but brings no test runner, screenshot comparison or trace viewer of its own, and waiting is
  set up in the test code (implicit wait default `0`; explicit waits are "loops added to the code" —
  https://www.selenium.dev/documentation/webdriver/waits/). More code to build and keep stable in a 2-day time box.
- The choice is ADR-08 (user decision D-58); this list explains it and does not change it.

**Coverage target** (reported by coverlet, not a hard gate): ≥ 85 % lines for `GeoAssets.Application` (rules and services);
100 % of routes in the permission matrix (hard gate via TC-20).

## 3. Automated vs manual

| Area | Automated | Manual (Phase 05) |
|---|---|---|
| Permissions, BR-17 / BR-18, deactivation, timeout, CSRF | ✅ API (TC-20 … TC-34) | Spot check in browser |
| Business rules (nearby, boundary, archive, uniqueness, numbers, dates) | ✅ Unit + API | — |
| Image validation and metadata removal | ✅ Unit + API (fixtures) | Camera capture on a phone — Could (TC-85) |
| Main flows in the browser | ✅ E2E smoke (TC-60 … TC-64) | Remaining flows (TC-76 … TC-79) |
| RTL / LTR, widths 360 / 768 / 1366 / 1920, long text | Partly (smoke at 360 / 1366, AR / EN) | ✅ TC-71, TC-72 |
| Browsers Chrome, Edge, Safari, Firefox (NFR-01) | Chromium only | ✅ TC-70 |
| Map look: clustering, markers, legend, popup, attribution | API data only | ✅ TC-75, TC-82 |
| Keyboard location picking (DR-18) | — | ✅ TC-73 |
| Performance NFR-05 / NFR-06 | Server timing in T-28 (informative) | ✅ TC-74 under documented conditions |
| Production database (Oracle) | **Not in this delivery** — repository + API suites on Oracle in T-34 (after delivery, D-67). Until then reported as "designed for Oracle, not tested" | — |
| Look of the screens vs approved design | ✅ screenshot assertion after acceptance | ✅ first human review (TC-81a) |

## 4. Test design rules (qa-testing)

| Rule | How it is applied |
|---|---|
| Tests come from acceptance criteria | Every AC of `requirements.md` maps to at least one TC (traceability-matrix sections 0–1); a TC names the ACs it covers |
| Positive, negative and boundary | Every limit has an "exactly at" and "one above" pair (TC-87); every rule has a refused case; every role has a forbidden case (TC-20 matrix) |
| Lowest useful level | A rule is proved in a service unit test with mocks; the database behaviour in a repository test; the HTTP contract in an API test; only main flows in E2E |
| Tests first | In each task, the listed TCs are written before the code and fail first (implementation skill) |
| One test, one reason to fail | Clear Arrange / Act / Assert; no shared state between test classes; fixed clock (`FakeTimeProvider`) and fixed seeds |
| Independent of the database provider | Repository and API tests use no SQLite-only feature, so T-34 can run them unchanged on Oracle |
| Stable selectors | E2E uses roles and labels (accessible names), not CSS paths; this also tests accessibility |
| No secrets in tests | Test users and passwords exist only in seeds that refuse the `Production` environment; no API key anywhere (D-61) |
| Regression | Every fixed bug gets a test (section 12) |
| Exploratory testing | Time-boxed sessions per Feature in Phase 05 (plan T-38) with notes: charter, time, findings, bugs raised |

## 5. Test data

| Data set | Content | Used by |
|---|---|---|
| **Per-test fixtures** | Each API test class starts the app with `WebApplicationFactory` on a fresh temporary data folder and SQLite file; helpers create users (Admin, second Admin, Viewer, inactive), categories and assets at known coordinates | Unit + API |
| **Nearby geometry** | Points at 9.9, 10.0, 10.1 and 11 m from a base point (computed with the same haversine, checked against an independent calculation), plus other-category and archived neighbours | TC-07, TC-08, TC-42, TC-43 |
| **Boundary points** | Accepted: Riyadh, Jeddah corniche, Dammam, Abha, Tabuk, Farasan Islands. Refused: Amman, Kuwait City, Manama, Doha, Sanaa, Red Sea mid-channel | TC-05, TC-06, TC-41 |
| **Image files** | Valid JPG with GPS EXIF, JPG with EXIF orientation 6 (rotated), valid PNG, GIF, PDF renamed `.jpg`, 6 MB JPG, 5 MB JPG (limit), pixel-bomb PNG | TC-13, TC-47 |
| **Long text** | 100-character name without spaces, 1,000-character note without spaces, 101 / 1,001 characters, Arabic + emoji (code-point counting) | TC-02, TC-39, TC-71 |
| **Boundary pairs** | Exactly at and one above every limit (table in TC-87) | TC-87 |
| **Hostile input** | XSS payload `<img src=x onerror=alert(1)>` (and `<b>bold</b>`, `{{n}}`) as asset name, notes, category names, user full name; SQL-like search `' OR 1=1 --`; path-traversal upload IDs `../../etc/passwd`, `..%2F..%2Fdata%2Fgeoassets.db` | TC-19, TC-65, TC-88 |
| **Arabic variants** | "أشجار", "إنارة", "آبار", "حديقة", "مبنى", "شَجَرَة", "شـــجرة" with searches written without hamza, with ه / ي, without diacritics or tatweel | TC-89 |
| **E2E seed** | Small fixed seed (like the prototype): Admin, Viewer, inactive user, 4 categories, ~20 assets incl. a pair 6 m apart | TC-60 … TC-64 |
| **Demo seed** | `dotnet run --project src/GeoAssets.Api -- seed-demo` (prototype-like, never in Production) | Manual tests, demos |
| **Performance seed** | `dotnet run --project src/GeoAssets.Api -- seed-10k`: **10,000 active assets** spread over Saudi cities, all categories and statuses, + 200 archived, + 50 users | TC-74 (NFR-05, NFR-06) |

Demo and test passwords are never used in production (`seed-demo` refuses the `Production` environment).

## 6. Environments and evidence

### 6.1 Environments
- **Automated:** .NET 10 SDK (pinned in `global.json`) and Node LTS (pinned in `.nvmrc`), Windows dev machine and
  GitHub Actions (Ubuntu; SkiaSharp Linux native assets). E2E against the **published** app started on a free port with a
  temporary data folder. The organization's Jenkins runs the same commands (ADR-09).
- **Manual (Phase 05):** published build (`npm run build` + `dotnet publish`, run with Kestrel; IIS if available) on the dev machine; phone on the same network
  for mobile checks; latest stable Chrome, Edge, Firefox (Windows) and Safari (iPhone / macOS, if available — otherwise
  recorded as a gap).
- **Performance:** documented with the results: data volume, device and CPU, browser version, network (e.g. local and
  throttled "Fast 4G"), server setup (NFR-06).
- **Oracle (T-34, after delivery):** a CI job against Oracle Database Free as a service container or an organization
  test schema (TQ-15; image and limits UNVERIFIED, ADR-11 F9). If none is reachable, the job is reported **blocked**,
  never silently skipped. **No Oracle result exists before T-34.**

### 6.2 Evidence (qa-testing)

Evidence is kept so that another person can check each result without re-running it.

| Level | Evidence | Where |
|---|---|---|
| Unit, repository, API | CI run link + test report (TRX / JUnit) + coverage report (SQLite; Oracle from T-34) | CI artefacts; link in `docs/05-testing/results/automated.md` |
| E2E, visual | Playwright HTML report; **screenshot and trace of every failing test** (section 11 settings) | CI artefacts; selected screenshots in `docs/05-testing/results/screenshots/` |
| Manual TC | Checklist row: date, tester, build / commit, browser + version, device, width, language, role, result, notes; screenshot for each failed or visual check | `docs/05-testing/results/TC-NN.md` (one file per manual TC) |
| Volume / performance | Data volume, device, CPU, browser, network, server setup, measured times | `docs/05-testing/results/TC-74-performance.md` |
| Exploratory | Charter, time box, notes, bugs raised | `docs/05-testing/results/exploratory-F-NN.md` |
| Bug | GitHub Issue (form field "Screenshots / evidence"), linked TC, fix commit, retest result. Screenshots (PNG, clear names) committed to `docs/evidence/bugs/BUG-NN/` and embedded in the issue body with a repository permalink so they render; API bugs: request + response. Attached **whenever evidence exists** (D-78) | GitHub Issues; `docs/evidence/bugs/`; listed in the test report |
| Retest | Retest comment on the bug with evidence whenever it exists: screenshot of the fixed behaviour or test output (CI run link / passing test log) (D-78) | Bug issue comment; screenshots in `docs/evidence/bugs/BUG-NN/` |
| Release | TC-90 checklist with console log and screenshots, SHA-256 | `docs/06-release/` |

**Result values** (qa-testing): **Passed** · **Failed** · **Blocked** · **Not run**. A test not executed — for any
reason, including a scope or time cut (plan.md 7) — is recorded **Not run**, never Passed. A cut may only **move** a
test (automated → manual) or mark it Not run with the owner's agreement. Only verified results are recorded.

**Time and cost** (manager review 3): actual minutes per task and AI usage % per session are recorded in
`WORKLOG.md` and the Project fields; bugs carry "Found in phase".

No evidence may show passwords, session cookies or API keys.

## 7. Quality gates

### 7.1 Task gate (definition of done, project-tracking)
1. The task's TCs exist, were written first and pass; no other test is red.
2. CI green: format, analyzers (warnings as errors), `tsc --noEmit`, ESLint, unit, repository and API on SQLite,
   E2E smoke, vulnerability gates. (The Oracle job joins this gate from T-34 on.)
3. Code reviewed by the user; commits reference the issue with `Refs #N` (a task may be closed by its reviewed PR;
   **never a closing keyword for a bug or a Feature**).
4. Documents changed by the task are updated (spec, traceability, messages); actual minutes and AI usage recorded.

### 7.2 Feature gate — Feature acceptance
A Feature moves **In Test → Done** only when:
1. All its tasks pass the task gate.
2. **All its mandatory TCs** (traceability-matrix section 0) **Passed with evidence** (6.2), including the manual ones.
   A mandatory TC that is **Not run, Blocked or Failed** keeps the Feature **In Test** — also when a time cut moved
   it (plan.md 7). Every **Must requirement** of the Feature is met.
3. Every acceptance criterion of its REQs is verified (checked list in `docs/05-testing/feature-acceptance.md`).
4. **No open Critical or High bug** linked to the Feature.
5. The **Business Owner accepts** the Feature (recorded in `docs/decisions-log.md`). The AI never marks it Done.

### 7.3 Phase 05 entry and exit

**Entry**
1. Phase 04 tasks of `plan.md` done (or cut by a BO-approved option, plan.md 7).
2. CI green on `main` (7.1 item 2).
3. App runs from a clean clone with one command: `scripts/build.ps1 -Run -Demo` (step-by-step commands also work).
4. Demo and 10k seeds work.
5. No known open Critical defect.

**Exit** = the system acceptance gate (section 9) is met, or the BO accepts the listed gaps in writing.

## 8. Defects

### 8.1 Severity

| Severity | Meaning | Examples |
|---|---|---|
| **Critical** | Security or data protection broken, data loss, or a core flow blocked with no workaround | Viewer can change data through the API; deactivated user still gets data; login impossible; assets lost after restart |
| **High** | A Must requirement or business rule is wrong, a workaround exists or only part of a flow fails | Nearby warning missing at 10.0 m; archived asset counted on the dashboard; MSG-06 not shown; wrong date filter |
| **Medium** | Should-level behaviour or UI defect that affects use but not the result | Layout breaks at 768 px; wrong focus after dialog; untranslated label |
| **Low** | Cosmetic or wording | Spacing, icon alignment, minor text |

Priority (P1 – P3) is set separately by the Business Owner / manager for fixing order.

### 8.2 Bug tracking — GitHub Issues

Defects are tracked as **GitHub Issues** in the project repository (one issue per defect), not in Markdown files.

- **Issue template:** `.github/ISSUE_TEMPLATE/bug_report.yml` (GitHub issue form) with the fields below; blank issues are
  disabled for bugs (`.github/ISSUE_TEMPLATE/config.yml`). New bugs get the labels `bug` and `needs-triage`.
- **Labels** (created once in the repository: *Issues → Labels*; list in `.github/labels.md`):

| Label | Colour | Meaning |
|---|---|---|
| `bug` | `#d73a4a` | Defect |
| `needs-triage` | `#fbca04` | Severity / priority not set yet |
| `severity: critical` | `#b60205` | 8.1 Critical |
| `severity: high` | `#d93f0b` | 8.1 High |
| `severity: medium` | `#fbca04` | 8.1 Medium |
| `severity: low` | `#0e8a16` | 8.1 Low |
| `priority: P1` | `#5319e7` | Fix now (blocks release / testing) |
| `priority: P2` | `#1d76db` | Fix in this phase |
| `priority: P3` | `#c5def5` | Fix if time allows |
| `security` | `#000000` | Security-related (always at least High until triaged) |

- **Triage:** the tester sets the severity in the form; at triage the matching `severity:` label and a `priority:` label
  (Business Owner / manager) are added and `needs-triage` is removed. The form field and the label must agree.
- **Workflow:** see 8.3.
- **Gate:** "no open Critical / High bug" (Feature gate, system acceptance) = no open issue with `severity: critical`
  or `severity: high`.
- **Test report:** `docs/05-testing/` lists the issues found per test case (links to the issues).

**Issue fields (template)**

| Field | Content | Required |
|---|---|---|
| Title | Short: what is wrong, where | ✅ |
| Related IDs | REQ / BR / NFR / MSG / SCR / TC | ✅ |
| Environment | Commit / version, browser + version, device, width, language (AR/EN), role, data set | ✅ |
| Preconditions | e.g. "Admin logged in; asset GA-000012 at point P" | — |
| Steps to reproduce | Numbered, minimal | ✅ |
| Expected result | With the requirement reference (e.g. "MSG-24 shown, BR-18") | ✅ |
| Actual result | What happened, incl. message text or HTTP status | ✅ |
| Evidence | Screenshot, video, response body, log line — **no passwords, session IDs or API keys** | — |
| Severity | Critical / High / Medium / Low (8.1) | ✅ |
| Found by test case | TC-NN or "exploratory" | — |

Priority, status and fix reference are handled with labels, the issue state and linked commits.

### 8.3 Bug lifecycle (qa-testing, project-tracking)

| Status | Meaning | Who moves it |
|---|---|---|
| New | Reported with the template | Tester |
| Confirmed | Reproduced; severity and priority set | Tester + BO / manager (priority) |
| In Progress | Being fixed | Developer |
| Fixed | Fix committed with `Refs #N` — **never** `Closes` / `Fixes` / `Resolves`, so neither the commit nor the merged PR closes the bug; regression test added; status set to **Retest** when the build with the fix is available | Developer |
| Retest | Retest on the build that contains the fix | Tester |
| Closed | Retest **passed** on a build that contains the fix; evidence linked in the issue; closed **by hand by the tester** | Tester |
| Reopened | Retest failed or the bug came back | Tester → In Progress |

Bugs are linked to the Feature, the task, the TC and the REQ / BR (CLAUDE.md). A bug in a Done Feature reopens the
Feature to In Test until it is closed.

## 9. System acceptance and release conditions

### 9.1 System acceptance gate (end of Phase 05)
1. **All Must Features Done** (7.2): F-01 … F-10 — no mandatory test Not run or Failed, no Must requirement unmet.
   F-11 (Could) is not built in Plan A; its TC-85 is Not run and does not block acceptance.
2. **NFR checks under documented conditions:** NFR-01 browsers (TC-70), NFR-02 / NFR-03 / NFR-04 (TC-71, TC-72,
   TC-75), NFR-05 / NFR-06 with 10,000 assets (TC-74), NFR-07 / NFR-08 (TC-20 matrix, TC-81), NFR-09 (TC-80),
   NFR-10 (TC-82). Conditions written with the results (6.2).
3. **No open Critical or High bug.** Open Medium / Low bugs only with the **Business Owner's agreement**, each with a
   workaround where one exists.
4. **Known issues listed** (with severity, workaround, planned fix) in the test report and the release notes.
5. Test report written: scope, results per TC and per Feature, bugs by severity, evidence links, gaps (e.g. Safari not
   available), planned vs actual test time.
6. The BO accepts the system (decisions-log). The AI never marks it accepted.

### 9.2 Release conditions (release skill, Phase 06)
1. System acceptance (9.1) recorded.
2. Release build from a tag `v1.0.0`; full automated suite green on that commit (SQLite). Release notes say:
   **"Oracle: designed for, not yet tested (T-34)"**.
3. Reviewer package built by `release.yml`, **contains no API key** (D-61), SHA-256 published.
4. **TC-90 Passed:** the package runs on a clean machine (by hand on another Windows PC, D-67 O5), with evidence.
5. Regression on the release build: automated suite + manual checklists TC-70 … TC-83 (shortened to the items changed
   since their last pass, if the BO agrees).
6. Release notes: install / run, IIS and reverse proxy (ADR-13, ADR-14), SPA/API split option, Oracle status and T-34
   (ADR-11), backup / restore, licences and attributions, known issues, tests Not run with the reason.
7. Release checklist of the release skill completed; final project report.

## 10. Planned test cases (TC catalogue)

Type: **U** unit · **A** API · **E** E2E smoke · **M** manual (Phase 05). Task = where the test is written first (`tasks.md`).

### 10.1 Unit

| TC | Title | Covers | Task |
|---|---|---|---|
| TC-01 | Username key: "Admin" / "admin" / "ADMIN" / "␣admin␣" → same key; Arabic unchanged | BR-22, TQ-06 | T-04 |
| TC-02 | Text rules: trim, blank = missing, length counted in code points (Arabic, emoji), limits 50 / 100 / 1,000 | BR-13 | T-04 |
| TC-03 | Passwords: hash + verify with the **production settings** (PBKDF2-HMAC-SHA512, **stored iteration count = 210,000**); wrong-case password refused; a hash with fewer iterations still verifies and reports "rehash needed" | NFR-07, BR-22 | T-04 |
| TC-04 | Ticket store (`DbTicketStore`): store / retrieve / renew / remove, expired row not returned and deleted, `RemoveByUserAsync`, `DeleteExpiredAsync`; ticket holds no password or personal data | NFR-07, DQ-06, DQ-07 | T-05 |
| TC-05 | Boundary accepts Riyadh, Jeddah corniche, Dammam, Abha, Tabuk, Farasan | BR-16 | T-13 |
| TC-06 | Boundary refuses Amman, Kuwait City, Manama, Doha, Sanaa, Red Sea mid-channel | BR-16, DR-13 | T-13 |
| TC-07 | Haversine: 9.9 m and 10.0 m → nearby; 10.1 m and 11 m → not nearby | BR-07 | T-14 |
| TC-08 | Nearby filters: other category → none; archived → none; asset itself excluded | BR-08, BR-21, BR-04 | T-14 |
| TC-09 | Change detection: name / status / notes / image change → no check; location or category change → check | BR-21 | T-14 |
| TC-10 | Registration date in Asia/Riyadh: 21:30 UTC → next calendar day | BR-14, NFR-04 | T-15 |
| TC-11 | Dates: DD/MM/YYYY strict (31/02/2026, 1/1/26 refused), ISO conversion both ways, from ≤ to | REQ-AST-09, DR-12 | T-15 |
| TC-12 | Search builder: partial case-insensitive name, number contains, `%` and `_` escaped, active only | REQ-AST-08, BR-04 | T-15 |
| TC-13 | Image pipeline (SkiaSharp): JPG / PNG accepted; GIF, PDF-as-JPG, corrupt, pixel bomb (refused **before** decoding) refused; **EXIF / GPS removed**; EXIF orientation applied (rotated fixture comes out upright); thumbnail ≤ 320 px | BR-03, NFR-08 | T-17 |
| TC-14 | Catalog parity: same keys in `ar.json` / `en.json`, same placeholders, MSG-01 … MSG-40 present | NFR-02, P-10 | T-08 |
| TC-15 | Last-active-Admin rule: counts **other** active Admins; demote / deactivate allowed only if ≥ 1 remains | BR-18 | T-07 |
| TC-16 | Asset number: counter increments atomically, format `GA-000001`, never reused | BR-01 | T-02 |
| TC-17 | Schema constraints: unique `username_key`, `name_ar_key`, `name_en_key`, `asset_number`; status check; FK RESTRICT on category | BR-01, BR-02, BR-11, BR-15, BR-22 | T-02 |
| TC-18 | Basemap config of the engine chosen in T-20 (D-61): `osm` → tile layer with URL + attribution and **no key**; an organization basemap only by configuration; unknown value → error | NFR-10, ADR-02 | T-20 |
| TC-19 | i18n does not render HTML: `t('MSG-11', {number, name: '<img src=x onerror=alert(1)>'})` and MSG-20 / MSG-25 with the same payload, rendered in a React component, produce **text**, no `<img>` element; no `Trans` / HTML in catalog values | NFR-07 (XSS) | T-08 |
| TC-89 | Arabic search normalization (BR-23, TQ-11 = yes; tatweel per Q-23 default): key("أشجار") = key("اشجار"); إ / آ / ٱ → ا; ة → ه ("حديقة" found by "حديقه"); ى → ي ("مبنى" by "مبني"); diacritics and tatweel ignored ("شَجَرَة", "شـــجرة"); Latin case-insensitive; stored `name` unchanged; API search finds "أشجار" with "اشجار" | REQ-AST-08, TQ-11 | T-15 |

### 10.2 API

| TC | Title | Covers | Task |
|---|---|---|---|
| TC-20 | **Permission matrix:** every registered route × anonymous / Viewer / Admin / deactivated → expected 2xx / 401 / 403 / 404 (spec 5.3); fails if a route is missing from the table | NFR-07, NFR-08, BR-12, BR-05, DR-17 | T-05 → T-26 |
| TC-21 | An endpoint without `[Authorize(Roles)]` or `[AllowAnonymous]` makes application start-up fail (start-up check over all endpoints) | NFR-07 | T-05 |
| TC-22 | Login succeeds with "ADMIN", "Admin", "␣admin␣" for user "admin"; returns user + CSRF token | REQ-USR-01 AC1, AC6, BR-22 | T-06 |
| TC-23 | Wrong password and unknown username → same 401 MSG-03; "riyadh2026" for "Riyadh2026" refused | REQ-USR-01 AC3, AC7, BR-22 | T-06 |
| TC-24 | Inactive user with correct password → 401 MSG-04 | REQ-USR-01 AC4, BR-19 | T-06 |
| TC-25 | Session ID changes at login; after logout every protected call → 401; `/api` JSON has `Cache-Control: no-store` | REQ-USR-02 AC1–AC2, NFR-07 | T-06 |
| TC-26 | Idle timeout with `FakeTimeProvider`: request after 31 min of no activity → 401; activity at 29 min renews; 401 is JSON, not a redirect | DQ-07, NFR-07 | T-05 |
| TC-27 | User deactivated while logged in → next request 401, no data, all their session rows deleted | DQ-06, BR-19, REQ-USR-05 AC1 | T-07 |
| TC-28 | Unsafe request (POST, PUT, PATCH, DELETE) without / with wrong CSRF token → 403; token from another session → 403; foreign `Origin` → 403 (also on login); non-JSON body → refused | NFR-07 | T-03, T-05 |
| TC-29 | Security headers present (`Referrer-Policy: strict-origin`, D-83); CSP = technical-spec 7 with the tile host for `osm`, `custom` and `esri`; **no `'unsafe-inline'`, no `'unsafe-eval'`; `'wasm-unsafe-eval'` is the only exception** (D-81 — this replaces the earlier "`style-src 'unsafe-inline'`", written before the T-20 check) | NFR-07, NFR-10, ADR-05 | T-03 |
| TC-30 | Create user: Active; duplicate in other letter case → MSG-21; missing field → MSG-01; password 7 chars → MSG-22; name 101 → MSG-02 | REQ-USR-03 AC1–AC3, BR-22 | T-07 |
| TC-31 | Edit user: Viewer → Admin; new password works, old does not; own role change → MSG-23; other user's name in other case → MSG-21; own name case-only change saved | REQ-USR-04 AC1, AC3–AC5, AC7, BR-17, BR-22 | T-07 |
| TC-32 | Last active Admin: demoting or deactivating the last active Admin → MSG-24. Two active Admins A and B send "deactivate the other" **at the same time** (`Promise.all`): exactly one succeeds; the other gets 401 (already inactive) or 409 MSG-24; **exactly one active Admin remains** | REQ-USR-04 AC2, AC6, REQ-USR-05 AC4, BR-18 | T-07 |
| TC-33 | Deactivate own account → MSG-23; reactivate → can log in; `DELETE /users/:id` → 404; no sign-up route | REQ-USR-05 AC2, AC3, AC5, BR-10, BR-17, BR-19 | T-07 |
| TC-34 | Role change takes effect at the user's next request (Admin demoted → next Admin call 403) | REQ-USR-04 AC1, TQ-03 | T-07 |
| TC-35 | Categories: list for Viewer; create; same Arabic name → MSG-18; "trees" when "Trees" exists → MSG-18; same text as Arabic and English allowed; missing → MSG-01; 51 chars → MSG-02 | REQ-CAT-01, REQ-CAT-02, BR-15 | T-11 |
| TC-36 | Rename: new names returned everywhere (asset details show new name); duplicate → MSG-18; keeping own names allowed | REQ-CAT-03, BR-15 | T-11 |
| TC-37 | Delete unused → 204; used by active asset → 409 MSG-19; used **only by an archived asset** → 409 MSG-19 | REQ-CAT-04, BR-11 | T-11 |
| TC-38 | Create asset: number `GA-…` unique, Riyadh registration date, appears in list, map data and dashboard; same name as an existing asset is accepted | REQ-AST-01 AC1–AC2, REQ-AST-02 AC1, BR-01, BR-14, BR-20 | T-16 |
| TC-39 | Create validation: missing name / category / status → MSG-01; missing location → MSG-07; name 101, notes 1,001 → MSG-02; invalid status → refused; all field errors at once | REQ-AST-01 AC3–AC4, BR-02, BR-13 | T-16 |
| TC-40 | `assetNumber` or `registrationDate` in POST / PUT body → refused; values unchanged after PUT | REQ-AST-02 AC2, REQ-AST-05 AC5, BR-01, BR-14 | T-16 |
| TC-41 | Location in Amman → 400 MSG-06, nothing saved (create and edit) | REQ-MAP-01 AC4, BR-16, DR-13 | T-16 |
| TC-42 | Nearby: same category at 6 m → 409 MSG-09 with number, name, distance; re-send with `confirmNearby` → 201; 11 m → no warning; other category → none; archived neighbour → none | REQ-MAP-06 AC1–AC5, BR-07, BR-08, BR-09 | T-16 |
| TC-43 | Edit: only name / status / notes / image → no check; moved 3 m with no other asset near → no warning; category changed into a nearby same-category asset → 409 | REQ-MAP-06 AC6–AC8, REQ-AST-05 AC3, BR-21 | T-16 |
| TC-44 | Edit asset: new values returned in details, list, map data, dashboard; only current status stored; edit of archived → 404 | REQ-AST-05 AC1–AC2, AC4, BR-06 | T-16 |
| TC-45 | Delete → archived; gone from list, search, map data, dashboard and nearby; `GET` → 404 MSG-16; Viewer → 403; no restore route | REQ-AST-06 AC2, AC4, AC5, BR-04, BR-05 | T-16 |
| TC-46 | Details: all fields; `hasImage:false` without image; unknown or archived ID → 404 MSG-16 | REQ-AST-04 AC1–AC3 | T-16 |
| TC-47 | Images: 5 MB JPG and PNG accepted; 6 MB → MSG-08; GIF / PDF → MSG-08; attach, replace (old files deleted), remove; image routes need login; 404 when archived; unknown `imageUploadId` → MSG-08 | REQ-AST-07 AC1–AC4, BR-03, NFR-07 | T-17 |
| TC-48 | List: newest first, 20 per page, total and pages; archived not listed; no assets → empty list | REQ-AST-03 AC1–AC4, DQ-02, BR-04 | T-18 |
| TC-49 | Search: "pole" finds "Light Pole 12"; several same-name assets all found; exact number found; no match → empty; archived match not found | REQ-AST-08 AC1–AC3, AC5–AC6, BR-20, BR-04 | T-18 |
| TC-50 | Filters: category + status; 01/11/2026 – 30/11/2026 inclusive (Riyadh dates); from > to → MSG-15; invalid date → MSG-39; combined with search | REQ-AST-09 AC1–AC4 | T-18 |
| TC-51 | Map data: for the same filters, exactly the same IDs as the list (all pages); compact fields incl. status; gzip on; archived excluded | REQ-MAP-02, REQ-MAP-03, REQ-MAP-05, REQ-AST-08 AC4 | T-22 |
| TC-52 | Dashboard: 120 active + 5 archived → total 120; empty → 0; every category incl. 0; three statuses; sums equal total | REQ-DSH-01 … 03, BR-04 | T-24 |
| TC-53 | `GET /config` requires login; returns map settings without secrets for `osm`; key only for `esri` | ADR-02, NFR-08 | T-06 |
| TC-54 | Unknown `/api` path → 404 envelope; forced error → 500 MSG-28 without stack trace; unreadable body (malformed JSON, unknown field, none) → 400 envelope `body` MSG-28 without parser text or type names (BUG-01); health public | NFR-07 | T-03 |
| TC-87 | **Boundary pairs for every limit** — at the limit accepted, one above refused with the right message: asset name 100 ✅ / 101 MSG-02; notes 1,000 ✅ / 1,001 MSG-02; category Arabic and English names 50 ✅ / 51 MSG-02; username 50 ✅ / 51 MSG-02; full name 100 ✅ / 101 MSG-02; password 8 ✅ / 7 MSG-22; image **5,242,880 bytes ✅ / 5,242,881 bytes MSG-08** (P-12). Lengths counted in code points (Arabic and emoji at the limit) | BR-03, BR-13, BR-15, REQ-AST-01 AC4, REQ-AST-07 AC4, REQ-USR-03 AC3, REQ-CAT-02, P-05, P-12 | T-16, T-17 |
| TC-91 | **Demo-mode guard:** `Demo:Enabled = true` with `Urls` on `0.0.0.0` or a host name → start-up fails with a clear message; with `localhost` → starts; first start on an empty database loads the demo set; second start does **not** re-seed or change data; `seed-demo` refused when demo mode is off | NFR-07, NFR-08, ADR-09 | T-28 |
| TC-88 | **Security negatives:** search `' OR 1=1 --`, `%`, `_` and `"` → 200 with only literal matches (no extra rows, no 500); `imageUploadId` `../../etc/passwd`, `..%2F..%2Fdata%2Fgeoassets.db`, a non-UUID or unknown UUID → 400 MSG-08, no file read outside `data/tmp`; unknown asset ID → 404 MSG-16; unknown user / category ID → 404; non-numeric or negative IDs → 400 / 404 without stack trace | NFR-07, REQ-AST-08 | T-16, T-17 |

### 10.3 E2E smoke (each runs in 2 projects: 360 px AR and 1366 px EN, D-67 O4 — 360 EN and 1366 AR by hand in T-43; each fails on console errors or CSP violations)

| TC | Title | Covers | Task |
|---|---|---|---|
| TC-60 | First visit in Arabic (RTL), switch to English, log in as "ADMIN", dashboard shown, log out, Back shows no data; no sign-up link | REQ-USR-01 AC1–AC2, AC5–AC6, REQ-USR-02, BR-10, NFR-02, NFR-03 | T-09 → T-27 |
| TC-61 | Add asset 6 m from a same-category asset → DLG-01 → "Save anyway" → SCR-05 with MSG-10 | REQ-AST-01, REQ-MAP-01, REQ-MAP-06, BR-09 | T-21 → T-27 |
| TC-62 | Search + filter in the list, switch to map: same set; "Clear filters" restores all | REQ-AST-08, REQ-AST-09, REQ-MAP-05 | T-23 → T-27 |
| TC-63 | Delete (archive) an asset with confirmation; it disappears from the list; its URL shows "Asset not found" | REQ-AST-06, REQ-AST-04 AC3, BR-04 | T-19 → T-27 |
| TC-64 | Viewer: no Add / Edit / Delete / Users; `/users` and `/assets/new` → Access denied; map popup without Edit / Delete | BR-12, REQ-AST-01 AC5, REQ-AST-05 AC6, REQ-MAP-04 AC2, REQ-CAT-01 AC2, REQ-USR-03 AC4 | T-23 → T-27 |
| TC-65 | **Stored XSS:** an Admin saves `<img src=x onerror=alert(1)>` as asset name and notes, category names and a user's full name; the text is shown **literally** (no dialog, no `<img>` element, no console error) in the list, details, map popup, DLG-01 nearby list, DLG-02 delete message (MSG-11), DLG-04 (MSG-20), DLG-06 (MSG-25), users and categories lists, dashboard and toasts | NFR-07 (XSS), spec 5.7 | T-23 → T-27 |

### 10.4 Manual (Phase 05)

| TC | Title | Covers | Prepared in |
|---|---|---|---|
| TC-70 | Main flows on latest Chrome, Edge, Firefox, Safari | NFR-01 | Phase 05 |
| TC-71 | Widths 360 / 400 / 768 / 1366 / 1920: no horizontal scroll; long text wraps (100-char name, 1,000-char note); touch targets | NFR-03, DR-01, DR-02 | T-25 |
| TC-72 | Every screen in AR and EN: direction, no untranslated text, statuses and categories in the language, dates DD/MM/YYYY, Western digits, user text shown as entered | NFR-02, NFR-04, Q-17 | T-25 |
| TC-73 | Keyboard: location picker (arrows, +/−, "Set location here"), dialogs (focus, `Esc`), password toggle | DR-18, NFR-09, DR-19 | T-33 |
| TC-74 | Volume and performance with the initial volume (`seed-10k`: 10,000 active assets + 200 archived, 50 user accounts): every list, map and dashboard view works with this data; browser timings for list first page, map, dashboard ≤ 3 s and search / filter ≤ 2 s — conditions documented (NFR-06). *(v0.5: concurrent-connections load test removed, CR-01.)* | NFR-05, NFR-06, REQ-AST-03 AC2, REQ-MAP-02 AC2 | T-28 |
| TC-75 | Map: initial view Saudi Arabia; marker colour **and** shape per status; legend above the map; clusters when zoomed out; popup content and thumbnail | REQ-MAP-02, REQ-MAP-03, REQ-MAP-04, NFR-04 | T-23 |
| TC-76 | Users screen: create / edit / deactivate (confirm) / reactivate (no confirm); own row limits; messages MSG-21 … MSG-25, toasts | REQ-USR-03 … 05, BR-17, DQ-08 | T-10 |
| TC-77 | Categories screen: add / rename / delete, MSG-18 / MSG-19, Viewer read-only | REQ-CAT-01 … 04 | T-12 |
| TC-78 | Asset form: field errors and focus, counters, image file choice on a phone, image preview / remove, MSG-06 from server next to the map, DLG-07 unsaved changes (leave and language switch), no categories → MSG-27, map error → MSG-29 | REQ-AST-01, -05, -07, DQ-05, DQ-09, DR-15 | T-21 |
| TC-79 | Dashboard look: cards, bars, long labels wrap, not clickable | REQ-DSH-01 … 03, DQ-03, DR-01 | T-24 |
| TC-80 | Usability: list, map, dashboard, add asset reachable in one click from the menu; every error says what to do | NFR-09 | Phase 05 |
| TC-81a | **Visual review** (D-52): each view of `docs/02-product-design/screens/` side by side with the built app at the same width and language; differences recorded and classified (bug / accepted / design change DC) | design.md 10.2, F-10 | T-27, Phase 05 |
| TC-81 | Data protection: no page or API data without login; DB holds only full name, username, role, active flag and a password **hash**; logs contain no passwords, cookies or keys; HTTPS settings documented | NFR-07, NFR-08 | T-26 |
| TC-82 | Map licence: attribution always visible; reviewer package and published files contain **no API key** (search of the package); organization basemap only by configuration (T-30, conditional) | NFR-10, ADR-02, D-61 | T-20, T-32 |
| TC-83 | Unknown front-end route → "Page not found" (MSG-40), not "Asset not found" | P-10 | T-08 |
| TC-84 | Exploratory API checks with the Postman collection `tests/postman/` and the Postman CLI (optional; the organization's usual tool) | NFR-07 | Phase 05 |
| TC-85 | Field-capture helpers, F-11 (**Could**): (a) "My location": marker placed at device position; refused permission → MSG-32, map picking still works; (b) camera capture on a phone opens the camera and the photo is validated like a file (BR-03) | REQ-MAP-01 AC3, REQ-AST-07 AC5 | T-29 |
| TC-86 | **API test, only if TQ-05 is confirmed** — login lockout per username + IP: 5 failures → locked from that IP only; other IP not affected; same MSG-03 | NFR-07, TQ-05 | T-31 |

### 10.5 Release (Phase 06 gate)

| TC | Title | Covers | Task |
|---|---|---|---|
| TC-90 | **Clean-machine check** (by hand on another Windows PC without .NET / Node, D-67 O5; a `release.yml` job is the later option): download `GeoAssets-<version>-win-x64.zip` from the GitHub Release, verify SHA-256, unzip, start `GeoAssets.Api.exe` with no `dotnet` / `node` on PATH and an empty `DOTNET_ROOT`; `/api/health` 200 `{"status":"ok"}` within 60 s; `/login` 200 with the app root and its script file 200; demo `admin` and `viewer` log in (200, correct role) and `/api/auth/me` with the cookie 200; console log and screenshots kept as evidence | Phase 06 gate "runs from a clean setup", NFR-01, ADR-09 | T-32 |

## 11. Continuous integration
GitHub Actions `ci.yml` on every push and pull request to `main` (build steps through `scripts/build.sh`): `dotnet restore` → `dotnet format --verify-no-changes` →
`dotnet build` → `dotnet test` (unit + API, coverlet report) → `npm ci` → ESLint → Vitest → `npm run build` →
`dotnet publish` → Playwright smoke (2 projects, Chromium) and visual assertions (after acceptance) → `dotnet list package --vulnerable --include-transitive` +
`npm audit --omit=dev --audit-level=high`. **Two jobs in this delivery** (ADR-08): (1) build + SQLite unit / repository / API + front end; (2) E2E + visual.
T-34 (after delivery) adds the **Oracle** repository + API job (Oracle Database Free container or organization
schema, TQ-15). The organization's Jenkins pipeline
uses the same steps (ADR-09).
A red pipeline blocks merging. Playwright traces and screenshots are kept as artefacts on failure.

**Live map tiles are not in the CI gate (user's rule, D-90, 2026-12-15).** A test that depends on the live OSM tile
server (an external service the project does not control) must not block a merge.

| Group | Which tests | Where it runs |
|---|---|---|
| CI gate | Unit, API, Vitest, and E2E map tests that do **not** need live tiles: they use fixtures (the map module with test data on the check page; the app with a local fixture tile source — `Map` provider `custom` → a local tile server with fixture PNGs, set up in T-27) | Every push / pull request; red blocks merging |
| Live-tile check | Tests tagged **`@live-osm`** in their title — now `map-check.spec.ts` (real OSM tiles load with the origin `Referer`, are real map images, no Esri request, CSP) | Separate **manual / nightly** check: `npx playwright test --grep @live-osm`; the CI gate runs `--grep-invert @live-osm`. A failure is triaged (OSM down vs our defect) and never blocks a merge |

**Built in T-27 (D-92, user's choice: block live tiles, no fixture tile server):**

| Item | How |
|---|---|
| Gate | `npm run test:gate` = `--grep-invert "@live-osm|@visual"`, with `GEOASSETS_BLOCK_LIVE_TILES=1`: Chromium resolves `tile.openstreetmap.org` to nothing, so a gate test that needs live tiles fails at once (checked: the `@live-osm` test fails under it; all gate tests pass). Maps in the gate show markers, clusters and the picker on a grey background |
| E2E credentials in CI | The e2e job creates the Admin `e2eadmin` with a **random password per run** (`openssl rand`, masked with `::add-mask::`), passed to Playwright through the job environment — never stored in the repo or in GitHub secrets |
| Live-tile check | `.github/workflows/live-osm.yml`: nightly 01:30 UTC and by hand; `npm run test:live-osm` |
| Visual capture | `npm run test:visual` (`visual-capture.spec.ts`, tag `@visual`): the built app under the baseline names (20 views × 360-ar / 1366-en); CI artifact `visual-capture` for the person's side-by-side review (design.md 10.2). Not captured: SCR-03-empty-state, SCR-04-map-error, GALLERY-components — by hand |

**Playwright settings (D-78), set when the config is created in T-27** (no `playwright.config.ts` exists yet —
Phase 04 has not started):

```ts
use: {
  screenshot: 'only-on-failure',   // every failing E2E test produces a screenshot
  trace: 'retain-on-failure',      // and a trace (log, network, console, DOM per step)
}
```

Both values are documented options (https://playwright.dev/docs/test-use-options, checked 2026-12-13). The
screenshot or trace of a failure is what is attached to its bug (6.2).

`release.yml` on a version tag `v*`: full suite → reviewer package (self-contained `win-x64` zip + START-HERE.txt +
SHA-256) → GitHub Release asset; the clean-machine check TC-90 is then done by hand (D-67 O5).

## 12. Regression
Every fixed defect gets a test at the lowest level that can show it (unit → API → E2E), referenced in the bug report.
Before release (Phase 06) the full automated suite and the manual checklists TC-70 … TC-83 are re-run on the release build.

## 13. First timings with the initial volume (T-28, informative — not TC-74)

TC-74 (browser timings, Phase 05) is the measurement of record for NFR-06. These are first **server** timings, as a check
that nothing is far off.

| Condition | Value |
|---|---|
| Date / commit | 2026-12-15, T-28 (Refs #42) |
| Machine | Developer laptop (Windows 11 Pro); Debug build; SQLite; app and `curl` on the same machine (no network) |
| Data | `seed-10k` on an empty data folder: 10,000 active + 200 archived assets, 50 users, 5 categories; loading took 2.0 s |
| Method | `curl` with a logged-in session, 3 calls each; first call (cold) and then warm calls |

| Request | Cold | Warm | Size |
|---|---|---|---|
| List, first page `/api/assets?page=1` | 0.12 s | 0.015 s | 4.2 KB |
| Search, Arabic word (1,000 matches) | 0.04 s | 0.02 s | 4.4 KB |
| Search by number `GA-0099` | 0.03 s | 0.009 s | 4.2 KB |
| Filters status + category | 0.02 s | 0.01 s | 3.9 KB |
| Map data, all 10,000 (gzip) | 0.08 s | 0.15 s | 290 KB |
| Map data, status Good (gzip) | 0.09 s | 0.08 s | 154 KB |
| Dashboard | 0.11 s | 0.03 s | 0.5 KB |

All are far below the NFR-06 limits (3 s / 2 s). The browser timings still need the rendering time (map drawing
with 10,000 points is measured by `map-markers.spec.ts` and in TC-74).

