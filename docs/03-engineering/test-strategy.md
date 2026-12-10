# GeoAssets — Test Strategy (Phase 03, Step 3)

| Item | Value |
|---|---|
| Version | 0.1 |
| Date | 2026-12-10 |
| Inputs | `requirements.md` v1.3 · `design.md` v1.4 · `technical-spec.md` v0.2 · ADR-08 (testing tools) · `tasks.md` |
| Status | **Complete — pending joint review** |

---

## 1. Goals
- Prove every REQ, BR and NFR with at least one planned test (`traceability-matrix.md`).
- Prove that **security and business rules are enforced on the server** (NFR-07, DR-17): this is the main automated gate.
- Keep the automated suite fast and stable so it runs on every push; use manual testing where a human eye is better
  (layout, RTL, maps, browsers, performance under documented conditions).

## 2. Test levels and tools (ADR-08)

| Level | What | Tool (licence) | Where it runs | Gate |
|---|---|---|---|---|
| **Unit** | Rules and services: text keys, lengths, passwords, session store, boundary, nearby, dates, filters, images, catalog parity, basemap config | Vitest (MIT) + `@vitest/coverage-v8` (MIT) | Local + CI, every push | **Phase 04 gate** |
| **API** | Every endpoint through Fastify `inject()` on a fresh SQLite test database: status codes, envelopes, MSG IDs, business rules, security headers, CSRF, sessions, and the **full permission matrix** | Vitest + Fastify `inject()` | Local + CI, every push | **Phase 04 gate** |
| **E2E smoke** | 5 flows on the production build, **4 projects: 360 / 1366 px × AR / EN**; fail on console errors or CSP violations | Playwright Test (Apache-2.0), Chromium | Local + CI, every push | Phase 04 gate (smoke) |
| **Manual** | Browsers, all widths, RTL review, keyboard, map behaviour, screen flows, performance with 10,000 assets, usability, data protection review | Checklists below; browsers; optional Postman CLI collection for exploratory API checks (not a gate) | Phase 05 | Phase 05 exit |
| **Static** | Lint, dependency audit | ESLint (MIT); `npm audit --omit=dev --audit-level=high` | CI | Phase 04 gate |

**Coverage target** (reported, not a hard gate): ≥ 85 % lines for `src/server/rules` and `src/server/services`;
100 % of routes in the permission matrix (hard gate via TC-20).

## 3. Automated vs manual

| Area | Automated | Manual (Phase 05) |
|---|---|---|
| Permissions, BR-17 / BR-18, deactivation, timeout, CSRF | ✅ API (TC-20 … TC-34) | Spot check in browser |
| Business rules (nearby, boundary, archive, uniqueness, numbers, dates) | ✅ Unit + API | — |
| Image validation and metadata removal | ✅ Unit + API (fixtures) | Camera upload on a phone (TC-78) |
| Main flows in the browser | ✅ E2E smoke (TC-60 … TC-64) | Remaining flows (TC-76 … TC-79) |
| RTL / LTR, widths 360 / 768 / 1366 / 1920, long text | Partly (smoke at 360 / 1366, AR / EN) | ✅ TC-71, TC-72 |
| Browsers Chrome, Edge, Safari, Firefox (NFR-01) | Chromium only | ✅ TC-70 |
| Map look: clustering, markers, legend, popup, attribution | API data only | ✅ TC-75, TC-82 |
| Keyboard location picking (DR-18) | — | ✅ TC-73 |
| Performance NFR-05 / NFR-06 | Server timing in T-28 (informative) | ✅ TC-74 under documented conditions |

## 4. Test data

