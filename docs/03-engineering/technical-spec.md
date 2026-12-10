# GeoAssets — Technical Specification (Phase 03, Step 2)

| Item | Value |
|---|---|
| Version | 0.3 |
| Date | 2026-12-10 |
| Inputs | `requirements.md` v1.3 (Approved) · `design.md` v1.4 (Complete — pending joint review) · `technical-decisions.md` v0.3 and ADR-01 … ADR-09 (Accepted, pending joint BO review) · prototype |
| Status | **Complete — pending joint review.** Reviewed by the user on 2026-12-10 and accepted with fixes (v0.2). The Business Owner reviews Phases 01–03 together. |
| Stack | React (Vite, no SSR) · Node.js current LTS · Fastify · SQLite via Knex · Leaflet (ADR-01, ADR-02). Framework / language / database may change at T-01 if TQ-09 says so; this spec does not depend on Fastify-only features except where noted. |

## Change log
| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-10 | First version (Step 2). |
| 0.2 | 2026-12-10 | User review fixes: session store named (custom Knex store, 2.2, 5.1); scrypt parameters N=2^16, r=8, p=2 with explicit `maxmem` 128 MiB and memory per concurrent login (5.2, ADR-05); unknown routes show new **MSG-40** "Page not found" instead of MSG-16 (1.4, 7.2, P-10); libvips LGPL note for the joint review (P-11). |
| 0.3 | 2026-12-10 | Step 3 review: Arabic search normalization for `name_key` and `q` (TQ-11 default, 2.4, 3.5); 5 MB defined as 5,242,880 bytes (P-12); XSS, boundary-pair, security-negative and load tests added in `test-strategy.md`. |

Conventions: IDs as in the requirements (REQ, BR, NFR), design (SCR, DLG, MSG, FLOW, DQ, DR, E) and decisions (ADR, TQ).
"Server" means the Node.js API; it is always the source of truth. No code is written in this phase; snippets show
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

    PROXY["Organization HTTPS reverse proxy<br/>(production only, TQ-07)"]
    API_C -- "HTTPS JSON /api/*<br/>session cookie + x-csrf-token" --> PROXY

    subgraph Server["One Node.js process (Fastify)"]
        HOOKS["Hooks: security headers, session,<br/>auth → role → CSRF/Origin"]
        ROUTES["Routes /api/*<br/>JSON schema validation"]
        SVC["Services (business rules)<br/>users · categories · assets · nearby ·<br/>boundary · images · dashboard"]
        REPO["Data access (Knex)"]
        STATIC["Static files: built SPA (dist/)"]
        HOOKS --> ROUTES --> SVC --> REPO
    end
    PROXY --> HOOKS
    PROXY --> STATIC

    DB[("SQLite file (WAL)<br/>data/geoassets.db")]
    IMG[("Image folder<br/>data/images, data/tmp")]
    POLY["SAU ADM0 polygon<br/>(loaded in memory at start)"]
    REPO --> DB
    SVC --> IMG
    SVC --> POLY
```

- **One process, one database file, one image folder.** No queues, no separate front-end server in production (ADR-01).
- **The server makes no outbound calls.** Map tiles go from the browser straight to the tile provider (no SSRF surface).
- In development, the Vite dev server serves the SPA and proxies `/api` to Fastify (`npm run dev`, ADR-09).

### 1.2 Request flow — add asset with nearby warning (FLOW-02, REQ-AST-01, REQ-MAP-06)

```mermaid
sequenceDiagram
    autonumber
    actor A as Admin
    participant W as React (SCR-06)
    participant S as Fastify API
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

One repository, one `package.json` at the root (no workspaces).

