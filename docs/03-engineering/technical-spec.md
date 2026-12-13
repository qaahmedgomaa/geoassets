# GeoAssets — Technical Specification (Phase 03, Step 2)

| Item | Value |
|---|---|
| Version | 0.6 |
| Date | 2026-12-10 |
| Inputs | `requirements.md` v1.3 (Approved) · `design.md` v1.4 (Complete — pending joint review) · `technical-decisions.md` v0.8 and ADR-01 … ADR-09 (ADR-01 rev 3) · prototype |
| Status | **Complete — pending joint review.** Reviewed by the user on 2026-12-10 and accepted with fixes (v0.2). The Business Owner reviews Phases 01–03 together. |
| Stack | React (Vite, no SSR) · **ASP.NET Core Web API (C#)** on the .NET LTS line chosen in TQ-12 (recommended .NET 10) · **EF Core + SQLite** (Oracle-ready) · Leaflet (ADR-01 rev 3, ADR-02). |

## Change log
| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-10 | First version (Step 2). |
| 0.2 | 2026-12-10 | User review fixes: session store named (custom Knex store, 2.2, 5.1); scrypt parameters N=2^16, r=8, p=2 with explicit `maxmem` 128 MiB and memory per concurrent login (5.2, ADR-05); unknown routes show new **MSG-40** "Page not found" instead of MSG-16 (1.4, 7.2, P-10); libvips LGPL note for the joint review (P-11). |
| 0.3 | 2026-12-10 | Step 3 review: Arabic search normalization for `name_key` and `q` (TQ-11 default, 2.4, 3.5); 5 MB defined as 5,242,880 bytes (P-12); XSS, boundary-pair, security-negative and load tests added in `test-strategy.md`. |
| 0.4 | 2026-12-10 | **Stack corrected to ASP.NET Core (TQ-09 answer, ADR-01 rev 3).** Rewritten for .NET: architecture and folder structure (1.1, 1.3), data model as EF Core entities (2), sessions with a ticket store (2.2, 5.1), passwords (5.2), security implementation (5.3–5.7), logging (7.1), configuration and environments (8), risks (9: R-01, R-10 updated; R-15 … R-17 new), review points (P-11 withdrawn). **Unchanged:** business rules, API paths and payloads, error envelope, MSG IDs, check order, screens, NFR approach and test cases. |
| 0.6 | 2026-12-13 | Batch 1: CR-01 (6.1 NFR-05 row = initial volume; `tests/load/` removed), CR-02 (BR-03 UI: camera capture Could). BR-23 = TQ-11 answered yes (2.4, 3.5 unchanged; tatweel per Q-23 default). |
| 0.5 | 2026-12-10 | Simple, reliable delivery (ADR-09 rev 4): `scripts/build.ps1` / `build.sh`, one URL `http://localhost:5000`; `Demo:Enabled` with first-run seed and loopback guard (8.1, 8.3); reviewer package and clean-machine check (8.2); risks R-18, R-19. |

Conventions: IDs as in the requirements (REQ, BR, NFR), design (SCR, DLG, MSG, FLOW, DQ, DR, E) and decisions (ADR, TQ).
"Server" means the ASP.NET Core API; it is always the source of truth. No code is written in this phase; snippets show
shapes only.

---

## 1. Architecture

### 1.1 Components

```mermaid
flowchart LR
    subgraph Browser["Browser (Chrome, Edge, Safari, Firefox — NFR-01)"]
        UI["React SPA<br/>pages SCR-01…09, dialogs DLG-01…07"]
        I18N["i18n<br/>react-i18next + ar.json / en.json"]
        MAP["Map module<br/>Leaflet + markercluster<br/>(lazy-loaded)"]
        API_C["api client<br/>fetch wrapper: cookie, CSRF header,<br/>error → MSG mapping"]
        UI --> I18N
        UI --> MAP
        UI --> API_C
    end

    TILES["Tile provider<br/>OSM (dev/demo) or Esri basemap<br/>(config, ADR-02)"]
    MAP -- "HTTPS tile images (direct from browser)" --> TILES

    API_C -- "HTTPS JSON /api/*<br/>session cookie + X-CSRF-TOKEN" --> MW

    subgraph Server["One ASP.NET Core process (Kestrel locally · IIS in-process in production)"]
        MW["Middleware: errors, security headers,<br/>Origin check, authentication (cookie + ticket store),<br/>authorization (roles), antiforgery"]
        CTRL["Controllers /api/*<br/>DTO validation → MSG codes"]
        SVC["Services (business rules)<br/>users · categories · assets · nearby ·<br/>boundary · images · dashboard"]
        DATA["EF Core DbContext"]
        STATIC["Static files: built SPA (wwwroot)"]
        MW --> CTRL --> SVC --> DATA
    end
    MW --> STATIC

    DB[("SQLite file (WAL)<br/>data/geoassets.db<br/>(Oracle later, ADR-01)")]
    IMG[("Data folder<br/>images, tmp, keys, logs")]
    POLY["SAU ADM0 polygon<br/>(NetTopologySuite, in memory)"]
    DATA --> DB
    SVC --> IMG
    SVC --> POLY
```

- **One process, one database file, one data folder.** No queues, no separate front-end server in production (ADR-01).
  In production the process runs under IIS with the organization's HTTPS binding (ADR-09, TQ-07).
- **The server makes no outbound calls.** Map tiles go from the browser straight to the tile provider (no SSRF surface).
- In development, the Vite dev server serves the SPA and proxies `/api` to Kestrel (`dotnet watch` + `npm run dev`, ADR-09).

### 1.2 Request flow — add asset with nearby warning (FLOW-02, REQ-AST-01, REQ-MAP-06)

```mermaid
sequenceDiagram
    autonumber
    actor A as Admin
    participant W as React (SCR-06)
    participant S as ASP.NET Core API
    participant D as SQLite
    A->>W: picks image
    W->>S: POST /api/uploads/images (multipart, CSRF)
    S-->>W: 201 {uploadId} or 400 MSG-08
    A->>W: fills form, picks location, Save
    W->>W: client checks (required, lengths) — feedback only
    W->>S: POST /api/assets {…, imageUploadId}
    S->>S: auth → role ADMIN → CSRF → schema
    S->>S: field rules (MSG-01/02/07) → boundary (MSG-06)
    S->>D: nearby query (same category, active, bbox)
    S->>S: haversine ≤ 10.0 m?
    S-->>W: 409 {type: nearby, code: MSG-09, nearby:[…]}
    W->>A: DLG-01 (number, name, distance)
    A->>W: "Save anyway"
    W->>S: POST /api/assets {…, confirmNearby: true}
    S->>D: BEGIN; next asset number; INSERT; move image; COMMIT
    S-->>W: 201 {id, assetNumber, …}
    W->>A: SCR-05 + toast MSG-10
```

### 1.3 Folder structure

One repository: one .NET solution for the server and its tests, one `package.json` at the root for the React app and
the JavaScript test tools.

```
GeoAssets.sln, global.json (.NET SDK pin, TQ-12), Directory.Build.props (nullable, warnings as errors, analyzers),
Directory.Packages.props (central package versions), .config/dotnet-tools.json (dotnet-ef)
scripts/                   build.ps1 · build.sh (one-command build / run / package, ADR-09) · START-HERE.txt (template for the reviewer zip)
.github/workflows/         ci.yml (every push) · release.yml (reviewer package, GitHub Release, clean-machine check)
package.json, package-lock.json, .nvmrc, eslint.config.js, vite.config.js, vitest.config.js, playwright.config.js
.gitignore (data/, publish/, wwwroot build output, appsettings.*.local.json), .editorconfig
src/
  GeoAssets.Api/
    GeoAssets.Api.csproj
    Program.cs              host, DI, middleware order (section 5), start-up checks; CLI commands (setup, seed-…, backup)
    appsettings.json        defaults, no secrets (section 8); appsettings.Development.json (local, no secrets)
    web.config              IIS: hosting model in-process, maxAllowedContentLength (ADR-06, ADR-09)
    Configuration/          AppOptions, SessionOptions, MapOptions, AdminOptions (validated at start)
    Security/               DbTicketStore (ITicketStore), CookieEvents (validate user, idle check, 401/403 JSON),
                            EndpointRoleCheck (start-up), SecurityHeadersMiddleware (CSP), OriginCheckMiddleware,
                            PasswordService (PasswordHasher, 210,000 iterations, dummy hash)
    Errors/                 ApiError envelope, ErrorHandlingMiddleware, RuleException, validation → MSG mapping
    Controllers/            Auth · Config · Health · Users · Categories · Assets · Map · Uploads · Dashboard
    Contracts/              request / response records (DTOs), one file per area
    Services/               UserService · CategoryService · AssetService · NearbyService · BoundaryService ·
                            ImageService (SkiaSharp) · DashboardService · SessionCleanupService (hourly)
    Rules/                  Limits.cs (100 / 1000 / 50 / 8 …) · TextRules.cs (trim, NFKC keys, code points, Arabic
                            search key) · RiyadhDate.cs (TimeZoneInfo + TimeProvider) · AssetNumber.cs
    Data/
      GeoAssetsDbContext.cs
      Entities/             User · Session · Category · Asset · Counter
      Configurations/       one IEntityTypeConfiguration per entity (keys, indexes, check constraints, FKs)
      Migrations/           EF Core migrations (SQLite)
    Resources/
      sau-adm0.geojson      geoBoundaries gbOpen SAU ADM0 (ADR-03)
      README.md             source, version date, licence ODbL 1.0
    Commands/               Setup · CreateAdmin · SeedDemo · Seed10k · Backup (run as `dotnet run -- <command>`)
    wwwroot/                built React app (output of `npm run build`, not committed)
  web/
    index.html
    public/fonts/           Noto Sans Arabic, Noto Sans (OFL 1.1)
    src/
      main.jsx, App.jsx     router, providers, error boundary
      api/client.js         fetch wrapper (section 7.2)
      i18n/                 index.js · ar.json · en.json (from the prototype catalog, ADR-07)
      session/              SessionContext (user, role, csrfToken), RequireAuth, RequireAdmin
      lib/                  dates.js (DD/MM/YYYY ↔ ISO), text.js (char count), filters.js (URL ⇄ filters)
      components/           AppFrame, Menu, Toast, Dialog, ConfirmDialog, StatusBadge, PasswordField, DateField, Pager, FilterBar, ErrorBox, Loading
      map/                  basemap.js · markers.js · AssetMap.jsx · LocationPicker.jsx · SmallMap.jsx
      pages/                Login, Dashboard, AssetList, AssetMapPage, AssetDetails, AssetForm, Categories, Users, NotFound, AccessDenied
      styles/               base.css (from prototype; logical properties, 5.4 breakpoints), map.css
tests/
  GeoAssets.UnitTests/      xUnit: Rules, Services (nearby, boundary, usernames, dates, images, passwords, ticket store)
  GeoAssets.ApiTests/       xUnit + WebApplicationFactory: one class per controller + PermissionMatrixTests
  web/                      Vitest: i18n parity, dates, basemap config, XSS rendering
  e2e/                      Playwright smoke specs (ADR-08) + helpers
  postman/                  optional collection (TC-84)
  fixtures/                 images (valid JPG with GPS EXIF, EXIF-rotated JPG, PNG, GIF, PDF renamed .jpg, 6 MB JPG, pixel bomb)
data/                       runtime data folder (git-ignored): geoassets.db (+ -wal, -shm), images/, tmp/, keys/, logs/
```

### 1.4 Front-end routes and screens

| Route | Screen | Roles | Notes |
|---|---|---|---|
| `/login` | SCR-01 | anonymous | Redirects to `/` if already logged in |
| `/` | SCR-02 Dashboard | Admin, Viewer | Home page for both roles (REQ-USR-01 AC1) |
| `/assets?q&categoryId&status&from&to&page` | SCR-03 List | Admin, Viewer | Search and filters live in the URL, so List ↔ Map and "Back to assets" keep them (FLOW-05) |
| `/assets/map?q&categoryId&status&from&to` | SCR-04 Map | Admin, Viewer | Same filter parameters as the list (REQ-MAP-05) |
| `/assets/new` | SCR-06 Add | Admin | Viewer → SCR-09 Access denied |
| `/assets/:id` | SCR-05 Details | Admin, Viewer | 404 from API → SCR-09 Asset not found |
| `/assets/:id/edit` | SCR-06 Edit | Admin | |
| `/categories` | SCR-07 | Admin, Viewer | Actions only for Admin |
| `/users` | SCR-08 | Admin | Viewer → SCR-09 Access denied |
| `*` | SCR-09 **Page not found** | any logged in (anonymous → `/login` first) | Unknown route → new generic message **MSG-40** "Page not found." / «الصفحة غير موجودة.» with "Back to dashboard". **Not** MSG-16 "Asset not found", which is only for an unknown or archived asset ID (`/assets/:id`). MSG-40 is new: to be added to design.md 4.10 and both catalogs in Phase 04 (section 10, P-10). |

Front-end guards only **hide** things. Every protected action is refused by the server (section 5).
Map pages and the location picker load the map module with `React.lazy` (smaller first load, NFR-06).

---

## 2. Data model

Database: **SQLite 3** (WAL mode, foreign keys ON) through **EF Core** (`Microsoft.EntityFrameworkCore.Sqlite`); schema
created by **EF Core migrations**. Entities are C# classes in `Data/Entities`; keys, indexes, check constraints and
foreign keys are set in `Data/Configurations` (Fluent API), so the database enforces them, not only the code.

**Portability (ADR-01):** only features that also exist on Oracle are relied on, except the filtered index noted in
2.4. Table and column names are snake_case (`users`, `username_key`) and ≤ 30 characters; Oracle needs its own migration
set later. Empty optional text is stored as NULL.

**Types:** `int` keys (identity); `string` → TEXT; `bool` → INTEGER 0/1; `double` → REAL; UTC times as
`DateTime` (kind UTC, stored as ISO-8601 text — sortable; `DateTimeOffset` is avoided because the SQLite provider
cannot order or compare it in SQL); the registration **date** as `DateOnly` (`YYYY-MM-DD`, Riyadh calendar date, BR-14,
NFR-04). The tables below give the column name, the C# property and the rule.

### 2.1 `users` — entity `User`

| Column (property) | C# type | Null | Constraint / rule | Source |
|---|---|---|---|---|
| `id` (Id) | int | no | primary key, identity | — |
| `full_name` (FullName) | string | no | 1–100 characters after trim | data model 4.3 |
| `username` (Username) | string | no | as entered, trimmed (TQ-06 default), 1–50 characters *(technical limit, section 10)* | BR-22 |
| `username_key` (UsernameKey) | string | no | **unique**; = NFKC-normalized, trimmed, lower-cased `Username` | BR-22, E-08 |
| `password_hash` (PasswordHash) | string | no | ASP.NET Core Identity V3 format (PBKDF2-HMAC-SHA512, 210,000 iterations, ADR-05); never returned or logged | NFR-07 |
| `role` (Role) | string | no | check in (`ADMIN`, `VIEWER`); C# enum stored as text | BR-12 |
| `is_active` (IsActive) | bool | no | default `true`; users are never deleted | BR-19 |
| `created_at`, `updated_at` | DateTime (UTC) | no | — | — |

Index: unique on `username_key`. Only the minimum personal data is stored (NFR-08): no e-mail, phone or login history.

### 2.2 `sessions` — entity `Session` (server-side ticket store, ADR-05)

| Column (property) | C# type | Null | Constraint / rule |
|---|---|---|---|
| `id` (Id) | string | no | primary key; random 256-bit session key (Base64URL). The cookie carries only this key, protected by Data Protection |
| `user_id` (UserId) | int | no | FK → `users.id`; index; lets the server end all sessions of a deactivated user at once (DQ-06) |
| `ticket` (Ticket) | byte[] (BLOB) | no | serialized authentication ticket (`TicketSerializer`); holds user ID and role claim only — no password, no personal data beyond the user ID |
| `last_seen_utc` (LastSeenUtc) | DateTime (UTC) | no | updated on each authenticated request; idle check (DQ-07) |
| `expires_utc` (ExpiresUtc) | DateTime (UTC) | no | = `last_seen_utc` + idle timeout; index for clean-up |

**How sessions are stored:** `DbTicketStore` — **our own small class** (~40 lines, `Security/DbTicketStore.cs`) that
implements ASP.NET Core's `ITicketStore`: `StoreAsync` (new random key, insert), `RenewAsync` (update ticket),
`RetrieveAsync` (returns nothing for a missing or expired row and deletes it), `RemoveAsync` (delete). Extra methods:
`RemoveByUserAsync(userId)` (deactivation, DQ-06) and `DeleteExpiredAsync()` (start-up and hourly).
*Why own code:* ASP.NET Core has no database ticket store built in; the alternative `AddDistributedSqlServerCache` is for
SQL Server only, and an in-memory store loses sessions on restart / IIS recycle. Covered by unit tests (TC-04).

### 2.3 `categories` — entity `Category`

| Column | C# type | Null | Constraint / rule | Source |
|---|---|---|---|---|
| `id` | int | no | primary key | — |
| `name_ar` | string | no | 1–50 characters after trim | data model 4.2 |
| `name_en` | string | no | 1–50 characters after trim | data model 4.2 |
| `name_ar_key` | string | no | **unique**; NFKC, trimmed, lower-cased (no effect on Arabic letters) | BR-15 |
| `name_en_key` | string | no | **unique**; NFKC, trimmed, lower-cased ("Trees" = "trees", as in the prototype) | BR-15 |
| `created_at`, `updated_at` | DateTime (UTC) | no | — | — |

Uniqueness is **per language**: the same text may appear once as an Arabic name and once as an English name (BR-15).

### 2.4 `assets` — entity `Asset`

| Column | C# type | Null | Constraint / rule | Source |
|---|---|---|---|---|
| `id` | int | no | primary key, auto-increment (never reused) | — |
| `asset_number` | string | no | **unique**; `GA-` + 6-digit sequence (`GA-000001`), from `counters` (2.5); never updated | BR-01, REQ-AST-02 |
| `name` | string | no | 1–100 characters after trim; duplicates allowed | BR-13, BR-20 |
| `name_key` | string | no | **Search key only** (the stored `name` is never changed): NFKC, lower-cased, and — **TQ-11 default** — Arabic letter variants and marks normalized: diacritics U+064B–U+065F and U+0670 removed, tatweel U+0640 removed, أ إ آ ٱ → ا, ة → ه, ى → ي. Recomputed for all rows by a migration if TQ-11 is answered differently | REQ-AST-08, TQ-11 |
| `category_id` | int | no | FK → `categories.id` **ON DELETE RESTRICT** | BR-11, BR-13 |
| `status` | string | no | check in (`GOOD`, `NEEDS_MAINTENANCE`, `OUT_OF_SERVICE`) | BR-02, BR-06 |
| `latitude` | double | no | check between -90 and 90; WGS 84 decimal degrees, rounded to 6 decimals (≈ 0.1 m) | REQ-MAP-01 |
| `longitude` | double | no | check between -180 and 180; same | REQ-MAP-01 |
| `notes` | string | yes | ≤ 1,000 characters; empty → null | BR-13 |
| `image_key` | string | yes | random GUID of the stored image (file name on disk) | BR-03 |
| `image_type` | string | yes | check in (`jpeg`, `png`); set together with `image_key` | BR-03 |
| `registration_date` | DateOnly | no | `YYYY-MM-DD`, Asia/Riyadh date at creation; never updated | BR-14, NFR-04 |
| `is_archived` | bool | no | default `false`; set to `true` by Delete | BR-04 |
| `archived_at` | DateTime (UTC) | yes | — | BR-04 |
| `created_at`, `updated_at` | DateTime (UTC) | no | — | — |

**Location type:** two `double` columns (REAL; no spatial type). Distance and boundary checks are done in the service layer
(ADR-03, ADR-04). Only the current status is stored; there is no history table (BR-06).

**Indexes**

| Index | Columns | Used by |
|---|---|---|
| unique | `asset_number` | BR-01; search by number |
| `ix_assets_list` | `(is_archived, registration_date DESC, id DESC)` | list "newest first", 20 per page (DQ-02), date filter (REQ-AST-09) |
| `ix_assets_nearby` | `(category_id, latitude, longitude)` **where `is_archived = 0`** (filtered index, EF Core `HasFilter`; on Oracle later a normal index on `(category_id, is_archived, latitude, longitude)`) | nearby bounding-box query (ADR-04) |
| `ix_assets_status` | `(is_archived, status)` | status filter, dashboard by status |
| (FK) `category_id` | covered by `ix_assets_nearby` leading column; a plain index `ix_assets_category (category_id)` also covers archived rows | BR-11 "in use" check, category filter, dashboard by category |

### 2.5 `counters` — entity `Counter` — asset number generation (BR-01)

| Column | C# type | Constraint |
|---|---|---|
| `name` | string | primary key (`asset_number`) |
| `value` | int | not null |

Inside the create transaction: `UPDATE counters SET value = value + 1 WHERE name = 'asset_number'` (EF Core
`ExecuteUpdateAsync`), then read `value` in the same transaction → `GA-` + value padded to 6 digits (7+ digits after
999,999). The update holds the write lock (SQLite) or the row lock (Oracle) until commit, so two creates never get the
same number; numbers
are never reused (archived assets keep theirs), and the number is never accepted from the client.
Format `GA-000001` follows the prototype; BR-01 requires no format (section 10).

### 2.6 Files on disk (ADR-06)

| Path | Content |
|---|---|
| `data/images/<guid>.<jpg|png>` | re-encoded image (metadata removed) |
| `data/images/<guid>_thumb.<jpg|png>` | thumbnail, longest side 320 px |
| `data/tmp/<guid>.*` | uploaded, validated image not yet attached to an asset; deleted after 1 hour |

---

## 3. API specification

### 3.1 Conventions
- Base path `/api`. JSON in and out (UTF-8), except image upload (multipart) and image download (binary).
- **Authentication:** session cookie `ga_sid` (ADR-05). **CSRF:** every POST / PUT / PATCH / DELETE except
  `POST /api/auth/login` sends header `X-CSRF-TOKEN` (token returned by login and `GET /api/auth/me`).
  *(Refines ADR-05, which named a separate `GET /api/auth/csrf`; one call less, same protection.)*
- **Check order on every protected route** (ASP.NET Core pipeline: Origin middleware, authentication and authorization
  middleware, then the antiforgery filter, then model binding and validation):
  1 session/user → **401** · 2 role → **403 MSG-17** · 3 CSRF token and Origin → **403 CSRF** · 4 request body / DTO → **400** ·
  5 business rules → 400 / 404 / 409 · 6 save.
  An unauthorized caller therefore never learns validation details.
- **Request DTOs** refuse unknown fields (System.Text.Json `UnmappedMemberHandling.Disallow`; no mass assignment). Text is trimmed
  before length checks; lengths count **characters (Unicode code points)**, the same way as the form counters.
- **Message IDs, not text** (ADR-07). The front end shows the text in the user's language.

**Error envelope**

```json
{ "error": { "type": "validation", "fields": [
    { "field": "name", "code": "MSG-02", "params": { "n": 100 } },
    { "field": "location", "code": "MSG-07" } ] } }

{ "error": { "type": "rule", "code": "MSG-24" } }

{ "error": { "type": "nearby", "code": "MSG-09",
    "nearby": [ { "id": 12, "assetNumber": "GA-000012", "name": "Palm 3", "distanceM": 6.2 } ] } }
```

| HTTP | `type` | When | Message shown |
|---|---|---|---|
| 400 | `validation` | Field rule failed | Per field (MSG-01, -02, -06, -07, -08, -15, -18, -21, -22, -39) |
| 401 | `auth` | Not logged in, session timed out, user deactivated (DQ-06, DQ-07) | SCR-01 + MSG-05 |
| 401 | `login` | Wrong credentials / inactive account (login route only) | MSG-03 / MSG-04 |
| 403 | `forbidden` | Role not allowed (BR-12) | SCR-09 MSG-17 |
| 403 | `csrf` | Missing / wrong CSRF token or foreign Origin | MSG-28 (front end re-reads the token once and retries) |
| 404 | `not_found` | Unknown or archived asset (REQ-AST-04 AC3) | SCR-09 MSG-16 |
| 404 | `not_found` | Unknown user / category / upload | MSG-28 + list reload |
| 409 | `rule` | BR-11 (MSG-19), BR-17 (MSG-23), BR-18 (MSG-24) | Message box (5.6) |
| 409 | `nearby` | BR-07/08/21 without `confirmNearby` | DLG-01 (MSG-09) |
| 413 | `validation` | Upload larger than 5 MB = **5,242,880 bytes** (stopped while streaming; P-12) | MSG-08 |
| 500 | `server` | Unexpected error (logged with request ID) | MSG-28 |

### 3.2 Auth and configuration

| Method & path | Roles | Request | Success | Errors |
|---|---|---|---|---|
| `POST /api/auth/login` | anonymous | `{ username: string 1–50, password: string 1–128 }` | **200** `{ user: {id, fullName, username, role}, csrfToken }`; new session ID (regenerated), cookie set | 400 MSG-01 (empty field) · 401 `login` MSG-03 (unknown username **or** wrong password — same answer and similar timing) · 401 `login` MSG-04 (correct password, inactive, BR-19) |
| `POST /api/auth/logout` | logged in | — | **204**; session row deleted, cookie cleared | 401 |
| `GET /api/auth/me` | logged in | — | **200** `{ user, csrfToken }` (used on app start and after reload) | 401 |
| `GET /api/config` | logged in | — | **200** `{ map: { provider, tileUrl, attribution, esriStyle, esriApiKey }, pageSize: 20, sessionIdleMinutes: 30 }` | 401 |
| `GET /api/health` | anonymous | — | **200** `{ status: "ok" }` (no version or data) | — |

Login rules: `username_key` lookup (BR-22: any letter case, spaces trimmed per TQ-06); password compared exactly
(case-sensitive, **never trimmed**). Unknown usernames still run one password verification against a dummy hash, so response time does
not reveal which usernames exist.

### 3.3 Users — Admin only (REQ-USR-03 … 05)

| Method & path | Request | Success | Errors |
|---|---|---|---|
| `GET /api/users` | — | **200** `[{ id, fullName, username, role, isActive }]` (all users, ≤ 50, no paging) | 401 · 403 |
| `POST /api/users` | `{ fullName 1–100, username 1–50, password 8–128, role: ADMIN\|VIEWER }` | **201** user (Active) | 400: MSG-01 (missing) · MSG-02 `{n:100}` / `{n:50}` · MSG-21 (username exists, any letter case — BR-22) · MSG-22 (password < 8) |
| `PATCH /api/users/:id` | any of `{ fullName, username, role, newPassword }` | **200** user | 400 as above (MSG-21 only for **another** user's key — changing only the letter case of the same user's username is allowed, REQ-USR-04 AC7) · 409 MSG-23 (own `role` different from current, BR-17) · 409 MSG-24 (role change would leave no active Admin, BR-18) · 404 |
| `POST /api/users/:id/deactivate` | — | **200** user (`isActive: false`); all sessions of that user deleted (DQ-06) | 409 MSG-23 (own account, BR-17) · 409 MSG-24 (last active Admin, BR-18) · 404 |
| `POST /api/users/:id/reactivate` | — | **200** user (`isActive: true`) | 404 |

There is **no** `DELETE /api/users/:id` (BR-19); the route does not exist (404). No sign-up route exists (BR-10).
BR-17 / BR-18 checks and the update run in **one transaction**; SQLite serializes writes, so two Admins deactivating
each other cannot both succeed (REQ-USR-05 AC4). A role change applies at the user's next request (TQ-03 default).

### 3.4 Categories (REQ-CAT-01 … 04)

| Method & path | Roles | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/categories` | Admin, Viewer | — | **200** `[{ id, nameAr, nameEn }]` (front end sorts by the current language with `Intl.Collator`) | 401 |
| `POST /api/categories` | Admin | `{ nameAr 1–50, nameEn 1–50 }` | **201** category | 400: MSG-01 · MSG-02 `{n:50}` · MSG-18 on `nameAr` and/or `nameEn` (used by another category in the same language, BR-15) |
| `PUT /api/categories/:id` | Admin | `{ nameAr, nameEn }` | **200** category (new names shown everywhere, REQ-CAT-03 AC1) | 400 as above (own current names allowed) · 404 |
| `DELETE /api/categories/:id` | Admin | — | **204** | 409 MSG-19 (any asset, **including archived**, uses it — BR-11; the FK RESTRICT is a second guard) · 404 |

### 3.5 Assets (REQ-AST-01 … 09, REQ-MAP-01, REQ-MAP-06)

**Shared filter parameters** (list and map, REQ-AST-08/09, REQ-MAP-05):

| Param | Rule | Match |
|---|---|---|
| `q` | optional, ≤ 100 chars, trimmed | `name_key LIKE %key(q)%` — `q` gets the **same normalization as `name_key`** (so "اشجار" finds "أشجار", TQ-11), partial, case-insensitive, `%`/`_` escaped, bound parameter **or** `asset_number` contains `q` (case-insensitive) — exact number always matches (REQ-AST-08 AC1–AC3) |
| `categoryId` | optional integer | equal |
| `status` | optional `GOOD` \| `NEEDS_MAINTENANCE` \| `OUT_OF_SERVICE` | equal |
| `from`, `to` | optional `YYYY-MM-DD` (front end converts from DD/MM/YYYY) | `registration_date BETWEEN from AND to`, inclusive, Riyadh dates (REQ-AST-09 AC2) |
| always | — | `is_archived = false` (BR-04) |

Errors for filters: 400 MSG-39 (not a real date) · 400 MSG-15 (`from` > `to`, REQ-AST-09 AC4).

| Method & path | Roles | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/assets` | Admin, Viewer | filters + `page` (integer ≥ 1, default 1) | **200** `{ items: [{ id, assetNumber, name, category: {id, nameAr, nameEn}, status, registrationDate }], page, pageSize: 20, total, totalPages }`; order `registration_date DESC, id DESC` (DQ-02) | 400 MSG-15 / MSG-39 · 401 |
| `GET /api/map/assets` | Admin, Viewer | filters | **200** `{ total, items: [{ id, n: assetNumber, name, c: categoryId, s: status, lat, lng, img: bool }] }` — all matching active assets, compact, gzip (NFR-06) | 400 · 401 |
| `GET /api/assets/:id` | Admin, Viewer | — | **200** `{ id, assetNumber, name, category, status, latitude, longitude, notes, hasImage, registrationDate, updatedAt }` | 404 MSG-16 (unknown **or archived**, REQ-AST-04 AC3) · 401 |
| `POST /api/assets` | Admin | `{ name, categoryId, status, latitude, longitude, notes?, imageUploadId?, confirmNearby?: bool }` | **201** asset (number + Riyadh registration date assigned by the server) | see save sequence · 403 for Viewer (REQ-AST-01 AC5) |
| `PUT /api/assets/:id` | Admin | same as POST, plus `removeImage?: bool`; `imageUploadId` replaces the image | **200** asset | save sequence · 404 MSG-16 (archived/unknown) · `assetNumber` and `registrationDate` are not accepted (unknown fields refused, BR-01, BR-14) |
| `DELETE /api/assets/:id` | Admin | — | **204**; `is_archived = true`, `archived_at` set; image kept (BR-04) | 404 MSG-16 · 403 for Viewer (REQ-AST-06 AC4) |
| `GET /api/assets/:id/image` | Admin, Viewer | — | **200** image bytes, correct `Content-Type`, `Cache-Control: private, max-age=3600`, `nosniff` | 404 (no image / archived) · 401 |
| `GET /api/assets/:id/thumbnail` | Admin, Viewer | — | **200** thumbnail bytes (popup, REQ-MAP-04) | 404 · 401 |
| `POST /api/uploads/images` | Admin | multipart, one field `file` | **201** `{ uploadId }` (validated, re-encoded, thumbnail made, kept in `data/tmp` for 1 h) | 400 / 413 MSG-08 (not JPEG/PNG by content, > 5 MB, > 40 MP, unreadable — BR-03, ADR-06) |

**Save sequence for POST / PUT (SCR-06, design.md 4 "Save sequence")** — the server stops at the first failing step:
1. **Fields** — all field errors at once: `name` MSG-01 / MSG-02 `{n:100}`; `categoryId` MSG-01 (missing or unknown);
   `status` MSG-01; `location` MSG-07 (latitude or longitude missing); `notes` MSG-02 `{n:1000}`;
   `imageUploadId` MSG-08 if unknown or expired. (BR-02, BR-13)
2. **Boundary** — point (rounded to 6 decimals) inside SAU ADM0 polygon, else 400 `location` **MSG-06** (BR-16, ADR-03 —
   **server only**; the form shows the message from the API and keeps all data).
3. **Nearby** — on POST always; on PUT only if latitude, longitude or category changed (BR-21). Same category, active,
   other assets only, haversine ≤ 10.0 m (BR-07, BR-08). Found and `confirmNearby` not true → **409 nearby** with the list
   sorted by distance (distance rounded to 0.1 m). (ADR-04, DLG-01)
4. **Save** in one transaction: (POST) next asset number, Riyadh `registration_date`; insert/update; move image files from
   `tmp` to `images`; on replace or `removeImage`, delete the old files after commit (BR-03). Only the new status is
   kept (BR-06). Asset names may repeat (BR-20) — no uniqueness check.

Concurrent edits of the same asset: last save wins (no business rule requires more; section 9, R-07).

### 3.6 Dashboard (REQ-DSH-01 … 03)

| Method & path | Roles | Success | Errors |
|---|---|---|---|
| `GET /api/dashboard` | Admin, Viewer | **200** `{ total, byStatus: { GOOD, NEEDS_MAINTENANCE, OUT_OF_SERVICE }, byCategory: [{ id, nameAr, nameEn, count }] }` — active assets only (BR-04); every status and every category present, with 0 if none (REQ-DSH-01 AC2, REQ-DSH-02 AC2); counts add up to `total` | 401 |

Three SQL aggregates (`COUNT`, `GROUP BY status`, categories `LEFT JOIN` assets `GROUP BY` category) on indexed columns.

### 3.7 Coverage — every REQ to its endpoints

| REQ | Endpoint(s) | REQ | Endpoint(s) |
|---|---|---|---|
| REQ-USR-01 | `POST /auth/login`, `GET /auth/me`, 401 on all protected routes (AC5) | REQ-AST-07 | `POST /uploads/images`, `POST/PUT /assets` (`imageUploadId`, `removeImage`), `GET /assets/:id/image` |
| REQ-USR-02 | `POST /auth/logout`; `Cache-Control: no-store` on all `/api` JSON (AC2, Back button) | REQ-AST-08 | `GET /assets?q`, `GET /map/assets?q` |
| REQ-USR-03 | `GET /users`, `POST /users` | REQ-AST-09 | `GET /assets` and `GET /map/assets` with `categoryId, status, from, to` |
| REQ-USR-04 | `PATCH /users/:id` | REQ-CAT-01 | `GET /categories` |
| REQ-USR-05 | `POST /users/:id/deactivate`, `/reactivate` | REQ-CAT-02 | `POST /categories` |
| REQ-AST-01 | `POST /assets` (+ `POST /uploads/images`) | REQ-CAT-03 | `PUT /categories/:id` |
| REQ-AST-02 | `POST /assets` (server-generated number), `PUT` refuses `assetNumber` | REQ-CAT-04 | `DELETE /categories/:id` |
| REQ-AST-03 | `GET /assets?page` | REQ-MAP-01 | `POST/PUT /assets` (lat/lng, MSG-06, MSG-07); picker in front end |
| REQ-AST-04 | `GET /assets/:id`, `/image`, `/thumbnail` | REQ-MAP-02 | `GET /map/assets` |
| REQ-AST-05 | `PUT /assets/:id` | REQ-MAP-03 | `GET /map/assets` (`s` status) — markers by colour **and** shape in front end |
| REQ-AST-06 | `DELETE /assets/:id` | REQ-MAP-04 | `GET /map/assets`, `GET /assets/:id/thumbnail` |
| REQ-DSH-01 … 03 | `GET /dashboard` | REQ-MAP-05 | `GET /map/assets` with the same filters as the list |
| | | REQ-MAP-06 | `POST/PUT /assets` → 409 `nearby`, `confirmNearby` |

All 27 REQs are covered.

---

## 4. Business rules implementation

Server = source of truth. UI checks exist only for quick feedback and are never relied on.

| BR | Rule (short) | Server | Database | UI | Main tests |
|---|---|---|---|---|---|
| BR-01 | Asset number system-generated, unique, not editable | `counters` in create transaction; DTO refuses `assetNumber` | unique `asset_number` | Not shown on Add; read-only on Edit (DR-10) | unit + API |
| BR-02 | Status one of three | DTO enum check | check constraint | select with 3 values | API |
| BR-03 | ≤ 1 image, JPG/PNG, ≤ 5 MB | multipart limit, SkiaSharp format/pixels, replace/remove logic | `image_key`, `image_type` check | pre-check type/size; file choice `accept="image/jpeg,image/png"`; camera capture = Could (REQ-AST-07 AC5, T-29) | unit + API |
| BR-04 | Delete = archive; archived hidden everywhere | every query filters `is_archived = false`; `GET /assets/:id` 404 for archived; nearby ignores archived | `is_archived` + partial index | no archive screen | API |
| BR-05 | No view/restore of archived assets | no route exists | — | no screen | API (route absent) |
| BR-06 | Only current status | update in place, no history | no history table | — | API |
| BR-07 | Nearby = ≤ 10 m | haversine ≤ 10.0 m | — | DLG-01 shows list | unit (9.9 / 10.0 / 10.1 m) |
| BR-08 | Same category only | query by `category_id` | `ix_assets_nearby` | — | unit + API |
| BR-09 | Warning only; Admin can save | 409 unless `confirmNearby: true` | — | DLG-01 "Save anyway" re-sends | API + E2E |
| BR-10 | Only Admin creates users; no sign-up | no sign-up route; `POST /users` Admin only | — | no "Sign up" on SCR-01 | API + E2E |
| BR-11 | Category in use (incl. archived) cannot be deleted | count of all assets with that category → 409 MSG-19 | FK `ON DELETE RESTRICT` | DLG-04 shows MSG-19 | API |
| BR-12 | Viewer cannot change data | `[Authorize(Roles)]` per action, fallback policy, start-up check that every endpoint declares roles | — | actions hidden; SCR-09 | API permission matrix + E2E |
| BR-13 | Required fields and lengths | DTO validators + service checks | `NOT NULL`, FK | field errors | API |
| BR-14 | Registration date by system, not editable | set at create (Riyadh), DTO refuses it | `NOT NULL` | read-only on Edit | unit + API |
| BR-15 | Category names unique per language; both required | key comparison per language | unique `name_ar_key`, unique `name_en_key` | MSG-18 under the field | API |
| BR-16 | Location inside Saudi Arabia | NetTopologySuite prepared `Covers`, server only (ADR-03) | — | shows MSG-06 from API | unit (test points) + API (Amman) |
| BR-17 | Admin cannot change own role / deactivate self | service check → 409 MSG-23 | — | own role read-only, no Deactivate on own row | API |
| BR-18 | At least one active Admin | count of other active Admins in the same transaction → 409 MSG-24 | writes serialized (SQLite) | MSG-24 box | unit + API (sequential "both deactivate") |
| BR-19 | Users deactivated, never deleted; inactive cannot log in | login refuses MSG-04; every request re-checks `is_active` | no delete route | no Delete action | API |
| BR-20 | Asset names may repeat | no uniqueness check | no unique index on `name` | no error | API |
| BR-21 | Nearby on add and on location/category change; active only; excludes self | change detection + `id <> :id` | partial index | DLG-01 | unit + API |
| BR-22 | Usernames case-insensitive, passwords case-sensitive | `username_key` for create/edit/login; password exact | unique `username_key` | — | unit + API + E2E |

---

## 5. Security

### 5.1 Authentication and sessions (ADR-05)
- **Cookie authentication** (built into ASP.NET Core) with the **server-side ticket store** `DbTicketStore` of 2.2. The
  cookie holds only the session key, protected by Data Protection (keys in `DataDir/keys`, DPAPI on Windows). No
  session row exists before login.
- Login → old session removed → `SignInAsync` → **new** session key (no fixation) → antiforgery token created for the
  new user and returned.
- Cookie `ga_sid`: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` when `Https:Enabled = true`; not persistent.
- **Every request** (`OnValidatePrincipal`) loads the user by ID (`Id, Role, IsActive, FullName, Username`). Not found
  or inactive → principal rejected, session row deleted → 401 (DQ-06). The role used for checks is always the one in the
  database (TQ-03).
- **Idle timeout 30 minutes (DQ-07):** `LastSeenUtc` is updated on each authenticated request; if `now − LastSeenUtc`
  > timeout → session deleted → 401. (A sliding cookie alone would expire after 15–30 minutes, ADR-05.) The clock is
  `TimeProvider`, replaced by `FakeTimeProvider` in tests. Expired rows are deleted at start and hourly.
- 401 / 403 are JSON envelopes (cookie events `OnRedirectToLogin` / `OnRedirectToAccessDenied`), never redirects.
- Logout deletes the session row and the cookie. All `/api` JSON responses carry `Cache-Control: no-store`, so
  the Back button after logout shows no data (REQ-USR-02 AC2); the SPA re-checks `GET /api/auth/me` on load.
- Brute-force protection: **not implemented** until TQ-05 is answered (proposal: per username + IP). Slow password
  hashing and logging of failed logins (section 7) are in place from the start.

### 5.2 Passwords
- Min 8 characters (MSG-22, data model 4.3); max 128 *(technical limit against very long inputs; section 10)*.
- Case-sensitive (BR-22), never trimmed, never logged, never returned.
- **ASP.NET Core Identity `PasswordHasher<User>`** (package `Microsoft.Extensions.Identity.Core`; no Identity tables or
  UI) with **`IterationCount = 210_000`**: PBKDF2-HMAC-SHA512, 128-bit random salt, 256-bit subkey — the current OWASP
  setting for PBKDF2-HMAC-SHA512. The library default (100,000) is lower, so it is set explicitly.
  - Format and iteration count are stored in each hash; `VerifyHashedPassword` returns `SuccessRehashNeeded` when the
    settings are raised later, and the hash is re-saved at the next login.
  - Constant-time comparison (built in). Unknown usernames are verified against a fixed dummy hash.
  - Memory per hash is negligible (the scrypt memory concern of v0.2 does not apply); expected time ~100–200 ms
    (measured in Phase 05). Hashing runs only on login, user create and password reset (50 users).
  - Unit test (TC-03): hash + verify with the production settings; stored iteration count = 210,000; wrong-case
    password refused; a hash with fewer iterations still verifies and reports "rehash needed".
- No other complexity rules (would be new business rules). Admin reset (REQ-USR-04 AC3) sets a new hash; old password stops working at once.

### 5.3 Authorization matrix (enforced by the server)

A **deactivated** user is treated as anonymous (401) on every route. `Viewer` = 403 MSG-17 on Admin routes.

| Endpoint | Anonymous | Viewer | Admin |
|---|---|---|---|
| `POST /api/auth/login` | ✅ | ✅ | ✅ |
| `GET /api/health` | ✅ | ✅ | ✅ |
| `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/config` | 401 | ✅ | ✅ |
| `GET /api/dashboard` | 401 | ✅ | ✅ |
| `GET /api/categories` | 401 | ✅ | ✅ |
| `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id` | 401 | **403** | ✅ |
| `GET /api/assets`, `GET /api/map/assets`, `GET /api/assets/:id`, `/image`, `/thumbnail` | 401 | ✅ | ✅ |
| `POST /api/assets`, `PUT /api/assets/:id`, `DELETE /api/assets/:id`, `POST /api/uploads/images` | 401 | **403** | ✅ |
| `GET /api/users`, `POST /api/users`, `PATCH /api/users/:id`, `POST /api/users/:id/deactivate`, `/reactivate` | 401 | **403** | ✅ (BR-17 / BR-18 → 409) |
| `DELETE /api/users/:id`, any sign-up or archive route | 404 (does not exist) | 404 | 404 |

Implementation: each controller action declares `[Authorize(Roles = "ADMIN")]`, `[Authorize(Roles = "ADMIN,VIEWER")]`
or `[AllowAnonymous]`; the fallback policy requires an authenticated user; the app **refuses to start** if an endpoint
declares none (start-up check over `EndpointDataSource`). The API test `PermissionMatrixTests` is driven by this table
and fails if a registered endpoint is missing from it (ADR-08, DR-17).

### 5.4 CSRF and Origin
- Built-in **antiforgery** with `HeaderName = "X-CSRF-TOKEN"`; global `AutoValidateAntiforgeryToken` filter (all unsafe
  methods); login marked `[IgnoreAntiforgeryToken]`. The token is bound to the signed-in user.
- Extra check on all unsafe methods **including login** (`OriginCheckMiddleware`): if an `Origin` header is present it
  must equal the app's own origin; JSON routes require `Content-Type: application/json` (a cross-site HTML form cannot
  send it without CORS pre-flight, which the server does not allow). No CORS policy is registered.

### 5.5 Upload checks (ADR-06, BR-03, NFR-07)
Request limits (`[RequestSizeLimit]`, `MultipartBodyLengthLimit` = 5,242,880 bytes, 1 file; IIS
`maxAllowedContentLength` just above) → SkiaSharp `SKCodec`: format by content (`Jpeg` / `Png` only) → 40 MP limit read
**before** decoding → decode, apply EXIF orientation, re-encode (metadata incl. GPS removed; JPEG quality 85) →
thumbnail 320 px → random GUID names. Upload IDs are validated as GUIDs (no path traversal). Images are served only
through authenticated routes with `nosniff` and the stored content type.

### 5.6 HTTPS and headers
- Production on IIS with the organization's HTTPS binding (TQ-07): `Https:Enabled = true` → `Secure` cookie and HSTS
  (`UseHsts`, `max-age=31536000`). If another reverse proxy is in front, `ForwardedHeaders` with known proxies only.
  Local demo on `http://localhost` only.
- `SecurityHeadersMiddleware` (own code) with the CSP of ADR-05: `default-src 'self'`; `script-src 'self'`;
  `style-src 'self' 'unsafe-inline'` (Leaflet / markercluster inline styles); `img-src 'self' data: blob:` + configured
  tile host(s); `connect-src 'self'` (+ Esri host only when `Map:Provider = esri`); `font-src 'self'`;
  `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`. Plus `nosniff`,
  `X-Frame-Options: DENY`, `Referrer-Policy: same-origin`, `Permissions-Policy: geolocation=(self), camera=(), microphone=()`
  ("My location", REQ-MAP-01 AC3). The `Server: Kestrel` header is removed (`AddServerHeader = false`).

### 5.7 OWASP Top 10 basics — how each is addressed

| Risk area | Measures |
|---|---|
| Broken access control | Server role check per route + start-up check + permission-matrix test; BR-17/18 in service; archived assets 404; no IDOR concern beyond design (all logged-in users may read all assets by design) |
| Cryptographic failures | PBKDF2-HMAC-SHA512 (210,000 iterations); HTTPS + HSTS in production; `HttpOnly` cookie protected by Data Protection; no secrets in Git |
| Injection | EF Core LINQ / parameterized SQL only; `LIKE` wildcards escaped (`EF.Functions.Like` with escape character); DTO validation; no shell or dynamic code |
| Cross-site scripting | React escaping; no `dangerouslySetInnerHTML`; Leaflet popups built with `textContent`; strict `script-src 'self'` |
| Insecure design | Rules on the server, warning flow with explicit confirm (BR-09), threat points reviewed in this section |
| Security misconfiguration | Options validated at start (`ValidateOnStart`; no secrets in committed files; developer exception page only in Development); security-headers middleware; CSP checked by E2E smoke; no directory listing; errors without stack traces |
| Vulnerable / outdated components, supply chain | **Supported** .NET LTS (TQ-12) and Node LTS pinned (`global.json`, `.nvmrc`); central package versions + `packages.lock.json`; `package-lock.json` + `npm ci`; `dotnet list package --vulnerable --include-transitive` and `npm audit --omit=dev --audit-level=high` in CI; licences re-checked at pinning |
| Identification and authentication failures | Session regeneration at login; idle timeout; deactivation ends sessions; generic MSG-03; dummy hash for unknown users; lockout per TQ-05 |
| Software and data integrity | No CDN scripts (bundled); lockfile; images re-encoded |
| Logging and monitoring | Security events logged (section 7); secrets redacted |
| SSRF | Server makes no outbound requests |

---

## 6. Non-functional approach

### 6.1 Performance and capacity (NFR-05, NFR-06)

| Target (NFR-06, 10,000 assets) | How it is met | Server budget (dev machine) |
|---|---|---|
| List first page ≤ 3 s | 20 rows per page (DQ-02); `ix_assets_list`; `COUNT` for total | ≤ 200 ms |
| Map ≤ 3 s | One compact request for all matching markers (~10 k × ~80 bytes, **gzip / Brotli** via the built-in response compression middleware (only on map and list JSON, which carry no secrets — BREACH)); Leaflet.markercluster with `chunkedLoading`; map module lazy-loaded | ≤ 500 ms |
| Dashboard ≤ 3 s | Three aggregate queries on indexed columns | ≤ 200 ms |
| Search / filter ≤ 2 s | `name_key LIKE` over ≤ 10 k rows + indexed filters; debounced input (300 ms) | ≤ 300 ms |
| Initial volume (NFR-05): 50 user accounts, 10,000 assets | `seed-10k`; NFR-06 targets are measured with this data. One ASP.NET Core process, `DbContext` per request, SQLite WAL. No concurrent-users target exists (CR-01) | — |

**Measurement (Phase 05):** `dotnet run --project src/GeoAssets.Api -- seed-10k` creates 10,000 active assets spread over Saudi cities (all categories and
statuses, plus some archived ones and 50 users). Timings are taken in the browser (Playwright `performance` entries:
navigation to data shown) and per API call, under documented conditions (data volume, device, browser, network
throttling, server setup), as NFR-06 requires.

### 6.2 Responsive layout and RTL (NFR-02, NFR-03, NFR-04)
- Plain CSS taken from the prototype: logical properties (start/end), 8 px scale, breakpoints < 600 / 600–1023 / ≥ 1024 px
  (design 5.4), `overflow-wrap: anywhere` for user text (5.6a), touch targets ≥ 44 px. No UI framework.
- `<html lang dir>` switched by the language setting (ADR-07). User text inside `<bdi>` (design 5.7).
- **Leaflet in RTL:** the map container is always `dir="ltr"` (Leaflet controls and coordinates are not mirrored, design
  5.7 "do not mirror the map"); popup content gets `dir` of the current language.
- Dates: DD/MM/YYYY text fields (`DateField`), LTR in both languages, strict parse, MSG-39 (DR-12, E-07).
- Fonts: Noto Sans Arabic + Noto Sans, self-hosted, `font-display: swap`.

### 6.3 Map details (ADR-02)
- Markers: `L.divIcon` with an inline SVG per status — circle / triangle / square in the design colours (REQ-MAP-03,
  design 5.2); the same shapes in legend and badges. Initial view: bounds of Saudi Arabia (NFR-04).
- Popup (REQ-MAP-04): number, name, category, status badge, thumbnail (loaded on open) or MSG-31 placeholder,
  "View details" link; **no Edit/Delete for any role**.
- **Keyboard location picking (DR-18, E-03):** the picker map is focusable; arrow keys pan, `+`/`−` zoom (Leaflet
  keyboard handler); a fixed centre crosshair shows the target; button **"Set location here"** places the marker at the
  map centre; the marker can also be dragged or placed by tap/click. Read-only coordinates are shown under the map;
  no typed coordinates (DQ-04). New label keys (button, crosshair `aria-label`) are added to both catalogs and to
  design.md 4.10 during Phase 04 (ADR-07 consequence).
- Map load failure (no tile loaded within 10 s, or repeated `tileerror`): MSG-29 with "Try again", link to the List
  view; on SCR-06 the asset cannot be saved without a location (DR-07, DR-15).
- "My location" (Could): `navigator.geolocation`, MSG-32 if refused — built only if time allows.

### 6.4 Supported browsers and accessibility
- Latest stable Chrome, Edge, Safari, Firefox (NFR-01). Vite build target: browsers' current baseline.
- Dialogs: focus moves into the dialog, `Esc` closes, focus returns; safe button has default focus (design 5.8).
  Toasts `role="status"`. Password show/hide with `aria-pressed` (DR-19).

---

## 7. Error handling and logging

### 7.1 Server
- One error handler (`ErrorHandlingMiddleware` + `InvalidModelStateResponseFactory`): known errors → envelope of 3.1;
  body / DTO errors mapped to field codes (missing → MSG-01, too long → MSG-02 with `n`, unknown enum → MSG-01);
  unknown errors → 500 MSG-28 with a request ID (`HttpContext.TraceIdentifier`); **no stack traces or SQL text** in
  responses (developer exception page only in Development).
- Unknown `/api/*` path → 404 JSON. Non-`/api` paths → SPA `index.html` (`MapFallbackToFile`, client-side routing).
- **Logging:** `ILogger` with **Serilog** (`Serilog.AspNetCore`, Apache-2.0): console in development; **rolling daily
  JSON files** in `DataDir/logs` (`Serilog.Sinks.File`, Apache-2.0, 30 files kept) under IIS, where console output is
  not collected. Request logging: time, level, request ID, method, path, status, duration, user ID (if any) — never
  bodies, cookies or headers with secrets.
- **Security events (level `Information`/`Warning`):** login success/failure (username key, IP, reason — never the
  password), logout, session timeout, request by deactivated user, 401/403 responses, CSRF/Origin refusals, user created /
  role changed / deactivated / reactivated (actor ID, target ID), uploads refused.
- **Never logged:** `password`, `newPassword`, cookies, `X-CSRF-TOKEN`, `Map:EsriApiKey`, session tickets.
  EF Core sensitive-data logging stays off.
- Logs are operational, not an audit trail (status history and audit are out of scope, Q-04). Retention: organization's
  decision (TQ-07).

### 7.2 Front end (design 4.0)
- `api/client.js`: adds the `X-CSRF-TOKEN` header; parses the envelope; **401** (not on login) → go to SCR-01 with MSG-05;
  **403 forbidden** → SCR-09 MSG-17; **403 csrf** → re-read token once via `/auth/me` and retry, else MSG-28;
  **404 asset** → SCR-09 MSG-16; unknown front-end route → SCR-09 **MSG-40** (1.4); **409** → returned to the screen (DLG-01 or message box); network error / 5xx → MSG-28
  with "Try again"; form data is never cleared (5.6).
- Field errors under the field, first wrong field focused; non-field errors in a message box at the top (5.6).
- React error boundary → MSG-28 page with "Try again". Map errors → MSG-29 (6.3).
- Submit buttons are busy and disabled while a request runs (no double save).

---

## 8. Configuration and environments

### 8.1 Settings (.NET configuration: `appsettings.json` → `appsettings.{Environment}.json` → environment variables → user-secrets in Development)

`appsettings.json` is committed with defaults and **no secrets**. Environment variables use the prefix-free .NET form
with `__` (e.g. `Map__EsriApiKey`). On developer machines secrets go into **.NET user-secrets**; on the server into
app-pool environment variables (ADR-09). Options are bound to typed classes and validated at start (`ValidateOnStart`).

| Setting | Default | Notes |
|---|---|---|
| `ASPNETCORE_ENVIRONMENT` | `Production` (`Development` via launch profile) | Development enables the developer exception page and `appsettings.Development.json` |
| `Urls` (Kestrel) | `http://localhost:5000` | Local only; under IIS the binding comes from IIS |
| `Demo:Enabled` | `false` (`true` in the reviewer package) | First run on an empty database loads the demo data set; start fails if the app listens on a non-loopback address or runs in IIS (8.3, ADR-09) |
| `DataDir` | `./data` | SQLite file, `images/`, `tmp/`, `keys/`, `logs/`; on IIS outside the site folder (ADR-09) |
| `ConnectionStrings:GeoAssets` | `Data Source={DataDir}/geoassets.db` | Oracle connection string later (ADR-01) |
| `Database:Provider` | `Sqlite` | `Oracle` only after Oracle migrations exist (ADR-01) |
| `Session:IdleTimeoutMinutes` | `30` | DQ-07 / ADR-05 |
| `Https:Enabled` | `false` | `true` → `Secure` cookie + HSTS |
| `ForwardedHeaders:KnownProxies` | — | only if a reverse proxy sits in front of IIS (real client IP for logs / TQ-05) |
| `Map:Provider` | `osm` | `osm` \| `esri` (ADR-02, TQ-08) |
| `Map:TileUrl` | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` | for `osm` (or any XYZ provider) |
| `Map:Attribution` | `© OpenStreetMap contributors` | always visible |
| `Map:EsriStyle` / `Map:EsriApiKey` | — / — | for `esri`; **key is a secret**: user-secrets or environment variable only |
| `Serilog:MinimumLevel` | `Information` | |
| `Admin:Username`, `Admin:Password`, `Admin:FullName` | — | only for non-interactive `setup` (CI, environment variables); otherwise setup asks |

**No session secret setting:** cookies are protected by ASP.NET Core Data Protection with keys generated and stored in
`DataDir/keys` (DPAPI-encrypted on Windows). The keys folder is in backups and never committed.

Business values are **not** settings: 5 MB, JPG/PNG, 10 m, 20 per page, field lengths live in `Rules/Limits.cs`
(changing them means changing an approved rule). Technical values (40 MP, thumbnail 320 px, upload expiry 1 h,
JPEG quality 85, 210,000 iterations) are constants in code.

Start-up checks: options valid; data folder writable; boundary file loads; Riyadh time zone resolves; pending EF Core
migrations applied (SQLite); every endpoint declares roles.

### 8.2 Environments

| Environment | How | Data |
|---|---|---|
| Development — one command | `scripts/build.ps1 -Run -Demo` (or `build.sh --run --demo`): React built into `wwwroot`, one process on `http://localhost:5000` | `./data`, demo data on first run |
| Development — live reload | `dotnet watch --project src/GeoAssets.Api` + `npm run dev` (Vite proxies `/api`) | `./data` with demo seed |
| Automated tests | xUnit + `WebApplicationFactory` with a fresh temporary data folder and SQLite file per test class; Playwright starts the **published** app on a free port with a temporary folder; Vitest runs in jsdom | small fixed seed per test |
| **Reviewer package** | Release zip (self-contained `win-x64`): unzip → `GeoAssets.exe` → `http://localhost:5000` (ADR-09); verified by the clean-machine check (TC-90) | demo data on first run (demo mode) |
| Demo / review from source | `scripts/build.ps1 -Run -Demo`, or step by step: `npm ci` → `npm run build` → `dotnet run --project src/GeoAssets.Api -- setup` → `dotnet run --project src/GeoAssets.Api` | first Admin from setup, or demo data in demo mode |
| Production (organization) | `dotnet publish` → IIS (Hosting Bundle, in-process, HTTPS binding); `Https:Enabled = true` | backups of `DataDir` (`backup` command uses the SQLite online backup API + copies `images/` and `keys/`) |

### 8.3 Seed and demo data
Commands of the API executable (`dotnet run --project src/GeoAssets.Api -- <command>`):
- `seed-demo` — like the prototype: categories Street lights, Trees, Signs, Public benches (benches linked only to
  an archived asset, to show MSG-19); about 46 assets in Saudi cities, all statuses, two within 10 m of each other;
  users `admin` / `admin1234` (Admin), `viewer` / `viewer1234` (Viewer), `khalid` (inactive) — the prototype's demo
  accounts, listed in `START-HERE.txt`. **Demo data only exists in demo mode:** the command (and the automatic first-run
  seed) runs only when `Demo:Enabled = true`, which itself requires a loopback-only address and no IIS (TC-91).
- `seed-10k` — 10,000 active assets + 200 archived + 50 users (NFR-05/06 checks).
- `setup` — never creates demo users; asks for (or reads) the first Admin's credentials.

---

## 9. Risks and mitigations

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| R-01 | Native parts (SQLite engine via SQLitePCLRaw, SkiaSharp native assets) missing on the dev machine, CI or IIS server | Cannot build/run | Both ship as NuGet native assets for Windows x64 (and Linux for CI via `SkiaSharp.NativeAssets.Linux.NoDependencies`); T-01 proves build + one test on Windows and in CI (Linux); publish output checked on the dev machine |
| R-02 | OSM public tiles blocked or slow (no SLA) | Map unusable | Configurable provider (ADR-02); MSG-29 + List fallback; production provider via TQ-04 / TQ-08 |
| R-03 | Esri key copied from the browser | Cost / misuse | Key restricted by privilege, referrer and usage limit (ADR-02); only sent to logged-in users |
| R-04 | Boundary polygon refuses valid coastal / island points | Admin cannot save a real asset | Full-detail polygon; test points incl. Farasan, Jeddah corniche (ADR-03); TQ-02 |
| R-05 | 2-day time box exceeded | Late delivery | E2E limited to smoke set; "My location" (Could) cut first; task plan with Must/Could in Step 3 |
| R-06 | 10,000 markers slow on low-end phones | NFR-06 target missed on mobile | markercluster `chunkedLoading`, compact payload + gzip, lazy map module; measured in Phase 05; List view always available |
| R-07 | Two Admins edit the same asset at the same time | Earlier change silently overwritten | Accepted for 50 users (no rule requires locking); can add an `updatedAt` check later (new ADR) |
| R-08 | CSP blocks map tiles or styles after a provider change | Blank map | CSP built from the same map settings; E2E smoke fails on CSP violations |
| R-09 | SQLite file damaged or lost | Data loss | WAL mode; `backup` command (SQLite online backup API); data folder in the organization's backups (Phase 06 notes) |
| R-10 | Organization's stack differs from the plan | Rework | **Happened once:** TQ-09 answer (ASP.NET Core, not Node.js) handled in Phase 03 by ADR-01 rev 3, before any code; API, data model, rules and tests were framework-neutral and kept |
| R-11 | No login lockout until TQ-05 is answered | Password guessing | PBKDF2 with 210,000 iterations slows guessing; failures logged; lockout per username + IP ready to add after confirmation |
| R-12 | Disk use by images (up to 10,000 × ~5 MB) | Disk full | Re-encoding usually reduces size; disk use and backup size noted in release notes |
| R-13 | Personal data hosted outside the organization's control | PDPL | Default: organization's own server in Saudi Arabia (TQ-07); no external services receive user data (fonts and scripts self-hosted; tile requests carry no user data) |
| R-14 | Phone photos too large for mobile upload networks | Slow saves | Upload starts when the image is picked (pre-upload), so Save itself is fast; 5 MB limit (BR-03) |
| R-15 | **.NET 8 is out of support since 2026-11-10** (no security fixes) | NFR-07 at risk if GeoAssets is built on .NET 8 | TQ-12: recommended .NET 10 LTS (to 2028-11-14); code identical for both; if the organization requires .NET 8, it accepts the risk in writing |
| R-16 | IIS refuses large uploads before ASP.NET Core sees them, or SQLite file rights missing for the app-pool identity | Upload or save errors only in production | `web.config` `maxAllowedContentLength` set; `DataDir` rights in the release notes; smoke check after deployment (Phase 06) |
| R-17 | Later move to Oracle takes longer than planned | Delay at go-live | Provider-neutral entities and queries; known differences listed in ADR-01; Oracle migrations generated and reviewed by the DBA as a separate step |
| R-18 | Reviewer cannot start the package (SmartScreen warning for an unsigned exe, zip extracted to a read-only folder, port 5000 in use) | Reviewer cannot try the app | START-HERE.txt covers SmartScreen and folder choice; a clear console message if the port is busy (with how to set `Urls`); clean-machine check on every release (TC-90) |
| R-19 | Demo passwords published in START-HERE.txt | Unauthorized access if a demo build is exposed | Demo mode refuses non-loopback addresses and IIS (TC-91); demo data only on an empty database; never in production settings |

---

## 10. Points for review (technical design choices, not business rules)

These follow the prototype or are technical limits. None changes an approved rule; they are listed so the reviewer can
confirm them in the joint review.

| # | Point | Choice | Basis |
|---|---|---|---|
| P-01 | Asset number format | `GA-000001` (6 digits, grows if needed) | Prototype; BR-01 requires no format |
| P-02 | Search by number | Partial, case-insensitive (exact number always found) | Prototype; REQ-AST-08 AC3 |
| P-03 | English category names compared ignoring letter case and outer spaces | "Trees" = "trees" → MSG-18 | Prototype; BR-15 |
| P-04 | Asset name, category names, full name trimmed; blank = missing (MSG-01) | — | Prototype |
| P-05 | Username max 50, password max 128 characters | Technical input limits | Protection against oversized input; requirements give no maximum |
| P-06 | Boundary checked on the server only | Form shows MSG-06 after Save | User review note (a); **design.md E-01 said "on the server as well as in the form" — the joint review should confirm this change** |
| P-07 | Image uploaded when picked (pre-upload), attached on Save | Errors appear under the image field at once (FLOW-02 "file not kept") | Avoids re-sending 5 MB after the nearby warning |
| P-08 | Concurrent edits: last save wins | — | R-07 |
| P-09 | Role change effective at next request | — | TQ-03 default (sent to BO) |
| P-10 | **New message MSG-40** "Page not found." / «الصفحة غير موجودة.» for unknown front-end routes (SCR-09) | Add to **design.md 4.10** and to **both catalogs** (`ar.json`, `en.json`) in Phase 04 (task in `tasks.md`) | User review of Step 2: an unknown route must not say "Asset not found" (MSG-16) |
| P-11 | ~~sharp's prebuilt binaries include libvips under LGPL-3.0-or-later~~ | **Withdrawn in v0.4:** sharp is no longer used; SkiaSharp (MIT) + Skia (BSD-3-Clause) have no copyleft (ADR-06 rev 4) | — |
| P-12 | "5 MB" image limit (BR-03) as an exact number | **5 × 1024 × 1024 = 5,242,880 bytes** accepted; 5,242,881 refused (boundary test TC-87) | BR-03 gives no byte count; the binary reading is the usual meaning of "MB" in file dialogs and is the more lenient one |

---

## 11. Quality checklist (Step 2)

| Check | Result |
|---|---|
| Every REQ covered by an endpoint | ✅ 27/27 (3.7) |
| Every BR has a place of enforcement on the server | ✅ 22/22 (section 4) |
| Every Phase 02 input handled (DR-13, DR-17, DR-18, DQ-07, E-01 … E-08) | ✅ ADR-03 + 3.5 (DR-13/E-01), 5.3 (DR-17/E-02), 6.3 (DR-18/E-03), 5.1 (DQ-07/E-04), ADR-02 (E-05), 6.2 (E-06, E-07), 2.1 (E-08) |
| Every role restriction enforced in the API | ✅ 5.3 matrix, start-up route check, matrix test |
| Data model includes BR-22 key, BR-15 per-language unique, BR-04 flag, BR-01 generation, location type and index | ✅ 2.1, 2.3, 2.4, 2.5 |
| NFR-05/06 approach and measurement | ✅ 6.1 |
| Licences of new libraries stated | ✅ v0.4: every .NET package named with its licence in technical-decisions.md section 2 (ASP.NET Core / EF Core MIT, NetTopologySuite BSD-3, SkiaSharp MIT, Serilog Apache-2.0, xUnit Apache-2.0); no LGPL or commercial licence |
| No business rule changed or invented | ✅ technical choices listed in section 10 for confirmation |
| Nothing over-engineered for ~2 days | ✅ one process, one DB file, plain CSS, no state library, no spatial DB |