| Data set | Content | Used by |
|---|---|---|
| **Per-test fixtures** | Each API test file builds the app with `buildApp()` on a fresh temporary data folder; helpers create users (Admin, second Admin, Viewer, inactive), categories and assets at known coordinates | Unit + API |
| **Nearby geometry** | Points at 9.9, 10.0, 10.1 and 11 m from a base point (computed with the same haversine, checked against an independent calculation), plus other-category and archived neighbours | TC-07, TC-08, TC-42, TC-43 |
| **Boundary points** | Accepted: Riyadh, Jeddah corniche, Dammam, Abha, Tabuk, Farasan Islands. Refused: Amman, Kuwait City, Manama, Doha, Sanaa, Red Sea mid-channel | TC-05, TC-06, TC-41 |
| **Image files** | Valid JPG with GPS EXIF, valid PNG, GIF, PDF renamed `.jpg`, 6 MB JPG, 5 MB JPG (limit), pixel-bomb PNG | TC-13, TC-47 |
| **Long text** | 100-character name without spaces, 1,000-character note without spaces, 101 / 1,001 characters, Arabic + emoji (code-point counting) | TC-02, TC-39, TC-71 |
| **E2E seed** | Small fixed seed (like the prototype): Admin, Viewer, inactive user, 4 categories, ~20 assets incl. a pair 6 m apart | TC-60 … TC-64 |
| **Demo seed** | `npm run seed:demo` (prototype-like, never in production) | Manual tests, demos |
| **Performance seed** | `npm run seed:10k`: **10,000 active assets** spread over Saudi cities, all categories and statuses, + 200 archived, + 50 users | TC-74 (NFR-05, NFR-06) |

Demo and test passwords are never used in production (`seed:demo` refuses `NODE_ENV=production`).

## 5. Environments
- **Automated:** Node LTS (pinned), Windows dev machine and GitHub Actions (Ubuntu). E2E against the production build
  started on a random port with a temporary data folder.
- **Manual (Phase 05):** production build (`npm run build` + `npm start`) on the dev machine; phone on the same network
  for mobile checks; latest stable Chrome, Edge, Firefox (Windows) and Safari (iPhone / macOS, if available — otherwise
  recorded as a gap).
- **Performance:** documented with the results: data volume, device and CPU, browser version, network (e.g. local and
  throttled "Fast 4G"), server setup (NFR-06).

## 6. Entry and exit criteria for Phase 05 (Testing & QA)

**Entry**
1. Phase 04 tasks T-01 … T-28 done (or cut with agreement, `tasks.md`).
2. CI green on `main`: lint, unit, API (incl. full permission matrix), build, E2E smoke, `npm audit` gate.
3. App runs from a clean clone with `npm ci` → `npm run setup` → `npm run build` → `npm start`.
4. Demo and 10k seeds work.
5. No known open Critical defect.

**Exit**
1. All planned test cases in section 8 executed; results recorded in `docs/05-testing/`.
2. Every **Must** REQ passed, or a failure accepted and deferred by the Business Owner in writing.
3. **No open Critical defects** (CLAUDE.md gate); open High defects only with Business Owner agreement and a workaround.
4. NFR-06 measured with 10,000 assets and the conditions documented.
5. Test report written: scope, results per TC, defects by severity, known gaps (e.g. a browser not available).

## 7. Defects

### 7.1 Severity

| Severity | Meaning | Examples |
|---|---|---|
| **Critical** | Security or data protection broken, data loss, or a core flow blocked with no workaround | Viewer can change data through the API; deactivated user still gets data; login impossible; assets lost after restart |
| **High** | A Must requirement or business rule is wrong, a workaround exists or only part of a flow fails | Nearby warning missing at 10.0 m; archived asset counted on the dashboard; MSG-06 not shown; wrong date filter |
| **Medium** | Should-level behaviour or UI defect that affects use but not the result | Layout breaks at 768 px; wrong focus after dialog; untranslated label |
| **Low** | Cosmetic or wording | Spacing, icon alignment, minor text |

Priority (P1 – P3) is set separately by the Business Owner / manager for fixing order.

### 7.2 Bug report format (`docs/05-testing/bugs/BUG-NN.md` or one table in the test report)