```
package.json, package-lock.json, .nvmrc, .env.example, .gitignore
eslint.config.js, vitest.config.js, playwright.config.js, vite.config.js
src/
  server/
    app.js                 buildApp(config): registers plugins and routes; used by start.js and by API tests
    start.js               reads config, runs migrations, starts listening
    config.js              reads and validates environment settings (section 8)
    plugins/
      security.js          helmet + CSP from map settings, Origin check (ADR-05)
      session.js           @fastify/cookie + @fastify/session + SQLite session store
      auth.js              loads user each request; role check from route config; CSRF (ADR-05)
      errors.js            error envelope, not-found handler, logging
    routes/                auth.js · config.js · users.js · categories.js · assets.js · map.js · images.js · uploads.js · dashboard.js · health.js
    schemas/               JSON schemas per route (shared field limits from rules/limits.js)
    services/              users.js · categories.js · assets.js · nearby.js · boundary.js · images.js · dashboard.js
    rules/                 limits.js (100 / 1000 / 50 / 8 …) · text.js (trim, keys, char count) · dates.js (Riyadh date, ISO) · passwords.js (scrypt)
    db/
      knex.js              Knex instance (better-sqlite3, WAL, foreign keys ON)
      migrations/          001_users_sessions.js · 002_categories.js · 003_assets.js · 004_counters.js
    data/
      sau-adm0.geojson     geoBoundaries gbOpen SAU ADM0 (ADR-03)
      README.md            source, version date, licence ODbL 1.0
    scripts/               setup.js · create-admin.js · seed-demo.js · seed-10k.js · backup.js
  web/
    index.html
    public/fonts/          Noto Sans Arabic, Noto Sans (OFL 1.1)
    src/
      main.jsx, App.jsx    router, providers, error boundary
      api/client.js        fetch wrapper (section 7.2)
      i18n/                index.js · ar.json · en.json (from the prototype catalog, ADR-07)
      session/             SessionContext (user, role, csrfToken), RequireAuth, RequireAdmin
      lib/                 dates.js (DD/MM/YYYY ↔ ISO), text.js (char count), filters.js (URL ⇄ filters)
      components/          AppFrame, Menu, Toast, Dialog, ConfirmDialog, StatusBadge, PasswordField, DateField, Pager, FilterBar, ErrorBox, Loading
      map/                 basemap.js · markers.js · AssetMap.jsx · LocationPicker.jsx · SmallMap.jsx
      pages/               Login, Dashboard, AssetList, AssetMapPage, AssetDetails, AssetForm, Categories, Users, NotFound, AccessDenied
      styles/              base.css (from prototype; logical properties, 5.4 breakpoints), map.css
tests/
  unit/                    rules, services (nearby, boundary, usernames, dates, images, passwords), i18n parity
  api/                     one file per route group + permissions.matrix.test.js
  e2e/                     smoke specs (ADR-08) + helpers
  fixtures/                images (valid JPG with GPS EXIF, PNG, GIF, PDF renamed .jpg, 6 MB JPG, pixel bomb), seed helpers
data/                      runtime data folder (git-ignored): geoassets.db, images/, tmp/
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

Database: SQLite 3 (WAL mode, `foreign_keys = ON`), created by Knex migrations. Only portable SQL is used
(text, integer, real, boolean, check, unique, partial index), so the same migrations run on PostgreSQL (ADR-01).
Times are stored as ISO-8601 UTC text; the registration **date** is a Riyadh calendar date (`YYYY-MM-DD`, BR-14, NFR-04).

### 2.1 `users`

| Column | Type | Null | Constraint / rule | Source |
|---|---|---|---|---|
| `id` | integer | no | primary key, auto-increment | — |
| `full_name` | text | no | 1–100 characters after trim | data model 4.3 |
| `username` | text | no | as entered, trimmed (TQ-06 default), 1–50 characters *(technical limit, section 10)* | BR-22 |
| `username_key` | text | no | **unique**; = NFKC-normalized, trimmed, lower-cased `username` | BR-22, E-08 |
| `password_hash` | text | no | `scrypt$N$r$p$salt$hash` (ADR-05); never returned or logged | NFR-07 |
| `role` | text | no | check in (`ADMIN`, `VIEWER`) | BR-12 |
| `is_active` | boolean | no | default `true`; users are never deleted | BR-19 |
| `created_at`, `updated_at` | text | no | ISO UTC | — |

Index: unique on `username_key`. Only the minimum personal data is stored (NFR-08): no e-mail, phone or login history.

### 2.2 `sessions`

| Column | Type | Null | Constraint / rule |
|---|---|---|---|
| `sid` | text | no | primary key (random session ID from @fastify/session) |
| `user_id` | integer | yes | FK → `users.id`; lets the server end all sessions of a deactivated user at once (DQ-06) |
| `data` | text | no | JSON: user ID, CSRF secret, `lastSeen` |
| `expires_at` | integer | no | epoch ms = `lastSeen` + idle timeout; index for clean-up |

**How sessions are stored:** a **small custom store in our own code** (`src/server/plugins/session-store.js`, about 40
lines) that implements the store interface of `@fastify/session` — `get(sid, cb)`, `set(sid, session, cb)`,
`destroy(sid, cb)` — with Knex on this table. `get` returns nothing for a missing or expired row (and deletes it);
`set` upserts `data`, `user_id` and `expires_at`; `destroy` deletes the row. Extra functions: `destroyByUser(userId)`
(deactivation, DQ-06) and `deleteExpired()` (start-up and hourly).
*Why custom:* the existing packages either talk to SQLite directly instead of through Knex (not portable to PostgreSQL,
ADR-01) or are Knex stores whose maintenance and licence would need checking for a few lines of code; the default
`MemoryStore` of `@fastify/session` is not for production (lost on restart, grows without limit). The store is
covered by unit tests (Step 3: TC list in `traceability-matrix.md`).

### 2.3 `categories`

| Column | Type | Null | Constraint / rule | Source |
|---|---|---|---|---|
| `id` | integer | no | primary key | — |
| `name_ar` | text | no | 1–50 characters after trim | data model 4.2 |
| `name_en` | text | no | 1–50 characters after trim | data model 4.2 |
| `name_ar_key` | text | no | **unique**; NFKC, trimmed, lower-cased (no effect on Arabic letters) | BR-15 |
| `name_en_key` | text | no | **unique**; NFKC, trimmed, lower-cased ("Trees" = "trees", as in the prototype) | BR-15 |
| `created_at`, `updated_at` | text | no | ISO UTC | — |

Uniqueness is **per language**: the same text may appear once as an Arabic name and once as an English name (BR-15).

### 2.4 `assets`

| Column | Type | Null | Constraint / rule | Source |
|---|---|---|---|---|
| `id` | integer | no | primary key, auto-increment (never reused) | — |
| `asset_number` | text | no | **unique**; `GA-` + 6-digit sequence (`GA-000001`), from `counters` (2.5); never updated | BR-01, REQ-AST-02 |
| `name` | text | no | 1–100 characters after trim; duplicates allowed | BR-13, BR-20 |
| `name_key` | text | no | **Search key only** (the stored `name` is never changed): NFKC, lower-cased, and — **TQ-11 default** — Arabic letter variants and marks normalized: diacritics U+064B–U+065F and U+0670 removed, tatweel U+0640 removed, أ إ آ ٱ → ا, ة → ه, ى → ي. Recomputed for all rows by a migration if TQ-11 is answered differently | REQ-AST-08, TQ-11 |
| `category_id` | integer | no | FK → `categories.id` **ON DELETE RESTRICT** | BR-11, BR-13 |
| `status` | text | no | check in (`GOOD`, `NEEDS_MAINTENANCE`, `OUT_OF_SERVICE`) | BR-02, BR-06 |
| `latitude` | real | no | check between -90 and 90; WGS 84 decimal degrees, rounded to 6 decimals (≈ 0.1 m) | REQ-MAP-01 |
| `longitude` | real | no | check between -180 and 180; same | REQ-MAP-01 |
| `notes` | text | yes | ≤ 1,000 characters; empty → null | BR-13 |
| `image_key` | text | yes | random UUID of the stored image (file name on disk) | BR-03 |
| `image_type` | text | yes | check in (`jpeg`, `png`); set together with `image_key` | BR-03 |
| `registration_date` | text | no | `YYYY-MM-DD`, Asia/Riyadh date at creation; never updated | BR-14, NFR-04 |
| `is_archived` | boolean | no | default `false`; set to `true` by Delete | BR-04 |
| `archived_at` | text | yes | ISO UTC | BR-04 |
| `created_at`, `updated_at` | text | no | ISO UTC | — |

**Location type:** two `real` columns (no spatial type). Distance and boundary checks are done in the service layer
(ADR-03, ADR-04). Only the current status is stored; there is no history table (BR-06).

**Indexes**

| Index | Columns | Used by |
|---|---|---|
| unique | `asset_number` | BR-01; search by number |
| `ix_assets_list` | `(is_archived, registration_date DESC, id DESC)` | list "newest first", 20 per page (DQ-02), date filter (REQ-AST-09) |
| `ix_assets_nearby` | `(category_id, latitude, longitude)` **where `is_archived = false`** (partial index) | nearby bounding-box query (ADR-04) |
| `ix_assets_status` | `(is_archived, status)` | status filter, dashboard by status |
| (FK) `category_id` | covered by `ix_assets_nearby` leading column; a plain index `ix_assets_category (category_id)` also covers archived rows | BR-11 "in use" check, category filter, dashboard by category |

### 2.5 `counters` — asset number generation (BR-01)

| Column | Type | Constraint |
|---|---|---|
| `name` | text | primary key (`asset_number`) |
| `value` | integer | not null |

Inside the create transaction: `UPDATE counters SET value = value + 1 WHERE name = 'asset_number' RETURNING value`
→ `GA-` + value padded to 6 digits (7+ digits after 999,999). The row update is atomic in SQLite and PostgreSQL, numbers
are never reused (archived assets keep theirs), and the number is never accepted from the client.
Format `GA-000001` follows the prototype; BR-01 requires no format (section 10).

### 2.6 Files on disk (ADR-06)

| Path | Content |
|---|---|
| `data/images/<uuid>.<jpg|png>` | re-encoded image (metadata removed) |
| `data/images/<uuid>_thumb.<jpg|png>` | thumbnail, longest side 320 px |
| `data/tmp/<uuid>.*` | uploaded, validated image not yet attached to an asset; deleted after 1 hour |

---

## 3. API specification

### 3.1 Conventions
- Base path `/api`. JSON in and out (UTF-8), except image upload (multipart) and image download (binary).
- **Authentication:** session cookie `ga_sid` (ADR-05). **CSRF:** every POST / PUT / PATCH / DELETE except
  `POST /api/auth/login` sends header `x-csrf-token` (token returned by login and `GET /api/auth/me`).
  *(Refines ADR-05, which named a separate `GET /api/auth/csrf`; one call less, same protection.)*
- **Check order on every protected route** (in Fastify `onRequest` hooks, before body validation):
  1 session/user → **401** · 2 role → **403 MSG-17** · 3 CSRF token and Origin → **403 CSRF** · 4 JSON schema → **400** ·
  5 business rules → 400 / 404 / 409 · 6 save.
  An unauthorized caller therefore never learns validation details.
- **Request schemas** use `additionalProperties: false` (unknown fields refused, no mass assignment). Text is trimmed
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
(case-sensitive, **never trimmed**). Unknown usernames still run one scrypt hash against a dummy hash, so response time does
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
| `PUT /api/assets/:id` | Admin | same as POST, plus `removeImage?: bool`; `imageUploadId` replaces the image | **200** asset | save sequence · 404 MSG-16 (archived/unknown) · `assetNumber` and `registrationDate` are not accepted (schema refuses them, BR-01, BR-14) |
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
| BR-01 | Asset number system-generated, unique, not editable | `counters` in create transaction; schemas refuse `assetNumber` | unique `asset_number` | Not shown on Add; read-only on Edit (DR-10) | unit + API |
| BR-02 | Status one of three | schema enum | check constraint | select with 3 values | API |
| BR-03 | ≤ 1 image, JPG/PNG, ≤ 5 MB | multipart limit, sharp format/pixels, replace/remove logic | `image_key`, `image_type` check | pre-check type/size; camera or file (REQ-AST-07 AC5: `accept="image/jpeg,image/png"`) | unit + API |
| BR-04 | Delete = archive; archived hidden everywhere | every query filters `is_archived = false`; `GET /assets/:id` 404 for archived; nearby ignores archived | `is_archived` + partial index | no archive screen | API |
| BR-05 | No view/restore of archived assets | no route exists | — | no screen | API (route absent) |
| BR-06 | Only current status | update in place, no history | no history table | — | API |
| BR-07 | Nearby = ≤ 10 m | haversine ≤ 10.0 m | — | DLG-01 shows list | unit (9.9 / 10.0 / 10.1 m) |
| BR-08 | Same category only | query by `category_id` | `ix_assets_nearby` | — | unit + API |
| BR-09 | Warning only; Admin can save | 409 unless `confirmNearby: true` | — | DLG-01 "Save anyway" re-sends | API + E2E |
| BR-10 | Only Admin creates users; no sign-up | no sign-up route; `POST /users` Admin only | — | no "Sign up" on SCR-01 | API + E2E |
| BR-11 | Category in use (incl. archived) cannot be deleted | count of all assets with that category → 409 MSG-19 | FK `ON DELETE RESTRICT` | DLG-04 shows MSG-19 | API |
| BR-12 | Viewer cannot change data | role per route (`onRequest`), start-up check that every route declares roles | — | actions hidden; SCR-09 | API permission matrix + E2E |
| BR-13 | Required fields and lengths | schemas + service checks | `NOT NULL`, FK | field errors | API |
| BR-14 | Registration date by system, not editable | set at create (Riyadh), schemas refuse it | `NOT NULL` | read-only on Edit | unit + API |
| BR-15 | Category names unique per language; both required | key comparison per language | unique `name_ar_key`, unique `name_en_key` | MSG-18 under the field | API |
| BR-16 | Location inside Saudi Arabia | Turf point-in-polygon, server only (ADR-03) | — | shows MSG-06 from API | unit (test points) + API (Amman) |
| BR-17 | Admin cannot change own role / deactivate self | service check → 409 MSG-23 | — | own role read-only, no Deactivate on own row | API |
| BR-18 | At least one active Admin | count of other active Admins in the same transaction → 409 MSG-24 | writes serialized (SQLite) | MSG-24 box | unit + API (sequential "both deactivate") |
| BR-19 | Users deactivated, never deleted; inactive cannot log in | login refuses MSG-04; every request re-checks `is_active` | no delete route | no Delete action | API |
| BR-20 | Asset names may repeat | no uniqueness check | no unique index on `name` | no error | API |
| BR-21 | Nearby on add and on location/category change; active only; excludes self | change detection + `id <> :id` | partial index | DLG-01 | unit + API |
| BR-22 | Usernames case-insensitive, passwords case-sensitive | `username_key` for create/edit/login; password exact | unique `username_key` | — | unit + API + E2E |

---

## 5. Security

### 5.1 Authentication and sessions (ADR-05)
- Session storage: `@fastify/session` (MIT) + `@fastify/cookie` (MIT) with the **custom Knex session store** of 2.2
  (own code, no extra package); `saveUninitialized: false` (no row before login).
- Login → `request.session.regenerate()` (new ID, no fixation) → stores user ID, CSRF secret, `lastSeen`.
- Cookie `ga_sid`: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` when `HTTPS=true`, signed with `SESSION_SECRET`.
- **Every request** loads the user by ID (`id, role, is_active, full_name, username`). Not found or inactive → session
  destroyed → 401 (DQ-06). The role used for checks is always the one in the database (TQ-03).
