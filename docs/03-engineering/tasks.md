# GeoAssets — Implementation Task Plan (Phase 03, Step 3)

| Item | Value |
|---|---|
| Version | 0.6 |
| Date | 2026-12-13 |
| Inputs | `technical-spec.md` v0.4 · ADR-01 … ADR-09 (ADR-01 rev 3: ASP.NET Core) · `test-strategy.md` (TC IDs) · `traceability-matrix.md` |
| Change (v0.6) | Batch 3: T-27 includes the visual comparison against the baselines (+0.25 h, D-52). **The full re-plan for D-46 (.NET 10, TypeScript, Oracle, ArcGIS SDK) and the 2-day time box (D-45) is Step 3 of Batch 3 — not done yet.** |
| Change (v0.5) | Batch 1: CR-01 — autocannon load script removed from T-28 (no concurrent-users figure in the input; the small saving is kept for the Phase 03 re-plan against the BO's 2-day time box, D-45). CR-02 — camera capture moved to the Could task T-29 (F-11). Re-plan and the user's stack decisions (D-46) follow in the next Phase 03 batch. |
| Change (v0.4) | Simple, reliable delivery (ADR-09 rev 4): build scripts in T-01, demo mode in T-28, new **Phase 06 task T-32** (reviewer package, GitHub Release, clean-machine check). Phase 04 Must ≈ **25.0 h**; with T-32 ≈ **26.25 h**. |
| Change (v0.3) | Stack corrected to **React + ASP.NET Core Web API + EF Core / SQLite** (TQ-09 answer). Back-end tasks rewritten for .NET; front-end tasks unchanged; task IDs, covered IDs and tests kept. Estimate **≈ 24.5 h** (+1.5 h). |
| Status | **Complete — pending joint review.** Phase 04 starts only after Phases 01, 02 and 03 are all **Approved** (CLAUDE.md). |

## How to use this plan
- Tasks run **in order** (dependencies listed). Each task is **≤ 2 hours**; estimates assume **AI-assisted development**
  (AI writes code and tests, the developer reviews, runs and fixes) and reuse of the prototype's CSS, texts and screen logic.
- **TDD:** for each task, write the tests in "Tests first" before the code; the task is done when they pass in CI.
  TC IDs are defined in `test-strategy.md` section 8.
- The estimate assumes a developer who knows ASP.NET Core and React (the organization's stack). Commit after each task: `feat(<area>): T-NN <title>`. Update `WORKLOG.md` after each session.
- Priority: **Must** unless marked. Conditional tasks run only if a TQ answer asks for them.

---

## M0 — Setup

| ID | Task | Covers | Depends | Tests first | Done when | Est. |
|---|---|---|---|---|---|---|
| T-01 | **Project setup and CI.** Apply TQ-01 / TQ-12 (.NET SDK pinned in `global.json`; Node LTS in `.nvmrc`). Create the solution of spec 1.3: `GeoAssets.Api` (Web API, controllers), `GeoAssets.UnitTests`, `GeoAssets.ApiTests` (xUnit); `Directory.Build.props` (nullable, warnings as errors, analyzers), `Directory.Packages.props`, NuGet lock files; `GET /api/health`; root `package.json` with Vite + React skeleton building into `wwwroot`, ESLint, Vitest, Playwright config (4 projects: 360/1366 × ar/en, `webServer` = published app); `.gitignore` (`data/`, `publish/`, `wwwroot` build output); `appsettings.json` without secrets (`Urls` = `http://localhost:5000`). **`scripts/build.ps1` and `scripts/build.sh`**: `npm ci` if needed → `npm run build` into `wwwroot` → `dotnet build`; switches `-Run`, `-Demo`, `-Package` (ADR-09). CI builds through `build.sh`. **GitHub Actions:** restore → `dotnet format --verify-no-changes` → build → `dotnet test` → `npm ci` → lint → Vitest → Vite build → publish → Playwright smoke → `dotnet list package --vulnerable` + `npm audit`. Jenkins steps noted for Phase 06. | NFR-07 (supply chain), R-01, R-15 | — | API: health returns 200 `{status:"ok"}`; E2E: built app loads the login page | `dotnet test` passes; **on a fresh clone, `scripts/build.ps1 -Run` (Windows) and `scripts/build.sh --run` (CI, Linux) build the React app into `wwwroot` and one process serves the SPA and `/api/health` on `http://localhost:5000`**; CI is green on GitHub | 1.5 h |
| T-02 | **Options and database.** Typed options with `ValidateOnStart` (spec 8.1); `GeoAssetsDbContext` (SQLite, WAL, foreign keys ON); entities `User`, `Session`, `Category`, `Asset`, `Counter` with Fluent configurations (unique keys, check constraints, FK RESTRICT, indexes incl. filtered nearby index); first EF Core migration; pending migrations applied at start; counter seed row. | BR-01, BR-02, BR-11, BR-15, BR-22, BR-04 (schema) | T-01 | TC-16, TC-17 | Fresh DB has all tables, keys, checks and indexes; constraint tests pass on real SQLite | 1.0 h |
| T-03 | **Errors and security baseline.** `ErrorHandlingMiddleware` + `InvalidModelStateResponseFactory` (envelope, DTO error → MSG mapping, 404 JSON for `/api/*`, `MapFallbackToFile` for the SPA, no stack traces); `SecurityHeadersMiddleware` (CSP built from map settings, `Permissions-Policy`, `nosniff`, `X-Frame-Options`, `Cache-Control: no-store` on `/api` JSON, no `Server` header); `OriginCheckMiddleware` (Origin + JSON content type); `UseHsts` when HTTPS; response compression for map and list JSON; Serilog (console + rolling file). | NFR-07, REQ-USR-02 AC2, ADR-05 | T-02 | TC-29, TC-54, TC-28 (Origin part) | Headers and CSP match spec 5.6 for `osm` and `esri`; error envelope matches spec 3.1 | 1.0 h |

## M1 — Authentication and users

| ID | Task | Covers | Depends | Tests first | Done when | Est. |
|---|---|---|---|---|---|---|
| T-04 | **Text rules and passwords.** `Rules/Limits.cs`, `Rules/TextRules.cs` (trim, NFKC lower-case keys, code-point length via `EnumerateRunes`), `PasswordService` (`PasswordHasher<User>`, `IterationCount = 210_000`, dummy hash, rehash on `SuccessRehashNeeded`). | BR-13, BR-22, NFR-07 | T-01 | TC-01, TC-02, TC-03 | Unit tests pass, incl. "stored iteration count = 210,000" | 0.5 h |
| T-05 | **Sessions and authorization.** `DbTicketStore` (`ITicketStore` + `RemoveByUserAsync` / `DeleteExpiredAsync`, hourly `BackgroundService`); cookie authentication (`ga_sid`, session cookie, `SessionStore`); `OnValidatePrincipal`: load user, inactive → reject + delete + 401, idle check on `LastSeenUtc` with `TimeProvider`, role from DB; `OnRedirectToLogin/AccessDenied` → 401 / 403 JSON; Data Protection keys in `DataDir/keys`; `[Authorize(Roles)]` + fallback policy; **start-up check: an endpoint without roles stops the app**; antiforgery (`X-CSRF-TOKEN`, global auto-validate filter). Permission-matrix test **skeleton** (table from spec 5.3). | NFR-07, DQ-06, DQ-07, BR-12, DR-17 | T-03, T-04 | TC-04, TC-21, TC-26, TC-28 | Store and auth tests pass (idle 29 / 31 min with `FakeTimeProvider`); a test endpoint without roles makes start-up fail | 1.5 h |
| T-06 | **Auth endpoints and first Admin.** `POST /auth/login` (username key, exact password, dummy hash for unknown users, MSG-03 / MSG-04, new session key, antiforgery token for the new user), `POST /auth/logout`, `GET /auth/me`, `GET /config`. Commands `setup` + `create-admin` (interactive or `Admin:*` settings; never demo users). Security-event logging for login/logout. | REQ-USR-01, REQ-USR-02, BR-19, BR-22, TQ-06 | T-05 | TC-22, TC-23, TC-24, TC-25, TC-53 | Login works with any username letter case; wrong-case password refused; `dotnet run -- setup` creates the first Admin | 0.75 h |
| T-07 | **Users API.** `GET/POST /users`, `PATCH /users/:id`, `POST /users/:id/deactivate` (deletes that user's sessions), `/reactivate`; BR-17 / BR-18 checks inside one transaction; MSG-21 / -22 / -23 / -24; no DELETE route; logging of user changes. | REQ-USR-03, -04, -05, BR-10, BR-17, BR-18, BR-19, BR-22, DQ-06, TQ-03 | T-06 | TC-15, TC-27, TC-30, TC-31, TC-32, TC-33, TC-34 | All user API tests pass, incl. "A and B deactivate each other → second refused" | 1.0 h |
| T-08 | **Front-end shell and i18n.** Extract `ar.json` / `en.json` from the prototype (same keys and texts); react-i18next with `{` `}` placeholders; `<html lang dir>`; AppFrame, menu, drawer, language switch (remembered, Arabic first), Toast, Dialog, ErrorBox, Loading; SCR-09 pages: Access denied (MSG-17), Asset not found (MSG-16), **Page not found (MSG-40)**. **Add MSG-40 to both catalogs and to design.md 4.10** (P-10). Base CSS from the prototype; self-hosted Noto fonts. | NFR-02, NFR-03, NFR-09, DQ-01, Q-21, P-10, NFR-07 (XSS) | T-01 | TC-14, TC-19 | Catalog parity test passes (incl. MSG-40); app frame renders in AR (RTL) and EN (LTR) | 1.0 h |
| T-09 | **Login and session in the UI.** `api/client.js` (CSRF header, envelope parsing, 401 → SCR-01 + MSG-05, 403 → SCR-09, 404 asset → MSG-16, retry once on CSRF error, MSG-28); SessionContext; SCR-01 with PasswordField (show/hide, DR-19); route guards (`RequireAuth`, `RequireAdmin`); Log out. | REQ-USR-01, REQ-USR-02, NFR-07, DR-19, DQ-06, DQ-07 | T-06, T-08 | TC-60 (E2E written now, run in T-27) | Login / logout / session-end flows work by hand in AR and EN | 0.75 h |
| T-10 | **Users screen.** SCR-08 table/cards, DLG-05 create/edit (own role read-only), DLG-06 deactivate confirm, reactivate without confirm, success toasts MSG-30 / -36 / -37 / -38, error boxes MSG-23 / -24. | REQ-USR-03, -04, -05, BR-17, DQ-08 | T-07, T-09 | TC-76 checklist written | Screen flows work against the API for Admin; Viewer sees SCR-09 | 0.75 h |

## M2 — Categories

| ID | Task | Covers | Depends | Tests first | Done when | Est. |
|---|---|---|---|---|---|---|
| T-11 | **Categories API.** `GET/POST /categories`, `PUT/DELETE /categories/:id`; per-language keys (MSG-18); in-use check incl. archived (MSG-19) + FK RESTRICT. | REQ-CAT-01 … 04, BR-11, BR-15 | T-05 | TC-35, TC-36, TC-37 | All category API tests pass | 0.5 h |
| T-12 | **Categories screen.** SCR-07, DLG-03 (two names, field errors), DLG-04 (confirm, MSG-19), toasts MSG-33 / -34 / -35; Viewer read-only; names sorted by current language. | REQ-CAT-01 … 04 | T-11, T-09 | TC-77 checklist written | Flows work for Admin; Viewer has no actions | 0.5 h |

## M3 — Assets

| ID | Task | Covers | Depends | Tests first | Done when | Est. |
|---|---|---|---|---|---|---|
| T-13 | **Boundary service.** Add `Resources/sau-adm0.geojson` + `README.md` (source, date, ODbL 1.0); `BoundaryService` singleton: NetTopologySuite GeoJSON reader, prepared geometry, `Covers` (lon/lat order); "About / data sources" text with attributions (OSM / Esri, geoBoundaries). | BR-16, DR-13, E-01 | T-01 | TC-05, TC-06 | Accepted and refused test points pass | 0.5 h |
| T-14 | **Nearby service.** Bounding-box LINQ query (filtered index) + haversine; same category, active, `Id != self`; change detection (location or category); result sorted, distance rounded 0.1 m. | BR-07, BR-08, BR-21, BR-04, REQ-MAP-06 | T-02 | TC-07, TC-08, TC-09 | 9.9 / 10.0 / 10.1 / 11 m cases and filters pass | 0.75 h |
| T-15 | **Dates, filters and search.** `Rules/RiyadhDate.cs` (`TimeZoneInfo` `Asia/Riyadh` with `Arab Standard Time` fallback, `TimeProvider`, ISO validation, from ≤ to); filter/search query (name key `EF.Functions.Like` with escaping, number contains, category, status, date range, active only); front-end `lib/dates.js` (DD/MM/YYYY strict ↔ ISO); **Arabic search normalization** for `name_key` and `q` (TQ-11 default, spec 2.4). | BR-14, NFR-04, REQ-AST-08, REQ-AST-09, DR-12, TQ-11 | T-02 | TC-10, TC-11, TC-12, TC-89 | Unit tests pass incl. Riyadh day boundary and 31/02 | 0.5 h |
| T-16 | **Assets API.** `POST /assets`, `GET/PUT/DELETE /assets/:id` with the save sequence of spec 3.5 (fields → boundary → nearby 409 / `confirmNearby` → transaction with counter number and Riyadh date); archive on delete; 404 MSG-16 for archived/unknown; DTOs refuse `assetNumber` / `registrationDate` (unknown fields). | REQ-AST-01, -02, -04, -05, -06, REQ-MAP-01, REQ-MAP-06, BR-01, -02, -04, -05, -06, -09, -13, -14, -16, -20, -21 | T-13, T-14, T-15, T-11 | TC-38, TC-39, TC-40, TC-41, TC-42, TC-43, TC-44, TC-45, TC-46, TC-87 (text limits), TC-88 | All asset API tests pass | 1.25 h |
| T-17 | **Images.** `POST /uploads/images` (`[RequestSizeLimit]`, `MultipartBodyLengthLimit` 5,242,880, 1 file; SkiaSharp `SKCodec`: format by content, 40 MP before decoding, EXIF orientation, re-encode, thumbnail 320 px; `tmp` + 1 h clean-up); attach / replace / remove in `POST/PUT /assets`; `GET /assets/:id/image` and `/thumbnail` (auth, nosniff, 404 when archived); `web.config` `maxAllowedContentLength`. Test fixtures (JPG with GPS EXIF, EXIF-rotated JPG, PNG, GIF, PDF renamed `.jpg`, 6 MB JPG, pixel bomb). | REQ-AST-07, BR-03, NFR-07, NFR-08 | T-16 | TC-13, TC-47, TC-87 (5,242,880 / +1 bytes), TC-88 (upload IDs) | Unit and API image tests pass; EXIF GPS gone after upload; rotated photo upright | 1.25 h |
| T-18 | **Asset list.** `GET /assets` (20 per page, newest first, totals); SCR-03 (table desktop / cards mobile, FilterBar with DateField DD/MM/YYYY, Pager, empty MSG-13, no results MSG-14, MSG-15 / -39); filters in the URL. | REQ-AST-03, -08, -09, BR-04, BR-20, DQ-02, DR-12 | T-15, T-16, T-09 | TC-48, TC-49, TC-50 | API tests pass; list works in AR and EN with filters kept in the URL | 1.0 h |
| T-19 | **Asset details and delete.** SCR-05 (data, image or MSG-31 placeholder, small map placeholder until T-20, notes "—", Admin Edit/Delete), DLG-02 (MSG-11), after delete → SCR-03 + MSG-12. | REQ-AST-04, REQ-AST-06, BR-04 | T-16, T-17 | TC-63 (E2E written now) | Details and delete work; archived URL shows MSG-16 | 0.5 h |
| T-20 | **Map module foundation and location picker.** `basemap.js` (OSM / Esri from `/api/config`, attribution), `SmallMap`, `LocationPicker`: tap / drag, **centre crosshair + "Set location here" button with arrow-key pan and +/− zoom (DR-18)**, read-only coordinates, map container `dir="ltr"`, MSG-29 on load failure. New label keys added to both catalogs and design.md 4.10. Lazy-loaded. | REQ-MAP-01, REQ-AST-04 AC1, NFR-04, NFR-09, DR-18, DR-15, ADR-02 | T-08, T-06 | TC-18; TC-73 checklist written | Picker works by mouse, touch and keyboard; small map on SCR-05 | 1.0 h |
| T-21 | **Asset form.** SCR-06 add/edit: fields, counters (code points), required marks, client pre-checks, image pick → pre-upload, preview, remove; Save → API; DLG-01 nearby (Save anyway / Cancel keeps data); MSG-06 from API next to the map; DLG-07 unsaved changes (leave or language switch); no categories → MSG-27; success MSG-10 / MSG-30. | REQ-AST-01, -02, -05, -07, REQ-MAP-01, REQ-MAP-06, DQ-05, DQ-09, BR-09 | T-17, T-20, T-12 | TC-61 (E2E written now); TC-78 checklist written | Add and edit flows work end to end in AR and EN | 1.0 h |

## M4 — Map

| ID | Task | Covers | Depends | Tests first | Done when | Est. |
|---|---|---|---|---|---|---|
| T-22 | **Map data and markers.** `GET /map/assets` (compact, gzip, same filters as list); SCR-04 with Leaflet.markercluster (`chunkedLoading`), markers as SVG `divIcon` with colour **and** shape per status, initial view = Saudi Arabia. | REQ-MAP-02, REQ-MAP-03, REQ-MAP-05, NFR-04, NFR-06 | T-18, T-20 | TC-51 | API test passes; 10,000 seeded markers display and cluster | 0.75 h |
| T-23 | **Map popup, legend and states.** Popup built with `textContent` (number, name, category, status badge, lazy thumbnail or MSG-31, "View details"; no Edit/Delete), legend row above the map, shared FilterBar with the list (URL), empty MSG-13, no results MSG-14, map error MSG-29 + link to list. | REQ-MAP-03, REQ-MAP-04, REQ-MAP-05, DR-06, DR-15 | T-22 | TC-62, TC-64 (E2E written now); TC-75 checklist written | Same result set on list and map; popup correct for Admin and Viewer | 0.75 h |

## M5 — Dashboard

| ID | Task | Covers | Depends | Tests first | Done when | Est. |
|---|---|---|---|---|---|---|
| T-24 | **Dashboard.** `GET /dashboard` (3 aggregates, all statuses and categories with 0); SCR-02 cards + bars (label · count · bar, wrapping DR-01), not clickable (DQ-03). | REQ-DSH-01, -02, -03, BR-04 | T-16, T-09 | TC-52; TC-79 checklist written | API test passes; dashboard right after add / delete | 0.75 h |

## M6 — i18n, RTL and responsive

| ID | Task | Covers | Depends | Tests first | Done when | Est. |
|---|---|---|---|---|---|---|
| T-25 | **RTL / responsive pass.** Check every screen at 360 / 768 / 1366 / 1920 px in AR and EN: logical properties, mirrored direction icons only, `<bdi>` for user text, `overflow-wrap:anywhere` (100-char name, 1,000-char note without spaces), dates DD/MM/YYYY everywhere, Western digits, toasts position, dialogs focus and `Esc`. Fix what fails. | NFR-02, NFR-03, NFR-04, NFR-09, DR-01, DR-02, DR-03, DR-12 | T-10, T-12, T-21, T-23, T-24 | TC-71, TC-72 checklists | No horizontal scroll at 360 px; no untranslated text; checklists pass | 0.75 h |

## M7 — Hardening and delivery preparation

| ID | Task | Covers | Depends | Tests first | Done when | Est. |
|---|---|---|---|---|---|---|
| T-26 | **Security completion.** Complete the permission-matrix test for **every** registered endpoint × anonymous / Viewer / Admin / deactivated (fails if an endpoint is missing from the table); check that secrets are never logged; vulnerability gates (`dotnet list package --vulnerable`, `npm audit`) in CI. | NFR-07, NFR-08, BR-12, DR-17 | T-07, T-11, T-16, T-17, T-22, T-24 | TC-20 | Matrix test covers 100 % of endpoints and passes | 0.75 h |
| T-27 | **E2E smoke suite.** Finish TC-60 … TC-65 (incl. stored XSS) on the **published** app, 4 projects (360 / 1366 × AR / EN), each failing on browser console errors or CSP violations; run in CI. **Visual comparison against the approved baselines** (`docs/02-product-design/screens/`, design.md 10.2; user decision D-52): screenshots of the same views at 360 / 1366 × AR / EN; first run = human side-by-side review; map tiles and dates masked. | ADR-08, NFR-02, NFR-03, NFR-07, design.md 10.2 | T-25 | TC-60 … TC-65 | Smoke suite green locally and in CI; visual diffs reviewed by a person | 1.5 h (+0.25 h, D-52) |
| T-28 | **Seeds, backup, publish and run notes.** **Demo mode** (`Demo:Enabled`: demo data on first run with an empty database only; start refused on a non-loopback address or under IIS; console banner); commands `seed-demo` (prototype-like data, demo mode only), `seed-10k` (10,000 active + 200 archived + 50 users), `backup` (SQLite online backup + images + keys); `dotnet publish` output started and checked once; `README.md` run steps (clean setup), IIS and Jenkins notes for Phase 06; first timing run with 10k (results noted for Phase 05). | NFR-05, NFR-06, Phase 06 gate | T-24, T-22 | TC-74 preparation, TC-91 | Clean clone → `build.ps1 -Run -Demo` works with demo data; demo guard test passes; published folder runs; 10k seed loads; timings with 10k noted | 1.5 h |

## Phase 06 — Release (planned now, done in Phase 06)

| ID | Task | Covers | Depends | Tests first | Done when | Est. |
|---|---|---|---|---|---|---|
| T-32 | **Reviewer package and clean-machine check.** `scripts/START-HERE.txt`; `build.ps1 -Package` = self-contained single-folder `win-x64` publish with `Demo:Enabled = true` and `Urls = http://localhost:5000`, zipped with START-HERE.txt + SHA-256; `.github/workflows/release.yml` on tag `v*`: tests → package → GitHub Release asset (`gh release`) → job **clean-machine-check** on a fresh `windows-latest` runner (download from the Release, checksum, unzip, start the exe with no `dotnet` / `node` on PATH, smoke check, log artefact). README "Run in 2 minutes" checked against the real release. | Phase 06 gate "runs from a clean setup", NFR-01 (Windows reviewer PC), ADR-09 | T-28 | TC-90 | Tag `v1.0.0` produces a Release with the zip, and the clean-machine job is green | 1.25 h |

## Optional and conditional tasks

| ID | Task | Priority / condition | Covers | Depends | Tests first | Est. |
|---|---|---|---|---|---|---|
| T-29 | **Field-capture helpers (F-11, Could):** "My location" button (geolocation, MSG-32) and camera capture on phones (`capture="environment"` on the image input) | **Could** (REQ-MAP-01 AC3, DQ-04; REQ-AST-07 AC5, CR-02) | REQ-MAP-01 AC3, REQ-AST-07 AC5 | T-21 | TC-85 checklist | 0.5 h |
| T-30 | Esri basemap switch verified with a real key (`MAP_PROVIDER=esri`), CSP and attribution checked | **Only if TQ-08 = yes** (key provided) | NFR-10, ADR-02 | T-22 | TC-82, TC-29 (esri) | 0.5 h |
| T-31 | Login lockout per **username + IP** (5 failures / 15 min, MSG-03), client IP from the trusted proxy | **Only if TQ-05 is confirmed** | NFR-07, TQ-05 | T-06 | TC-86 | 1.0 h |

---

## Estimate

| Milestone | Tasks | Estimate |
|---|---|---|
| M0 Setup | T-01 … T-03 | 3.5 h |
| M1 Auth & users | T-04 … T-10 | 6.25 h |
| M2 Categories | T-11, T-12 | 1.0 h |
| M3 Assets | T-13 … T-21 | 7.75 h |
| M4 Map | T-22, T-23 | 1.5 h |
| M5 Dashboard | T-24 | 0.75 h |
| M6 i18n / RTL | T-25 | 0.75 h |
| M7 Hardening | T-26 … T-28 | 3.5 h |
| **Must total (Phase 04)** | **28 tasks** | **≈ 25.0 h ≈ 3.1 working days** (8 h/day), implementation only |
| Phase 06 release task | T-32 | 1.25 h |
| **Planned total incl. release** | **29 tasks** | **≈ 26.25 h ≈ 3.3 working days** |
| Optional / conditional | T-29 … T-31 | up to 2 h |

**Change against v0.2 (Node.js plan, ≈ 23 h): +1.5 h**

| Task | v0.2 | v0.3 | Why |
|---|---|---|---|
| T-01 Setup and CI | 1.0 h | 1.25 h | Solution with three projects, central package versions, two toolchains (.NET + Node) in CI |
| T-02 Database | 0.75 h | 1.0 h | EF Core entity configurations (checks, filtered index, FKs) are more verbose than Knex migrations |
| T-03 Security baseline | 0.75 h | 1.0 h | No helmet-like package: own security-headers and Origin middleware; Serilog setup |
| T-05 Sessions and auth | 1.25 h | 1.5 h | Ticket store, cookie events (JSON 401/403, idle check), antiforgery bound to the new user, Data Protection keys |
| T-17 Images | 1.0 h | 1.25 h | SkiaSharp needs own code for EXIF orientation (sharp did it with `.rotate()`) |
| T-28 Seeds and delivery | 1.0 h | 1.25 h | Publish output and IIS / Jenkins notes |

**Change in v0.4 (simple, reliable delivery): +0.5 h in Phase 04, +1.25 h in Phase 06** — T-01 1.25 → 1.5 h (build scripts), T-28 1.25 → 1.5 h (demo mode and guard), new T-32 1.25 h (reviewer package, release workflow, clean-machine check).
| Other 22 tasks | 17.25 h | 17.25 h | Front end unchanged; back-end tasks of similar size in C# |

*Not included:* learning time if the developer is new to ASP.NET Core; Oracle (option C would add about 3–5 h, ADR-01).

**Honest view — TQ-10 (open, for the manager; not decided here):**
- The Must scope is about **1.1 days above** a 2-day target **for implementation alone** (≈ 25.0 h vs 16 h; ≈ 26.25 h with the Phase 06 release task T-32).
- In his **first voice message** the manager said the **2 days cover implementation and testing**. Phase 05 (testing,
  defect fixing, test report) must fit in the same 2 days, so the **real gap is larger than 1.1 days**.
- All 27 REQs except one acceptance criterion are **Must** (approved), so functional scope cannot be cut without the
  Business Owner.
- **Recommendation:** start with the **full plan**, **measure actual velocity after M0 + M1** (T-01 … T-10, planned
  9.75 h: compare planned vs. actual hours in `WORKLOG.md`), then **re-plan with the cut list below** and agree the scope
  and dates with the manager.

### What to cut first if time runs out (in this order)
| # | Cut | Effect | Who must agree |
|---|---|---|---|
| 1 | T-29 "My location" + camera capture (F-11) | Could item, not delivered | — (Could) |
| 2 | T-30, T-31 | Only needed if TQ-08 / TQ-05 say so | — |
| 2a | T-32 clean-machine job only (keep the release zip) | The "clean setup" gate falls back to a manual run on another PC | User / manager |
| 3 | E2E smoke on 2 projects instead of 4 (360 AR + 1366 EN) | Less automated RTL/width coverage; the other two become manual in Phase 05 | User / manager |
| 4 | T-28: 10k timing check moves fully to Phase 05 | Earlier warning about NFR-06 is lost | User / manager |
| 5 | T-25 shortened to 360 and 1366 px; 768 / 1920 checked in Phase 05 | More findings later | User / manager |
| 6 | Users and Categories screens: one simple responsive list layout instead of separate mobile cards and desktop tables | Simpler UI on two Admin screens; still usable at 360 px | Business Owner (design change) |
Never cut: server-side permissions and the matrix test, BR checks, boundary and nearby checks, unit + API gate.

### Critical path
T-01 → T-02 → T-03 → T-05 → T-06 → T-15 / T-14 / T-13 → T-16 → T-17 → T-20 → T-21 → T-22 → T-23 → T-25 → T-27.
Front-end shell (T-08) and categories (T-11) can run beside the auth tasks.