| Field | Content |
|---|---|
| ID | `BUG-NN` |
| Title | Short: what is wrong, where |
| Related IDs | REQ / BR / NFR / MSG / SCR / TC |
| Environment | Commit / version, browser + version, device, width, language (AR/EN), role, data set |
| Preconditions | e.g. "Admin logged in; asset GA-000012 at point P" |
| Steps to reproduce | Numbered, minimal |
| Expected result | With the requirement reference (e.g. "MSG-24 shown, BR-18") |
| Actual result | What happened, incl. message text or HTTP status |
| Evidence | Screenshot, video, response body, log line (no passwords or session IDs) |
| Severity / Priority | Section 7.1 |
| Status | New → Open → Fixed → Retest passed / Reopened → Closed |
| Fix reference | Commit and the test that now covers it (every fixed bug gets a regression test where possible) |

## 8. Planned test cases (TC catalogue)

Type: **U** unit · **A** API · **E** E2E smoke · **M** manual (Phase 05). Task = where the test is written first (`tasks.md`).

### 8.1 Unit

| TC | Title | Covers | Task |
|---|---|---|---|
| TC-01 | Username key: "Admin" / "admin" / "ADMIN" / "␣admin␣" → same key; Arabic unchanged | BR-22, TQ-06 | T-04 |
| TC-02 | Text rules: trim, blank = missing, length counted in code points (Arabic, emoji), limits 50 / 100 / 1,000 | BR-13 | T-04 |
| TC-03 | scrypt: hash + verify with **production parameters does not throw** (`maxmem`); string carries parameters; older parameters still verify; password case-sensitive | NFR-07, BR-22 | T-04 |
| TC-04 | Session store: get / set / destroy, expired row not returned and deleted, `destroyByUser`, `deleteExpired` | NFR-07, DQ-06, DQ-07 | T-05 |
| TC-05 | Boundary accepts Riyadh, Jeddah corniche, Dammam, Abha, Tabuk, Farasan | BR-16 | T-13 |
| TC-06 | Boundary refuses Amman, Kuwait City, Manama, Doha, Sanaa, Red Sea mid-channel | BR-16, DR-13 | T-13 |
| TC-07 | Haversine: 9.9 m and 10.0 m → nearby; 10.1 m and 11 m → not nearby | BR-07 | T-14 |
| TC-08 | Nearby filters: other category → none; archived → none; asset itself excluded | BR-08, BR-21, BR-04 | T-14 |
| TC-09 | Change detection: name / status / notes / image change → no check; location or category change → check | BR-21 | T-14 |
| TC-10 | Registration date in Asia/Riyadh: 21:30 UTC → next calendar day | BR-14, NFR-04 | T-15 |
| TC-11 | Dates: DD/MM/YYYY strict (31/02/2026, 1/1/26 refused), ISO conversion both ways, from ≤ to | REQ-AST-09, DR-12 | T-15 |
| TC-12 | Search builder: partial case-insensitive name, number contains, `%` and `_` escaped, active only | REQ-AST-08, BR-04 | T-15 |
| TC-13 | Image pipeline: JPG / PNG accepted; GIF, PDF-as-JPG, corrupt, pixel bomb refused; **EXIF / GPS removed**; orientation applied; thumbnail ≤ 320 px | BR-03, NFR-08 | T-17 |
| TC-14 | Catalog parity: same keys in `ar.json` / `en.json`, same placeholders, MSG-01 … MSG-40 present | NFR-02, P-10 | T-08 |
| TC-15 | Last-active-Admin rule: counts **other** active Admins; demote / deactivate allowed only if ≥ 1 remains | BR-18 | T-07 |
| TC-16 | Asset number: counter increments atomically, format `GA-000001`, never reused | BR-01 | T-02 |
| TC-17 | Schema constraints: unique `username_key`, `name_ar_key`, `name_en_key`, `asset_number`; status check; FK RESTRICT on category | BR-01, BR-02, BR-11, BR-15, BR-22 | T-02 |
| TC-18 | Basemap config: `osm` → tile layer with URL + attribution; `esri` → Esri static layer with style + key; unknown → error | NFR-10, ADR-02 | T-20 |