- **Idle timeout 30 minutes (DQ-07):** `lastSeen` is updated on each authenticated request; if `now − lastSeen` > timeout
  → session destroyed → 401. Store rows expire at `lastSeen + timeout`; expired rows are deleted at start and hourly.
- Logout deletes the session row and clears the cookie. All `/api` JSON responses carry `Cache-Control: no-store`, so
  the Back button after logout shows no data (REQ-USR-02 AC2); the SPA re-checks `GET /api/auth/me` on load.
- Brute-force protection: **not implemented** until TQ-05 is answered (proposal: per username + IP). Slow scrypt hashing
  and logging of failed logins (section 7) are in place from the start.

### 5.2 Passwords
- Min 8 characters (MSG-22, data model 4.3); max 128 *(technical limit against very long inputs; section 10)*.
- Case-sensitive (BR-22), never trimmed, never logged, never returned.
- **scrypt parameters (ADR-05, revised):** **N = 2^16, r = 8, p = 2**, 16-byte random salt, 64-byte key,
  **`maxmem` = 128 MiB set explicitly**; compared with `timingSafeEqual`.
  - *Why not N=2^17, r=8, p=1:* it needs 128 × N × r = **128 MiB per hash**, above Node's default `maxmem` of 32 MiB,
    so `crypto.scrypt` would throw. N=2^16, r=8, p=2 is one of the equal-strength settings in the OWASP Password Storage
    Cheat Sheet and needs **64 MiB per hash** (p only adds time, not memory). `maxmem` 128 MiB leaves headroom.
  - *Memory per concurrent login:* 64 MiB each. `crypto.scrypt` runs on the libuv thread pool (4 threads by default),
    so at most 4 hashes run at once → **≤ 256 MiB peak**, then requests wait. Hashing runs only on login, user create
    and password reset (50 users), so this is acceptable. Expected time ~100–300 ms per hash (measured in Phase 05).
  - Parameters are stored in each hash (`scrypt$N$r$p$salt$hash`), so they can be changed later without breaking
    existing passwords.
  - Unit test (Step 3): hashing and verifying with the production parameters does **not** throw (guards the `maxmem`
    setting), the stored string carries the parameters, and a hash made with other parameters still verifies.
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