### 8.2 API

| TC | Title | Covers | Task |
|---|---|---|---|
| TC-20 | **Permission matrix:** every registered route × anonymous / Viewer / Admin / deactivated → expected 2xx / 401 / 403 / 404 (spec 5.3); fails if a route is missing from the table | NFR-07, NFR-08, BR-12, BR-05, DR-17 | T-05 → T-26 |
| TC-21 | A route without declared roles makes `buildApp()` fail | NFR-07 | T-05 |
| TC-22 | Login succeeds with "ADMIN", "Admin", "␣admin␣" for user "admin"; returns user + CSRF token | REQ-USR-01 AC1, AC6, BR-22 | T-06 |
| TC-23 | Wrong password and unknown username → same 401 MSG-03; "riyadh2026" for "Riyadh2026" refused | REQ-USR-01 AC3, AC7, BR-22 | T-06 |
| TC-24 | Inactive user with correct password → 401 MSG-04 | REQ-USR-01 AC4, BR-19 | T-06 |
| TC-25 | Session ID changes at login; after logout every protected call → 401; `/api` JSON has `Cache-Control: no-store` | REQ-USR-02 AC1–AC2, NFR-07 | T-06 |
| TC-26 | Idle timeout: request after 30 min of no activity (clock mocked) → 401; activity at 29 min renews | DQ-07, NFR-07 | T-05 |
| TC-27 | User deactivated while logged in → next request 401, no data, all their session rows deleted | DQ-06, BR-19, REQ-USR-05 AC1 | T-07 |
| TC-28 | Unsafe request without / with wrong CSRF token → 403; foreign `Origin` → 403 (also on login); non-JSON body → refused | NFR-07 | T-03, T-05 |
| TC-29 | Security headers present; CSP has `style-src 'unsafe-inline'` and the tile host for `osm` and for `esri` | NFR-07, NFR-10, ADR-05 | T-03 |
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
| TC-54 | Unknown `/api` path → 404 envelope; forced error → 500 MSG-28 without stack trace; health public | NFR-07 | T-03 |

### 8.3 E2E smoke (each runs in 4 projects: 360 px AR, 360 px EN, 1366 px AR, 1366 px EN; each fails on console errors or CSP violations)

| TC | Title | Covers | Task |
|---|---|---|---|
| TC-60 | First visit in Arabic (RTL), switch to English, log in as "ADMIN", dashboard shown, log out, Back shows no data; no sign-up link | REQ-USR-01 AC1–AC2, AC5–AC6, REQ-USR-02, BR-10, NFR-02, NFR-03 | T-09 → T-27 |
| TC-61 | Add asset 6 m from a same-category asset → DLG-01 → "Save anyway" → SCR-05 with MSG-10 | REQ-AST-01, REQ-MAP-01, REQ-MAP-06, BR-09 | T-21 → T-27 |
| TC-62 | Search + filter in the list, switch to map: same set; "Clear filters" restores all | REQ-AST-08, REQ-AST-09, REQ-MAP-05 | T-23 → T-27 |
| TC-63 | Delete (archive) an asset with confirmation; it disappears from the list; its URL shows "Asset not found" | REQ-AST-06, REQ-AST-04 AC3, BR-04 | T-19 → T-27 |
| TC-64 | Viewer: no Add / Edit / Delete / Users; `/users` and `/assets/new` → Access denied; map popup without Edit / Delete | BR-12, REQ-AST-01 AC5, REQ-AST-05 AC6, REQ-MAP-04 AC2, REQ-CAT-01 AC2, REQ-USR-03 AC4 | T-23 → T-27 |

### 8.4 Manual (Phase 05)

| TC | Title | Covers | Prepared in |
|---|---|---|---|
| TC-70 | Main flows on latest Chrome, Edge, Firefox, Safari | NFR-01 | Phase 05 |
| TC-71 | Widths 360 / 400 / 768 / 1366 / 1920: no horizontal scroll; long text wraps (100-char name, 1,000-char note); touch targets | NFR-03, DR-01, DR-02 | T-25 |
| TC-72 | Every screen in AR and EN: direction, no untranslated text, statuses and categories in the language, dates DD/MM/YYYY, Western digits, user text shown as entered | NFR-02, NFR-04, Q-17 | T-25 |
| TC-73 | Keyboard: location picker (arrows, +/−, "Set location here"), dialogs (focus, `Esc`), password toggle | DR-18, NFR-09, DR-19 | T-20 |
| TC-74 | Performance with 10,000 assets: list first page, map, dashboard ≤ 3 s; search / filter ≤ 2 s; 50 users (NFR-05) — conditions documented | NFR-05, NFR-06, REQ-AST-03 AC2, REQ-MAP-02 AC2 | T-28 |
| TC-75 | Map: initial view Saudi Arabia; marker colour **and** shape per status; legend above the map; clusters when zoomed out; popup content and thumbnail | REQ-MAP-02, REQ-MAP-03, REQ-MAP-04, NFR-04 | T-23 |
| TC-76 | Users screen: create / edit / deactivate (confirm) / reactivate (no confirm); own row limits; messages MSG-21 … MSG-25, toasts | REQ-USR-03 … 05, BR-17, DQ-08 | T-10 |
| TC-77 | Categories screen: add / rename / delete, MSG-18 / MSG-19, Viewer read-only | REQ-CAT-01 … 04 | T-12 |
| TC-78 | Asset form: field errors and focus, counters, phone camera upload, image preview / remove, MSG-06 from server next to the map, DLG-07 unsaved changes (leave and language switch), no categories → MSG-27, map error → MSG-29 | REQ-AST-01, -05, -07 AC5, DQ-05, DQ-09, DR-15 | T-21 |
| TC-79 | Dashboard look: cards, bars, long labels wrap, not clickable | REQ-DSH-01 … 03, DQ-03, DR-01 | T-24 |
| TC-80 | Usability: list, map, dashboard, add asset reachable in one click from the menu; every error says what to do | NFR-09 | Phase 05 |
| TC-81 | Data protection: no page or API data without login; DB holds only full name, username, role, active flag and a password **hash**; logs contain no passwords, cookies or keys; HTTPS settings documented | NFR-07, NFR-08 | T-26 |
| TC-82 | Map licence: attribution always visible; provider switch by configuration (OSM ↔ Esri if a key exists) | NFR-10, ADR-02 | T-30 |
| TC-83 | Unknown front-end route → "Page not found" (MSG-40), not "Asset not found" | P-10 | T-08 |
| TC-84 | Exploratory API checks with the Postman CLI collection (optional) | NFR-07 | Phase 05 |
| TC-85 | "My location" (Could): marker placed at device position; refused permission → MSG-32 | REQ-MAP-01 AC3 | T-29 |
| TC-86 | **API test, only if TQ-05 is confirmed** — login lockout per username + IP: 5 failures → locked from that IP only; other IP not affected; same MSG-03 | NFR-07, TQ-05 | T-31 |

## 9. Continuous integration
GitHub Actions on every push and pull request to `main`: `npm ci` → ESLint → Vitest (unit + API, coverage report) →
`npm run build` → Playwright smoke (4 projects, Chromium) → `npm audit --omit=dev --audit-level=high`.
A red pipeline blocks merging. Playwright traces and screenshots are kept as artefacts on failure.

## 10. Regression
Every fixed defect gets a test at the lowest level that can show it (unit → API → E2E), referenced in the bug report.
Before release (Phase 06) the full automated suite and the manual checklists TC-70 … TC-83 are re-run on the release build.