Implementation: each route declares `config: { roles: ['ADMIN'] }` or `['ADMIN','VIEWER']` or `public: true`;
the app **refuses to start** if a route declares none. The API test `permissions.matrix.test.js` is generated from
this table and fails if a registered route is missing from it (ADR-08, DR-17).

### 5.4 CSRF and Origin
- `@fastify/csrf-protection`, secret in the session; header `x-csrf-token` on all unsafe methods except login.
- Extra check on all unsafe methods **including login**: if an `Origin` header is present it must equal the app's own
  origin; JSON routes require `Content-Type: application/json` (a cross-site HTML form cannot send it without CORS
  pre-flight, which the server does not allow). No CORS headers are sent.

### 5.5 Upload checks (ADR-06, BR-03, NFR-07)
Multipart limits (1 file, 5 MB, small field sizes) → sharp format by content (`jpeg`/`png` only) → `limitInputPixels`
40 MP → re-encode with auto-rotate (metadata incl. GPS removed; JPEG quality 85) → thumbnail 320 px → random UUID
names. Upload IDs are validated as UUIDs (no path traversal). Images are served only through authenticated routes with
`nosniff` and the stored content type.

### 5.6 HTTPS and headers
- Production behind the organization's HTTPS reverse proxy (TQ-07): `TRUST_PROXY=true`, `HTTPS=true` → `Secure` cookie
  and HSTS (`max-age=31536000`). Local demo on `http://localhost` only.
- `@fastify/helmet` with the CSP of ADR-05: `default-src 'self'`; `script-src 'self'`; `style-src 'self' 'unsafe-inline'`
  (Leaflet / markercluster inline styles); `img-src 'self' data: blob:` + configured tile host(s); `connect-src 'self'`
  (+ Esri host only when `MAP_PROVIDER=esri`); `font-src 'self'`; `object-src 'none'`; `base-uri 'self'`;
  `form-action 'self'`; `frame-ancestors 'none'`. Plus `nosniff`, `Referrer-Policy: same-origin`,
  `Permissions-Policy: geolocation=(self), camera=(), microphone=()` ("My location", REQ-MAP-01 AC3).

### 5.7 OWASP Top 10 basics — how each is addressed

| Risk area | Measures |
|---|---|
| Broken access control | Server role check per route + start-up check + permission-matrix test; BR-17/18 in service; archived assets 404; no IDOR concern beyond design (all logged-in users may read all assets by design) |
| Cryptographic failures | scrypt hashes; HTTPS + HSTS in production; signed `HttpOnly` cookie; no secrets in Git |
| Injection | Knex bound parameters only; `LIKE` wildcards escaped; JSON schemas; no shell or `eval` |
| Cross-site scripting | React escaping; no `dangerouslySetInnerHTML`; Leaflet popups built with `textContent`; strict `script-src 'self'` |
| Insecure design | Rules on the server, warning flow with explicit confirm (BR-09), threat points reviewed in this section |
| Security misconfiguration | Config validated at start (no default secret in production, debug off); helmet headers; CSP checked by E2E smoke; no directory listing; errors without stack traces |
| Vulnerable / outdated components, supply chain | Node LTS pinned; `package-lock.json` + `npm ci`; `npm audit --omit=dev --audit-level=high` in CI; licences re-checked at pinning |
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
| Map ≤ 3 s | One compact request for all matching markers (~10 k × ~80 bytes, **gzip** via `@fastify/compress`); Leaflet.markercluster with `chunkedLoading`; map module lazy-loaded | ≤ 500 ms |
| Dashboard ≤ 3 s | Three aggregate queries on indexed columns | ≤ 200 ms |
| Search / filter ≤ 2 s | `name_key LIKE` over ≤ 10 k rows + indexed filters; debounced input (300 ms) | ≤ 300 ms |
| 50 users online (NFR-05) | One Node process, SQLite WAL (many readers, one writer); writes are rare | — |

**Measurement (Phase 05):** `npm run seed:10k` creates 10,000 active assets spread over Saudi cities (all categories and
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
- One error handler: known errors → envelope of 3.1; schema errors mapped to field codes (`required` → MSG-01,
  `maxLength` → MSG-02 with `n`, enum → MSG-01); unknown errors → 500 MSG-28 with a request ID; **no stack traces or
  SQL text** in responses.
- Unknown `/api/*` path → 404 JSON. Non-`/api` paths → SPA `index.html` (client-side routing).
- **Logging:** Fastify's built-in logger (pino, MIT), JSON lines to stdout; the process manager or container collects
  them (ADR-09). Each line has time, level, request ID, method, path, status, duration, user ID (if any).
- **Security events (level `info`/`warn`):** login success/failure (username key, IP, reason — never the password),
  logout, session timeout, request by deactivated user, 401/403 responses, CSRF/Origin refusals, user created / role
  changed / deactivated / reactivated (actor ID, target ID), uploads refused.
- **Redacted always:** `password`, `newPassword`, `cookie`, `set-cookie`, `x-csrf-token`, `MAP_ESRI_API_KEY`, session data.
- Logs are operational, not an audit trail (status history and audit are out of scope, Q-04). Retention: organization's
  decision (TQ-07).

### 7.2 Front end (design 4.0)
- `api/client.js`: adds CSRF header; parses the envelope; **401** (not on login) → go to SCR-01 with MSG-05;
  **403 forbidden** → SCR-09 MSG-17; **403 csrf** → re-read token once via `/auth/me` and retry, else MSG-28;
  **404 asset** → SCR-09 MSG-16; unknown front-end route → SCR-09 **MSG-40** (1.4); **409** → returned to the screen (DLG-01 or message box); network error / 5xx → MSG-28
  with "Try again"; form data is never cleared (5.6).
- Field errors under the field, first wrong field focused; non-field errors in a message box at the top (5.6).
- React error boundary → MSG-28 page with "Try again". Map errors → MSG-29 (6.3).
- Submit buttons are busy and disabled while a request runs (no double save).

---

## 8. Configuration and environments

### 8.1 Settings (environment variables; `.env` locally — never committed; `.env.example` committed)

| Setting | Default | Notes |
|---|---|---|
| `NODE_ENV` | `development` | `production` for demo/release |
| `PORT` / `HOST` | `8000` / `127.0.0.1` | `0.0.0.0` in a container |
| `DATA_DIR` | `./data` | SQLite file, `images/`, `tmp/` |
| `SESSION_SECRET` | — | **required** in production, ≥ 32 random characters; start fails otherwise |
| `SESSION_IDLE_TIMEOUT_MINUTES` | `30` | DQ-07 / ADR-05 |
| `HTTPS` | `false` | `true` → `Secure` cookie + HSTS |
| `TRUST_PROXY` | `false` | `true` behind the organization's proxy (real client IP for logs / TQ-05) |
| `MAP_PROVIDER` | `osm` | `osm` \| `esri` (ADR-02, TQ-08) |
| `MAP_TILE_URL` | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` | for `osm` (or any XYZ provider) |
| `MAP_ATTRIBUTION` | `© OpenStreetMap contributors` | always visible |
| `MAP_ESRI_STYLE` / `MAP_ESRI_API_KEY` | — / — | for `esri`; key is a secret in `.env` only, restricted by the organization |
| `LOG_LEVEL` | `info` | |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_FULL_NAME` | — | only for non-interactive `npm run setup` (CI); otherwise setup asks |

Business values are **not** settings: 5 MB, JPG/PNG, 10 m, 20 per page, field lengths live in `rules/limits.js`
(changing them means changing an approved rule). Technical values (40 MP, thumbnail 320 px, upload expiry 1 h,
JPEG quality 85) are constants in code.

Start-up checks: settings valid; data folder writable; boundary file loads; migrations applied (`npm start` runs pending
Knex migrations); every route declares roles.

### 8.2 Environments

| Environment | How | Data |
|---|---|---|
| Development | `npm run dev` (Fastify + Vite proxy) | `./data` with demo seed |
| Automated tests | Vitest builds the app with `buildApp()` and a fresh temporary data folder per test file; Playwright starts the production build on a random port with a temporary folder | small fixed seed per test |
| Demo / review | `npm ci` → `npm run setup` → `npm run build` → `npm start` (ADR-09) | first Admin from setup; optional demo seed |
| Production (organization) | Same commands or container; behind HTTPS proxy; `NODE_ENV=production`, `HTTPS=true`, `TRUST_PROXY=true` | backups of `DATA_DIR` (`npm run backup` uses SQLite online backup + copies `images/`) |

### 8.3 Seed and demo data
- `npm run seed:demo` — like the prototype: categories Street lights, Trees, Signs, Public benches (benches linked only to
  an archived asset, to show MSG-19); about 46 assets in Saudi cities, all statuses, two within 10 m of each other;
  users `admin` (Admin), `viewer` (Viewer), `khalid` (inactive). **Demo passwords are printed by the script and only for
  demo databases**; the script refuses to run when `NODE_ENV=production`.
- `npm run seed:10k` — 10,000 active assets + 200 archived + 50 users (NFR-05/06 checks).
- `npm run setup` — never creates demo users; asks for (or reads) the first Admin's credentials.

---

## 9. Risks and mitigations

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| R-01 | Native modules (`better-sqlite3`, `sharp`) fail to install on the Windows machine or the organization's server | Cannot build/run | Pin Node LTS (TQ-01); both ship prebuilt binaries; T-01 proves `npm ci` + one test on Windows and in CI (Linux) |
| R-02 | OSM public tiles blocked or slow (no SLA) | Map unusable | Configurable provider (ADR-02); MSG-29 + List fallback; production provider via TQ-04 / TQ-08 |
| R-03 | Esri key copied from the browser | Cost / misuse | Key restricted by privilege, referrer and usage limit (ADR-02); only sent to logged-in users |
| R-04 | Boundary polygon refuses valid coastal / island points | Admin cannot save a real asset | Full-detail polygon; test points incl. Farasan, Jeddah corniche (ADR-03); TQ-02 |
| R-05 | 2-day time box exceeded | Late delivery | E2E limited to smoke set; "My location" (Could) cut first; task plan with Must/Could in Step 3 |
| R-06 | 10,000 markers slow on low-end phones | NFR-06 target missed on mobile | markercluster `chunkedLoading`, compact payload + gzip, lazy map module; measured in Phase 05; List view always available |
| R-07 | Two Admins edit the same asset at the same time | Earlier change silently overwritten | Accepted for 50 users (no rule requires locking); can add an `updatedAt` check later (new ADR) |
| R-08 | CSP blocks map tiles or styles after a provider change | Blank map | CSP built from the same map settings; E2E smoke fails on CSP violations |
| R-09 | SQLite file damaged or lost | Data loss | WAL mode; `npm run backup` (online backup); data folder in the organization's backups (Phase 06 notes) |
| R-10 | Organization's stack differs (Express / NestJS / TypeScript / other DB) | Rework | TQ-09; change at T-01 only; API, data model and rules here do not depend on Fastify-only features |
| R-11 | No login lockout until TQ-05 is answered | Password guessing | scrypt slows guessing; failures logged; lockout per username + IP ready to add after confirmation |
| R-12 | Disk use by images (up to 10,000 × ~5 MB) | Disk full | Re-encoding usually reduces size; disk use and backup size noted in release notes |
| R-13 | Personal data hosted outside the organization's control | PDPL | Default: organization's own server in Saudi Arabia (TQ-07); no external services receive user data (fonts and scripts self-hosted; tile requests carry no user data) |
| R-14 | Phone photos too large for mobile upload networks | Slow saves | Upload starts when the image is picked (pre-upload), so Save itself is fast; 5 MB limit (BR-03) |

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
| P-11 | **sharp's prebuilt binaries include libvips under LGPL-3.0-or-later** | Used unmodified and dynamically linked; listed in the licence table and release notes | The organization's licence policy may need to review LGPL components (see technical-decisions.md section 2a) |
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
| Licences of new libraries stated | ✅ `@fastify/compress` (MIT) added to technical-decisions.md section 2; pino is part of Fastify (MIT) |
| No business rule changed or invented | ✅ technical choices listed in section 10 for confirmation |
| Nothing over-engineered for ~2 days | ✅ one process, one DB file, plain CSS, no state library, no spatial DB |
