# GeoAssets — Technical Specification (Phase 03, Step 2)

| Item | Value |
|---|---|
| Version | 1.2 |
| Date | 2026-12-13 |
| Inputs | `requirements.md` v1.4 · `features.md` v1.0 · `design.md` v1.6, `design-system.md` v1.0, `edge-cases.md` · `context.md` v1.1 · ADR-01 … ADR-14 · prototype |
| Status | **Complete — reviewed by the user (2026-12-13, D-58 … D-62); approved** — Manager (Business Owner of this assignment), 2026-12-13 (D-80). |
| Stack | **.NET 10 LTS** · ASP.NET Core Web API (C#) · EF Core 10 with **SQLite (dev/demo, tested)**; **Oracle = production target, designed for but not tested until T-34** · **React + TypeScript** (Vite) · **ArcGIS Maps SDK for JavaScript** behind one map module (Leaflet fallback) — ADR-01, ADR-10, ADR-11, ADR-02 |

## Change log
| Version | Date | Change |
|---|---|---|
| 1.4 | 2026-12-15 | #27 (user decision D-84): images `private, max-age=3600`; the headers middleware sets `no-store` on `/api` only when the endpoint set no `Cache-Control`; `imageVersion` in asset details. |
| 1.3 | 2026-12-14 | Section 7 headers: `Referrer-Policy: strict-origin` (D-83, BUG-02 #61). |
| **1.2** | **2026-12-13** | **Manager review 3 (D-70):** Oracle wording everywhere — "designed to allow Oracle" in this delivery; "implemented and tested on Oracle" only after **T-34** (D-67). Oracle migration project and CI job marked T-34; risks R-17, R-20 and review point P-15 updated. |
| 0.1 – 0.3 | 2026-12-10 | First versions (Node.js / Fastify stack); user review fixes; Arabic search, 5 MB, tests. |
| 0.4 – 0.5 | 2026-12-10 | Rewritten for ASP.NET Core (TQ-09); simple, reliable delivery. |
| 0.6 | 2026-12-13 | Batch 1: CR-01, CR-02, BR-23. |
| **1.1** | **2026-12-13** | User decisions D-58 … D-62: section 11 rewritten as the **manager's exact 12 questions** (how our decisions achieve it, current limit, trigger; initial volume is not the lifetime maximum; nothing over-engineered); topology decided (section 2: one repository; one package for this delivery, SPA/API may be split in production on one domain; one domain + `/api` behind the HTTPS reverse proxy); map engine by the T-20 check, one engine only, no key in packages; `Hosting:ServeSpa` setting. |
| **1.0** | **2026-12-13** | **Batch 3 rewrite.** User decisions D-46 applied (.NET 10, React + TypeScript, SQLite + Oracle with tests on both, ArcGIS SDK + Leaflet fallback). New: architecture pattern **explained** (1); **four topology choices** kept separate (2); **Controller → Service → Repository** with interfaces; front end with feature folders and design-system components; data model as **EF Core entities** with provider differences (4); **API per Feature** (5); logging vs business audit trail (8); full **scalability / extensibility / maintainability** section with limits and triggers (11); risks and review points updated. **Unchanged:** business rules, API paths and payloads, error envelope, MSG IDs, save sequence, test-case IDs. |

Conventions: IDs as in requirements (F, REQ, BR, NFR), design (SCR, DLG, MSG, FLOW, DQ, DR, E, C-NN components) and
decisions (ADR, TQ, D). "Server" = the ASP.NET Core API; it is always the source of truth. No code is written in this
phase; snippets show shapes only.

---

## 1. Architecture pattern — explained

### 1.1 Overview

```mermaid
flowchart LR
    subgraph Browser["Browser (latest Chrome, Edge, Safari, Firefox — NFR-01)"]
        PAGES["Feature folders<br/>auth · users · categories · assets · map · dashboard"]
        DS["Design-system components<br/>C-01 … C-37"]
        APIL["API layer<br/>client.ts + types.ts"]
        MAPM["Map module (one interface)<br/>ArcGIS SDK · Leaflet fallback"]
        PAGES --> DS
        PAGES --> APIL
        PAGES --> MAPM
    end
    GIS["Basemap / GIS services<br/>Esri cloud or organization's ArcGIS<br/>(OSM in the demo)"]
    MAPM -- "HTTPS, from the browser" --> GIS
    APIL -- "HTTPS /api/* · cookie + X-CSRF-TOKEN" --> API

    subgraph Server["One ASP.NET Core 10 app (IIS in-process · Kestrel locally)"]
        API["GeoAssets.Api<br/>middleware · controllers · DTO validation"]
        APP["GeoAssets.Application<br/>services (business rules) · entities ·<br/>repository and port interfaces"]
        DATA["GeoAssets.Data<br/>EF Core DbContext · repositories ·<br/>image store · boundary file"]
        API --> APP
        DATA -. implements .-> APP
    end
    DB[("SQLite file (dev/demo)<br/>Oracle (production)")]
    FILES[("DataDir: images · keys · logs")]
    DATA --> DB
    DATA --> FILES
```

- **One deployable app** (a layered monolith): the simplest shape for 50 accounts and 10,000 assets, and the
  organization's usual ASP.NET Core + IIS hosting (ADR-01, ADR-13).
- **The server makes no outbound calls.** Basemaps go from the browser to the GIS host.

### 1.2 Back end — Controller → Service → Repository

| Layer (project) | Responsibility | Knows about | Does **not** do |
|---|---|---|---|
| **Controllers** (`GeoAssets.Api`) | HTTP only: route, role attribute, bind and shape-check the DTO (required, type, length), call one service method, map the result or `RuleException` to the envelope (5.1) | Service interfaces, DTO records | Business rules, database access |
| **Middleware** (`GeoAssets.Api`) | Cross-cutting: errors, security headers, Origin check, authentication (cookie + ticket store), authorization, antiforgery, request logging | ASP.NET Core | Business rules |
| **Services** (`GeoAssets.Application`) | **All business rules** (BR-01 … BR-23): save sequence, nearby, boundary, last-Admin, archive, search keys, Riyadh date; transactions through `IUnitOfWork` | Entities, repository and port interfaces, `TimeProvider` | HTTP, SQL, EF Core, files |
| **Entities** (`GeoAssets.Application/Domain`) | Plain C# classes with the data and small invariants (e.g. `Asset.Archive(now)`) | nothing | Persistence |
| **Repositories** (interfaces in Application, classes in `GeoAssets.Data`) | Load and save entities; the queries (list page, map, nearby box, dashboard counts, "category in use") written once in LINQ | EF Core `DbContext` | Business decisions |
| **Ports** (interfaces in Application, classes in Data) | `IImageStore` (files), `IImageProcessor` (SkiaSharp), `IBoundary` (NTS polygon), `IPasswordHasher` | — | — |
| **DbContext + migrations** (`GeoAssets.Data`, `GeoAssets.Migrations.Sqlite`, `GeoAssets.Migrations.Oracle`) | Mapping, constraints, indexes, provider choice by configuration (ADR-11) | EF Core providers | — |

**Where business rules live.** In the **services**, never in controllers or the UI. The database adds a second guard
for the rules that are constraints (unique asset number BR-01, unique keys BR-15/BR-22, FK RESTRICT BR-11, status
check BR-02). The UI repeats simple checks only for quick feedback (section 6).

**How data is accessed.** Services call repository interfaces; repositories use EF Core LINQ (parameterized SQL), never
string-built SQL. One `DbContext` per request. A service method that changes several rows opens one transaction:

```csharp
// shape only — AssetService.CreateAsync
await using var tx = await _uow.BeginAsync();            // IUnitOfWork
Validate(fields); _boundary.EnsureInside(point);          // MSG-01/02/07, MSG-06
var near = await _assets.FindNearbyCandidatesAsync(...);  // IAssetRepository
if (NearbyRule.Hits(near, point).Any() && !confirm) throw new NearbyException(...); // 409
asset.AssetNumber = await _counters.NextAssetNumberAsync(); // BR-01, inside tx
await _assets.AddAsync(asset); await tx.CommitAsync();
```

**Interfaces and dependency direction.**

```mermaid
flowchart TB
    Api["GeoAssets.Api"] --> App["GeoAssets.Application<br/>(services, entities, interfaces)"]
    Data["GeoAssets.Data<br/>(EF Core, files, SkiaSharp, NTS)"] --> App
    Api -. "composition root only:<br/>registers Data implementations" .-> Data
    MS["Migrations.Sqlite"] --> Data
    MO["Migrations.Oracle"] --> Data
```
- `GeoAssets.Application` has **no reference** to ASP.NET Core, EF Core, SkiaSharp or NetTopologySuite types in its
  public interfaces. The project references enforce the direction: Application cannot reference Data.
- `Program.cs` is the only place that wires interfaces to implementations (dependency injection).

**How business logic is tested in isolation.** Service unit tests create the service with **mocked repositories and
ports** (NSubstitute) and a `FakeTimeProvider` — no database, no HTTP, milliseconds per test:

```csharp
// shape only — BR-18: last active Admin
var users = Substitute.For<IUserRepository>();
users.CountActiveAdminsExceptAsync(5).Returns(0);
var svc = new UserService(users, uow, clock);
await Assert.ThrowsAsync<RuleException>(() => svc.DeactivateAsync(actorId: 1, targetId: 5)); // MSG-24
```
Repository tests and API tests then prove the same behaviour against **real SQLite** now; the same tests run against
**real Oracle** only in T-34 (after delivery, D-67) — until then Oracle behaviour is designed for, not proven (ADR-08).

**How a new Feature is added** (example: "asset inspection notes", if the BO ever asks — not in scope):
1. Change Request approved by the BO (requirements.md section 12) → Feature `F-NN`, REQs, ACs.
2. Entity + configuration in Data; **migration in both** migration projects (CI checks both).
3. Repository interface (Application) + EF Core class (Data).
4. Service with the rules + unit tests with mocks.
5. Controller + DTOs + roles; add the endpoints to the **permission-matrix table** (the test fails until you do).
6. Front-end feature folder (`web/src/features/<name>/`), using existing design-system components; texts in both catalogs.
7. Traceability matrix row; test cases; tasks.
Nothing in existing Features changes.

**How a part is replaced.**
| Part | Replaced by changing | Not affected |
|---|---|---|
| Database (SQLite ↔ Oracle) | Configuration `Database:Provider` + its migration set (ADR-11) | Services, controllers, UI |
| Image storage (disk → shared folder / BLOB / object storage) | New `IImageStore` implementation | Services' rules, API |
| Image library (SkiaSharp → other) | New `IImageProcessor` | Everything else |
| Boundary data (new polygon file) | One resource file (ADR-03) | Code |
| Map engine (ArcGIS ↔ Leaflet) | `web/src/map/` implementation + setting `Map:Engine` (ADR-02) | Screens, API |
| Authentication (cookie → SSO) | Authentication middleware + `AuthController` (ADR-05 trigger) | Services (they get the user ID from an `ICurrentUser` port) |

### 1.3 Front end — feature folders, design-system components, API layer, state

| Part | Folder | Responsibility | Rules |
|---|---|---|---|
| App shell | `web/src/app/` | Router, providers (i18n, session), error boundary, AppFrame + menu (C-01, C-02) | Routes in one file (1.5) |
| **Feature folders** | `web/src/features/{auth,users,categories,assets,map,dashboard}/` | Pages (SCR-xx), dialogs (DLG-xx) and feature-only components; one `api.ts` with the calls of that Feature | A feature may use `components/`, `api/`, `map/`, `i18n/`, `lib/`; **features do not import each other** (shared things move to `components/` or `lib/`) |
| **Design-system components** | `web/src/components/` | The 37 components of design-system.md (Button, Field, Select, DateField, PasswordField, Dialog, ConfirmDialog, Toast, StatusBadge, Pager, FilterBar, EmptyState, ErrorBox, Loading, …) with all states; typed props; tokens as CSS variables (`styles/tokens.css`) | No business logic; no API calls; texts come in as props or `t()` keys |
| **API layer** | `web/src/api/` | `client.ts`: `fetch` wrapper — same-origin cookie, `X-CSRF-TOKEN` on unsafe methods, envelope parsing, 401 → login + MSG-05, 403 → SCR-09, 403 csrf → refresh token once, network error → MSG-28. `types.ts`: request/response types of section 5 | Pages never call `fetch` directly |
| Map module | `web/src/map/` | `AssetMap` interface + **one** implementation (ArcGIS or Leaflet, chosen by the T-20 check, D-61); lazy-loaded (ADR-02) | Only this folder imports the map SDK |
| i18n | `web/src/i18n/` | `ar.json`, `en.json` (prototype catalog), typed keys (ADR-07) | — |
| Helpers | `web/src/lib/` | `dates.ts` (DD/MM/YYYY ↔ ISO), `text.ts` (code-point count), `filters.ts` (URL ⇄ filters) | Pure functions, unit-tested |

**State.**
| Kind | Where | Why |
|---|---|---|
| Session (user, role, CSRF token) | One React context (`SessionProvider`), loaded by `GET /api/auth/me` | Needed by the menu and the API layer |
| Server data (lists, details, dashboard) | Per page, through a small `useApiQuery` hook (loading / error / data) | No global cache needed for this size |
| Search and filters | **URL** query string | List ↔ map keep the same filters; Back button works (FLOW-05, REQ-MAP-05) |
| Form state | Local in the form; unsaved-changes guard (DLG-07, D-32) | — |
| Language | `localStorage` + `<html lang dir>` (ADR-07, D-28) | — |
No global state library (revisit trigger: ADR-10).

### 1.4 Request flow — add asset with nearby warning (F-04, F-06; FLOW-02)

```mermaid
sequenceDiagram
    autonumber
    actor A as Admin
    participant W as React (features/assets, SCR-06)
    participant C as AssetsController
    participant S as AssetService
    participant R as IAssetRepository
    participant D as DB (SQLite / Oracle)
    A->>W: picks image
    W->>C: POST /api/uploads/images (multipart, CSRF)
    C-->>W: 201 {uploadId} or 400 MSG-08
    A->>W: fills form, picks location on the map module, Save
    W->>C: POST /api/assets {…, imageUploadId}
    C->>C: auth → role ADMIN → CSRF → DTO shape
    C->>S: CreateAsync(dto)
    S->>S: field rules (MSG-01/02/07) → IBoundary (MSG-06)
    S->>R: FindNearbyCandidatesAsync(category, box, exclude)
    R->>D: indexed bounding-box query
    S->>S: haversine ≤ 10.0 m?
    S-->>C: NearbyException
    C-->>W: 409 {type: nearby, code: MSG-09, nearby:[…]}
    W->>A: DLG-01
    A->>W: "Save anyway"
    W->>C: POST /api/assets {…, confirmNearby: true}
    C->>S: CreateAsync(dto)
    S->>D: BEGIN · next number · INSERT · COMMIT (via repositories)
    S->>S: move image tmp → images (IImageStore)
    C-->>W: 201 {id, assetNumber, …}
    W->>A: SCR-05 + toast MSG-10
```

### 1.5 Front-end routes

| Route | Screen | Roles | Feature |
|---|---|---|---|
| `/login` | SCR-01 | anonymous | F-01 |
| `/` | SCR-02 Dashboard | Admin, Viewer | F-09 |
| `/assets?q&categoryId&status&from&to&page` | SCR-03 List | Admin, Viewer | F-07 |
| `/assets/map?q&categoryId&status&from&to` | SCR-04 Map | Admin, Viewer | F-08 |
| `/assets/new`, `/assets/:id/edit` | SCR-06 | Admin (Viewer → SCR-09 MSG-17) | F-04, F-05, F-06 |
| `/assets/:id` | SCR-05 | Admin, Viewer (404 → SCR-09 MSG-16) | F-07 |
| `/categories` | SCR-07 | Admin, Viewer (actions Admin only) | F-03 |
| `/users` | SCR-08 | Admin | F-02 |
| `*` | SCR-09 MSG-40 "Page not found" | logged in | — (P-10, D-51) |

Front-end guards only **hide** things; the server refuses every protected action (section 7).

---

## 2. Topology — four separate choices

Each choice was made on its own; none is derived from another.

| Choice | Question it answers | Options compared | Recommended / decided | ADR |
|---|---|---|---|---|
| **Repository topology** | How is the source code organized in version control? | one repository · front end and back end apart · one repo with workspaces · many repos | **One repository** (docs, back end, front end, tests). **Decided** (D-59) | ADR-12 |
| **Application architecture** | How is the running software structured inside? | (in ADR-01) layered monolith · separate front-end server · microservices | **Layered monolith**: one ASP.NET Core app with Controller → Service → Repository; React SPA built into the same app. **Decided** (D-46, ADR-01 rev 4) | ADR-01, ADR-10 |
| **Deployment architecture** | On which machines do the parts run? | one IIS site · two IIS sites · web farm · cloud/containers | **One package / one process** for this delivery and the demo; **production may deploy the SPA and the API separately** on one domain (`Hosting:ServeSpa = false`, documented); Oracle on the organization's DB server. **Decided** (D-60) | ADR-13 |
| **Network configuration** | Who can reach it, through what, and what may it reach? | internal only (VPN) · reverse proxy / WAF · direct internet | **One domain, API under `/api`, behind the organization's HTTPS reverse proxy**; same origin; no server outbound. **Decided** (D-60); TQ-14 (who / from where) Sent | ADR-14 |

Why kept apart (examples): one repository can deploy to several servers (ADR-12 ≠ ADR-13); a monolith can sit behind a
WAF or on an intranet (ADR-01 ≠ ADR-14); a web farm needs shared files and keys, not a different code structure.

---

## 3. Folder structure

```
GeoAssets.sln · global.json (.NET 10 SDK) · Directory.Build.props (nullable, warnings as errors, analyzers)
Directory.Packages.props (central versions) · .config/dotnet-tools.json (dotnet-ef)
scripts/            build.ps1 · build.sh · START-HERE.txt (ADR-09)
.github/workflows/  ci.yml (build, SQLite tests, front end, E2E + visual; Oracle job added in T-34) · release.yml
src/
  GeoAssets.Api/              Program.cs (DI, middleware order, start-up checks, CLI commands) · appsettings*.json ·
                              web.config · Controllers/ · Contracts/ (DTO records) · Middleware/ · Security/
                              (cookie events, EndpointRoleCheck, SecurityHeaders, OriginCheck) · Errors/ · wwwroot/ (built SPA)
  GeoAssets.Application/      Domain/ (User, Session, Category, Asset, Counter, enums) · Services/ (Auth, User,
                              Category, Asset, Nearby, Dashboard, Image) · Rules/ (Limits, TextRules incl. Arabic search
                              key BR-23, RiyadhDate, AssetNumber, Haversine) · Abstractions/ (IUserRepository,
                              ISessionRepository, ICategoryRepository, IAssetRepository, ICounterRepository,
                              IUnitOfWork, IImageStore, IImageProcessor, IBoundary, IPasswordHasher, ICurrentUser)
  GeoAssets.Data/             GeoAssetsDbContext · Configurations/ (Fluent API per entity, provider differences) ·
                              Repositories/ · Files/ (DiskImageStore) · Images/ (SkiaImageProcessor) ·
                              Geo/ (NtsBoundary + Resources/sau-adm0.geojson + README) · Security/ (DbTicketStore)
  GeoAssets.Migrations.Sqlite/  EF Core migrations for SQLite
  GeoAssets.Migrations.Oracle/  EF Core migrations for Oracle — created in T-34 (after delivery)
web/
  index.html · package.json · tsconfig.json · vite.config.ts · eslint.config.js · public/fonts/ (Noto, OFL)
  src/app/ · src/features/{auth,users,categories,assets,map,dashboard}/ · src/components/ · src/api/ ·
  src/map/ · src/i18n/ · src/lib/ · src/styles/ (tokens.css from design-system.md, base.css)
tests/
  GeoAssets.UnitTests/        services with mocks; rules; image pipeline (fixtures)
  GeoAssets.RepositoryTests/  queries, constraints, transactions — SQLite (Oracle from T-34)
  GeoAssets.ApiTests/         WebApplicationFactory; one class per controller + PermissionMatrixTests — SQLite (Oracle from T-34)
  web/                        Vitest
  e2e/                        Playwright smoke + visual comparison
  fixtures/                   images (GPS EXIF, rotated, PNG, GIF, renamed PDF, 6 MB, pixel bomb)
  postman/                    optional collection (TC-84)
data/                         runtime folder (git-ignored): geoassets.db, images/, tmp/, keys/, logs/
```

---

## 4. Data model — EF Core entities

Entities are plain C# classes in `GeoAssets.Application/Domain`; mapping, keys, indexes and constraints are in
`GeoAssets.Data/Configurations` (Fluent API), so **the database enforces them too**. Table and column names snake_case,
≤ 30 characters (Oracle). Empty optional text is stored as NULL. Times in UTC (`DateTime`, kind UTC).

### 4.1 Entities (shape)

```csharp
public enum Role { Admin, Viewer }                                   // stored as text 'ADMIN' / 'VIEWER'
public enum AssetStatus { Good, NeedsMaintenance, OutOfService }     // 'GOOD' / 'NEEDS_MAINTENANCE' / 'OUT_OF_SERVICE'
public enum ImageType { Jpeg, Png }

public class User {
  public int Id { get; set; }
  public string FullName { get; set; } = "";      // 1–100
  public string Username { get; set; } = "";      // as entered (trimmed, TQ-06), 1–50
  public string UsernameKey { get; set; } = "";   // NFKC + lower — unique (BR-22)
  public string PasswordHash { get; set; } = "";  // PBKDF2-HMAC-SHA512, 210,000 iterations (ADR-05)
  public Role Role { get; set; }
  public bool IsActive { get; set; } = true;      // never deleted (BR-19)
  public DateTime CreatedAtUtc { get; set; }  public DateTime UpdatedAtUtc { get; set; }
}

public class Session {                            // server-side ticket store (ADR-05)
  public string Id { get; set; } = "";            // random 256-bit key (Base64URL)
  public int UserId { get; set; }  public User User { get; set; } = null!;
  public byte[] Ticket { get; set; } = [];        // serialized auth ticket (user ID + role claim only)
  public DateTime LastSeenUtc { get; set; }  public DateTime ExpiresUtc { get; set; }
}

public class Category {
  public int Id { get; set; }
  public string NameAr { get; set; } = "";  public string NameEn { get; set; } = "";        // 1–50 each
  public string NameArKey { get; set; } = ""; public string NameEnKey { get; set; } = "";  // unique per language (BR-15)
  public DateTime CreatedAtUtc { get; set; }  public DateTime UpdatedAtUtc { get; set; }
}

public class Asset {
  public int Id { get; set; }
  public string AssetNumber { get; set; } = "";   // GA-000001, unique, never updated (BR-01)
  public string Name { get; set; } = "";          // 1–100, may repeat (BR-20)
  public string NameKey { get; set; } = "";       // search key: NFKC, lower, Arabic variants/diacritics/tatweel normalized (BR-23)
  public int CategoryId { get; set; }  public Category Category { get; set; } = null!;  // FK RESTRICT (BR-11)
  public AssetStatus Status { get; set; }         // current only (BR-06)
  public double Latitude { get; set; }  public double Longitude { get; set; }  // WGS 84, 6 decimals (ADR-11)
  public string? Notes { get; set; }              // ≤ 1,000
  public Guid? ImageKey { get; set; }  public ImageType? ImageType { get; set; }  // one image (BR-03)
  public DateOnly RegistrationDate { get; set; }  // Asia/Riyadh date at creation (BR-14)
  public bool IsArchived { get; set; }  public DateTime? ArchivedAtUtc { get; set; }  // BR-04
  public DateTime CreatedAtUtc { get; set; }  public DateTime UpdatedAtUtc { get; set; }
}

public class Counter { public string Name { get; set; } = ""; public int Value { get; set; } }  // 'asset_number'
```

### 4.2 Constraints and indexes

| Table | Constraint / index | Rule |
|---|---|---|
| `users` | PK `id`; **unique** `username_key`; check `role IN ('ADMIN','VIEWER')` | BR-22, BR-12 |
| `sessions` | PK `id`; FK `user_id` → users (cascade delete); index `user_id`; index `expires_utc` | DQ-06, DQ-07 |
| `categories` | **unique** `name_ar_key`; **unique** `name_en_key` | BR-15 |
| `assets` | **unique** `asset_number`; FK `category_id` → categories **ON DELETE RESTRICT**; check `status IN (…)`; check latitude −90…90, longitude −180…180; check `image_type IN ('jpeg','png')` | BR-01, BR-11, BR-02, REQ-MAP-01, BR-03 |
| `assets` | `ix_assets_list (is_archived, registration_date DESC, id DESC)` | list newest first, 20/page (D-29), date filter |
| `assets` | `ix_assets_nearby (category_id, latitude, longitude)` — **SQLite: filtered `WHERE is_archived = 0`**; **Oracle: normal index `(category_id, is_archived, latitude, longitude)`** | nearby box (ADR-04) |
| `assets` | `ix_assets_status (is_archived, status)`; `ix_assets_category (category_id)` | filters, dashboard, BR-11 in-use check |
| `counters` | PK `name` | BR-01 |

### 4.3 Provider differences (SQLite ↔ Oracle) — handled in `Configurations/`

| Point | SQLite | Oracle | How handled | Verified |
|---|---|---|---|---|
| Migrations | own set | own set | two migration projects (ADR-11 F7) | ✅ Microsoft docs |
| Case-insensitive uniqueness | case-sensitive by default | depends on settings | **normalized key columns** + plain unique index | design |
| Empty string | stored | treated as NULL | optional text → NULL when empty | guarded in code; Oracle test in T-34 |
| Filtered index | supported | not supported | normal composite index on Oracle | Oracle test in T-34 |
| `double` column type | REAL | BINARY_DOUBLE or NUMBER | explicit type if the Oracle run shows a difference | **UNVERIFIED** → T-34 |
| `DateOnly` mapping | TEXT `YYYY-MM-DD` | `DATE` | provider mapping; fallback: `DateTime` date part | **UNVERIFIED** for Oracle → T-34 |
| Enums as text | TEXT | VARCHAR2/NVARCHAR2 | `HasConversion<string>()` | design |
| Write concurrency | one writer at a time | row locks | same transaction code; tested on both (TC-17, TC-32) | ✅ sqlite.org |
| Identifier length | no practical limit | ≤ 30 characters kept (older Oracle versions) | naming rule | design |

### 4.4 Asset number (BR-01)
Inside the create transaction: `UPDATE counters SET value = value + 1 WHERE name = 'asset_number'`
(`ExecuteUpdateAsync`), then read `value` → `GA-` + 6 digits (`GA-000001`; P-01). The update locks the row (Oracle) or
the database for writing (SQLite) until commit, so two creates never get the same number; numbers are never reused and
never accepted from the client.

### 4.5 Files on disk (ADR-06)
| Path | Content |
|---|---|
| `DataDir/images/<guid>.<jpg|png>` | re-encoded image (metadata removed) |
| `DataDir/images/<guid>_thumb.<jpg|png>` | thumbnail, longest side 320 px |
| `DataDir/tmp/<guid>.*` | validated upload not yet attached; deleted after 1 h |
| `DataDir/keys/` | Data Protection keys (cookie protection) |
| `DataDir/logs/` | rolling log files (section 8) |

---

## 5. API — per Feature

### 5.1 Conventions (all Features)
- Base path `/api`; JSON (UTF-8), except image upload (multipart) and image download (binary).
- **Session cookie** `ga_sid`; **CSRF header** `X-CSRF-TOKEN` on every POST / PUT / PATCH / DELETE except login (token
  returned by login and `GET /api/auth/me`).
- **Check order:** 1 session → 401 · 2 role → 403 MSG-17 · 3 CSRF / Origin → 403 csrf · 4 DTO shape → 400 · 5 business
  rules (service) → 400 / 404 / 409 · 6 save. An unauthorized caller never learns validation details.
- DTOs refuse unknown fields (no mass assignment). Text trimmed before length checks; lengths in Unicode code points.
- **Message IDs, never text** (ADR-07). `Cache-Control: no-store` on all JSON.

**Error envelope**
```json
{ "error": { "type": "validation", "fields": [ { "field": "name", "code": "MSG-02", "params": { "n": 100 } } ] } }
{ "error": { "type": "rule", "code": "MSG-24" } }
{ "error": { "type": "nearby", "code": "MSG-09", "nearby": [ { "id": 12, "assetNumber": "GA-000012", "name": "Palm 3", "distanceM": 6.2 } ] } }
```

| HTTP | `type` | When | Shown |
|---|---|---|---|
| 400 | `validation` | field rule failed | per field (MSG-01, -02, -06, -07, -08, -15, -18, -21, -22, -39) |
| 400 | `validation` | body cannot be read (malformed JSON, unknown field, no body) — no parser text (BUG-01) | field `body`, MSG-28 |
| 401 | `auth` | not logged in, timed out, deactivated (DQ-06, DQ-07) | SCR-01 + MSG-05 |
| 401 | `login` | wrong credentials / inactive (login only) | MSG-03 / MSG-04 |
| 403 | `forbidden` | role not allowed | SCR-09 MSG-17 |
| 403 | `csrf` | missing / wrong token, foreign Origin | MSG-28 (one silent retry) |
| 404 | `not_found` | unknown or archived asset | SCR-09 MSG-16 |
| 404 | `not_found` | unknown user / category / upload | MSG-28 + reload |
| 409 | `rule` | BR-11 MSG-19, BR-17 MSG-23, BR-18 MSG-24 | message box |
| 409 | `nearby` | BR-07/08/21 without `confirmNearby` | DLG-01 MSG-09 |
| 413 | `validation` | upload > 5,242,880 bytes (P-12) | MSG-08 |
| 500 | `server` | unexpected (logged with request ID) | MSG-28 |

### 5.2 F-01 Sign-in and session (REQ-USR-01, REQ-USR-02)
| Method & path | Roles | Request | Success | Errors |
|---|---|---|---|---|
| `POST /api/auth/login` | anonymous | `{ username 1–50, password 1–128 }` | **200** `{ user: {id, fullName, username, role}, csrfToken }`; new session key | 400 MSG-01 · 401 `login` MSG-03 (unknown user **or** wrong password, same timing) · 401 MSG-04 (inactive, BR-19) |
| `POST /api/auth/logout` | logged in | — | **204**; session row deleted | 401 |
| `GET /api/auth/me` | logged in | — | **200** `{ user, csrfToken }` | 401 |
| `GET /api/config` | logged in | — | **200** `{ map: { engine, basemap, apiKey?, tileUrl?, attribution? }, pageSize: 20, sessionIdleMinutes: 30 }` | 401 |
| `GET /api/health` | anonymous | — | **200** `{ status: "ok" }` | — |

### 5.3 F-02 User management — Admin only (REQ-USR-03 … 05)
| Method & path | Request | Success | Errors |
|---|---|---|---|
| `GET /api/users` | — | **200** `[{ id, fullName, username, role, isActive }]` | 401 · 403 |
| `POST /api/users` | `{ fullName 1–100, username 1–50, password 8–128, role }` | **201** | 400 MSG-01 · MSG-02 · MSG-21 (username exists, any case, BR-22) · MSG-22 |
| `PATCH /api/users/:id` | any of `{ fullName, username, role, newPassword }` | **200** | 400 as above · 409 MSG-23 (own role, BR-17) · 409 MSG-24 (no active Admin left, BR-18) · 404 |
| `POST /api/users/:id/deactivate` | — | **200**; all sessions of that user deleted (DQ-06) | 409 MSG-23 · 409 MSG-24 · 404 |
| `POST /api/users/:id/reactivate` | — | **200** | 404 |
No delete route (BR-19), no sign-up route (BR-10). BR-17/18 checks and the update in one transaction.

### 5.4 F-03 Asset categories (REQ-CAT-01 … 04)
| Method & path | Roles | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/categories` | Admin, Viewer | — | **200** `[{ id, nameAr, nameEn }]` | 401 |
| `POST /api/categories` | Admin | `{ nameAr 1–50, nameEn 1–50 }` | **201** | 400 MSG-01 · MSG-02 · MSG-18 (same language, BR-15) |
| `PUT /api/categories/:id` | Admin | `{ nameAr, nameEn }` | **200** | 400 as above · 404 |
| `DELETE /api/categories/:id` | Admin | — | **204** | 409 MSG-19 (used by any asset incl. archived, BR-11) · 404 |

### 5.5 F-04 Asset records, F-05 Asset photo, F-06 Nearby warning (REQ-AST-01, -02, -05, -06, -07; REQ-MAP-01, -06)
| Method & path | Roles | Request | Success | Errors |
|---|---|---|---|---|
| `POST /api/uploads/images` (F-05) | Admin | multipart `file` | **201** `{ uploadId }` (validated, re-encoded, thumbnail, kept 1 h) | 400 / 413 MSG-08 (not JPEG/PNG by content, > 5 MB, > 40 MP, unreadable) |
| `POST /api/assets` (F-04) | Admin | `{ name, categoryId, status, latitude, longitude, notes?, imageUploadId?, confirmNearby? }` | **201** asset (number + Riyadh date by the server) | save sequence below · 403 Viewer |
| `PUT /api/assets/:id` (F-04) | Admin | same + `removeImage?` | **200** | save sequence · 404 MSG-16 · `assetNumber`, `registrationDate` refused (unknown fields) |
| `DELETE /api/assets/:id` (F-04) | Admin | — | **204**; archived, image kept (BR-04) | 404 MSG-16 · 403 |

**Save sequence** (service; stops at the first failing step): 1 **fields** (all field errors at once: MSG-01, MSG-02
`{n}`, MSG-07, MSG-08 for an unknown upload) → 2 **boundary** (MSG-06, BR-16, server only) → 3 **nearby** (F-06: on POST
always, on PUT only if location or category changed; same category, active, other assets, ≤ 10.0 m → 409 unless
`confirmNearby`) → 4 **save** in one transaction (number, Riyadh date, insert/update, image moved; old files deleted
after commit). Concurrent edits: per DQ-11 default (sent to the BO, D-53): (a) last save wins; (b) asset archived
meanwhile → 404 MSG-16; (c) category deleted meanwhile → 400 MSG-01 on Category.

### 5.6 F-07 Asset list, details, search and filters (REQ-AST-03, -04, -08, -09)
| Method & path | Roles | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/assets` | Admin, Viewer | filters + `page` | **200** `{ items: [{ id, assetNumber, name, category, status, registrationDate }], page, pageSize: 20, total, totalPages }`, newest first | 400 MSG-15 / MSG-39 · 401 |
| `GET /api/assets/:id` | Admin, Viewer | — | **200** `{ id, assetNumber, name, category, status, latitude, longitude, notes, hasImage, imageVersion, registrationDate, updatedAt }` — `imageVersion` (12 hex, absent without a photo) changes exactly when the photo is replaced; image URLs carry it as `?v=` (#27) | 404 MSG-16 (unknown or archived) |
| `GET /api/assets/:id/image`, `/thumbnail` | Admin, Viewer | — | **200** bytes, stored content type, `nosniff`, `private, max-age=3600` | 404 · 401 |

**Filters** (shared with F-08): `q` (≤ 100; `name_key LIKE %key(q)%` with the **same normalization** as `name_key`, BR-23;
or asset number contains `q`; wildcards escaped) · `categoryId` · `status` · `from`, `to` (`YYYY-MM-DD`, inclusive,
Riyadh dates) · always `is_archived = false`.

### 5.7 F-08 Interactive map view (REQ-MAP-02 … 05)
| Method & path | Roles | Request | Success | Errors |
|---|---|---|---|---|
| `GET /api/map/assets` | Admin, Viewer | same filters as F-07 | **200** `{ total, items: [{ id, n, name, c, s, lat, lng, img }] }` — all matching active assets, compact, compressed | 400 · 401 |
Popups use `GET /api/assets/:id/thumbnail`. No edit/delete on the map for any role.
`c` is the category id (names come from `GET /api/categories`, in the UI language). `img` is the photo's version
(the same value as `imageVersion` of the details, D-84; left out when there is no photo): the popup thumbnail URL
`/api/assets/:id/thumbnail?v=<img>` changes when the photo changes (T-23). gzip (`Content-Encoding: gzip` when
asked) is on for `/api/map/*` only: other API responses stay uncompressed because some carry the CSRF token (T-22).

### 5.8 F-09 Dashboard (REQ-DSH-01 … 03)
| Method & path | Roles | Success |
|---|---|---|
| `GET /api/dashboard` | Admin, Viewer | **200** `{ total, byStatus: {GOOD, NEEDS_MAINTENANCE, OUT_OF_SERVICE}, byCategory: [{ id, nameAr, nameEn, count }] }` — active assets only; every status and category present (0 if none) |

### 5.9 F-10 Bilingual interface and Saudi context; F-11 Field-capture helpers (Could)
- F-10 has no own endpoint: message IDs in every response, ISO dates from the server, Riyadh registration date.
- F-11 (Could) uses the existing upload and asset endpoints; "My location" is browser-only (geolocation).

### 5.10 Coverage
All 27 REQs map to endpoints (traceability-matrix.md keeps the full table; unchanged since v0.6).

---

## 6. Business-rule enforcement map

| BR | Rule (short) | Service (where the rule lives) | Database guard | UI (feedback only) | Main tests |
|---|---|---|---|---|---|
| BR-01 | Asset number by system, unique, not editable | `AssetService` + `ICounterRepository` in the create transaction; DTO refuses `assetNumber` | unique `asset_number` | not on Add; read-only on Edit | unit + repo + API |
| BR-02 | Status one of three | DTO enum + service | check | select | API |
| BR-03 | ≤ 1 image, JPG/PNG, ≤ 5 MB | `ImageService` + `IImageProcessor` (format by content, 40 MP) | `image_type` check | pre-check type/size | unit + API |
| BR-04 | Delete = archive; hidden everywhere | `AssetService.ArchiveAsync`; every repository query filters `is_archived = false` | — | no archive screen | repo + API |
| BR-05 | No view/restore of archived | no route | — | — | API (route absent) |
| BR-06 | Current status only | update in place | no history table | — | API |
| BR-07 | Nearby ≤ 10 m | `NearbyService` (haversine) | — | DLG-01 | unit 9.9/10.0/10.1 m |
| BR-08 | Same category only | repository query by category | index | — | unit + repo |
| BR-09 | Warning only; Save anyway | 409 unless `confirmNearby` | — | DLG-01 re-sends | API + E2E |
| BR-10 | Only Admin creates users | no sign-up route; Admin role | — | no sign-up link | API |
| BR-11 | Category in use cannot be deleted | `CategoryService` (count incl. archived) → MSG-19 | FK RESTRICT | DLG-04 | repo + API |
| BR-12 | Viewer read-only | role attributes + fallback policy + start-up check | — | actions hidden | permission matrix |
| BR-13 | Required fields, lengths | DTO + service | NOT NULL | field errors | API |
| BR-14 | Registration date by system | service with `TimeProvider`, Riyadh | NOT NULL | read-only | unit + API |
| BR-15 | Category names unique per language | service key check | unique keys | MSG-18 | repo + API |
| BR-16 | Inside Saudi Arabia | `IBoundary` (NTS prepared `Covers`), server only | — | shows MSG-06 | unit (points) + API (Amman) |
| BR-17 | Admin cannot change own role / deactivate self | `UserService` → MSG-23 | — | own role read-only | unit + API |
| BR-18 | ≥ 1 active Admin | `UserService` in one transaction → MSG-24 | writes serialized / row lock | MSG-24 | unit + repo (both DBs) + API |
| BR-19 | Deactivate, never delete; inactive cannot log in | `AuthService`; cookie validation every request | no delete route | — | API |
| BR-20 | Asset names may repeat | no check | no unique index | — | API |
| BR-21 | Nearby on add and on location/category change; active only; excludes self | `NearbyService` change detection | index | DLG-01 | unit + API |
| BR-22 | Usernames case-insensitive, passwords case-sensitive | `TextRules.UsernameKey`; exact password | unique `username_key` | — | unit + API + E2E |
| BR-23 | Arabic search ignores letter variants and diacritics; stored data unchanged | `TextRules.SearchKey` for `name_key` and `q` | — | — | unit + API (TC-89) |

---

## 7. Security

| Area | Implementation | ADR |
|---|---|---|
| Authentication | Cookie authentication + server-side ticket store (`sessions`); session key only in the cookie (Data Protection); new key at login; user re-loaded every request (deactivated → 401, DQ-06); **30-min idle** checked on the server (DQ-07); 401/403 as JSON | ADR-05 |
| Passwords | `PasswordHasher` PBKDF2-HMAC-SHA512, **210,000** iterations; min 8, max 128; never trimmed, logged or returned; dummy hash for unknown users | ADR-05 |
| Authorization | `[Authorize(Roles)]` per action; fallback policy = authenticated; **start-up refuses** an endpoint without role metadata; permission-matrix test over every endpoint × anonymous / Viewer / Admin / deactivated | ADR-05, ADR-08 |
| CSRF / Origin | Built-in antiforgery (`X-CSRF-TOKEN`); Origin check on unsafe methods incl. login; JSON content type required; no CORS | ADR-05 |
| Input | DTOs refuse unknown fields; validators return MSG IDs; EF Core LINQ only; `LIKE` escaped | ADR-05 |
| Uploads | Request limits (5,242,880 bytes); format by content; 40 MP before decoding; re-encode (EXIF/GPS removed); random names; GUID upload IDs | ADR-06 |
| Output | React escaping; no `dangerouslySetInnerHTML`; popups with text only | ADR-05 |
| Headers | HSTS (HTTPS on), `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin` (D-83, BUG-02: sends only the origin, which the OSM tile server requires; was `same-origin`), `Permissions-Policy`; **CSP** built from the map settings; fixed in T-20 (D-81): `default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data: blob: <tile host>; connect-src 'self' <tile host>; worker-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` — `'wasm-unsafe-eval'` is the only exception (ArcGIS SDK, ADR-02 E11). Tile host: `osm` → `https://tile.openstreetmap.org`; `custom` → host of `Map:TileUrl`; `esri` → `https://*.arcgis.com` (exact Esri host list **UNVERIFIED**, checked when the Esri basemap is first used — dev key / TQ-13) | ADR-05, ADR-02 |
| Transport / network | HTTPS only; known proxies only for forwarded headers; server makes no outbound calls | ADR-14 |
| Secrets | No secret in Git; user-secrets (dev), app-pool environment (server): Oracle connection string, Esri key | ADR-09 |
| Supply chain | Supported runtime (.NET 10 LTS); lockfiles; vulnerability checks in CI; licences checked at pinning | ADR-01, ADR-08 |
| Brute force | Not implemented until TQ-05 (then per username + IP) | ADR-05 |

Permission matrix (server):
| Endpoint group | Anonymous | Viewer | Admin |
|---|---|---|---|
| `POST /auth/login`, `GET /health` | ✅ | ✅ | ✅ |
| `POST /auth/logout`, `GET /auth/me`, `GET /config`, `GET /dashboard`, `GET /categories`, `GET /assets*`, `GET /map/assets` | 401 | ✅ | ✅ |
| `POST/PUT/DELETE /categories*`, `POST/PUT/DELETE /assets*`, `POST /uploads/images` | 401 | **403** | ✅ |
| `/users*` | 401 | **403** | ✅ (BR-17/18 → 409) |
| delete user, sign-up, archive routes | 404 | 404 | 404 |
A deactivated user is treated as anonymous (401).

---

## 8. Error handling and logging

### 8.1 Errors
- One error middleware: known errors → envelope (5.1); DTO errors → field codes; unknown → 500 MSG-28 with a request ID;
  no stack traces or SQL in responses (developer page only in Development).
- Front end: API layer maps errors (1.3); field errors under the field, first wrong field focused; form data never
  cleared; error boundary → MSG-28; map load failure → MSG-29 with "Try again" and a link to the list.

### 8.2 Logging — three different things (requirements.md 7a, D-49)

| | **Technical logs** | **Security logs** | **Business audit trail** |
|---|---|---|---|
| Purpose | Operate and debug the system | Detect and investigate misuse | Prove who changed which business data, when, from what to what |
| Content | Request (time, request ID, method, path, status, duration, user ID), errors with stack traces (in the log only), start-up checks, slow queries | Login success/failure (username key, IP, reason — never the password), logout, idle timeout, request by deactivated user, 401/403, CSRF/Origin refusals, user created / role changed / deactivated / reactivated (actor, target), refused uploads | Before/after values of assets, categories, users per change |
| Readers | Developers, operations | Security / operations | BO, auditors |
| Where | Serilog → console (dev), rolling daily JSON files in `DataDir/logs` (30 files) under IIS | Same sink, `Security` category, level Information/Warning | **Not built — out of scope** (Q-04, D-05: only the current status is kept) |
| Retention | Organization's decision (TQ-07) | same | — |
| Never contains | Passwords, cookies, `X-CSRF-TOKEN`, session tickets, Esri key, connection strings, request bodies | same | — |

Security events that name a user are **not** an audit trail: they record access events, not business data changes. If
the BO later asks for an audit trail, it is a Change Request (new Feature, own table, own retention rule).

Libraries: Serilog.AspNetCore and Serilog.Sinks.File (Apache-2.0). EF Core sensitive-data logging stays off.

---

## 9. Non-functional approach

| NFR | Approach |
|---|---|
| NFR-01 browsers | Latest Chrome, Edge, Safari, Firefox; ArcGIS SDK 5.2 needs WebGL2 and recent versions (ADR-02 E7) — matches "latest stable" |
| NFR-02/03/04 language, layout, Saudi context | Logical CSS properties, breakpoints from design-system.md; `<html lang dir>`; DD/MM/YYYY fields; initial map view Saudi Arabia; map container `dir="ltr"` |
| NFR-05 initial volume | `seed-10k` (10,000 assets + 200 archived + 50 users); no concurrent-users target (CR-01) |
| NFR-06 targets (10,000 assets) | List: 20 rows + index (≤ 200 ms server). Map: one compact compressed request + SDK clustering, map module lazy-loaded (≤ 500 ms server). Dashboard: 3 aggregates. Search: `name_key LIKE` + debounced input (≤ 300 ms). Measured in the browser in Phase 05 under documented conditions (D-24), on SQLite and once on Oracle |
| NFR-07/08 security, data protection | Section 7 |
| NFR-09 usability, accessibility | Design-system components with focus handling, keyboard map picking (DR-18), WCAG 2.1 AA checklist (review-findings.md) |
| NFR-10 map licence/cost | ADR-02; TQ-13 |

---

## 10. Configuration and environments

| Setting | Default | Notes |
|---|---|---|
| `ASPNETCORE_ENVIRONMENT` | `Production` | `Development` via launch profile |
| `Urls` | `http://localhost:5000` | IIS binding in production |
| `Demo:Enabled` | `false` (`true` in reviewer package) | loopback-only guard (ADR-09) |
| `DataDir` | `./data` | outside the site folder on IIS |
| `Database:Provider` | `Sqlite` | `Oracle` in production (ADR-11) |
| `ConnectionStrings:GeoAssets` | `Data Source={DataDir}/geoassets.db` | Oracle connection string = **secret** (environment) |
| `Session:IdleTimeoutMinutes` | `30` | DQ-07 |
| `Https:Enabled` | `false` | `true` in production |
| `ForwardedHeaders:KnownProxies` | — | ADR-14 |
| `Map:Engine` | set once by the T-20 check (D-61) | only the engine that was built; no runtime switch between two engines |
| `Map:Basemap` | `osm` (demo) | `esri` (dev with key; production per TQ-13) \| `osm` \| `custom` (organization tile URL) |
| `Map:EsriApiKey` | — | **secret**; developer user-secrets / server environment only; **never in a distributed package** (D-61) |
| `Map:TileUrl`, `Map:Attribution` | OSM URL, `© OpenStreetMap contributors` | for `osm` / `custom` |
| `Serilog:MinimumLevel` | `Information` | |
| `Hosting:ServeSpa` | `true` | `false` when production deploys the SPA separately on the same domain (ADR-13) |

Business values (5 MB, JPG/PNG, 10 m, 20 per page, lengths) are **code constants** in `Rules/Limits.cs`, not settings —
changing them changes an approved rule.

| Environment | Database | How |
|---|---|---|
| Development | SQLite | `scripts/build.ps1 -Run -Demo`; or `dotnet watch` + `npm run dev` |
| CI | SQLite (Oracle job from T-34) | ADR-08 |
| Reviewer package | SQLite | self-contained zip, demo mode, OSM basemap (P-13) |
| Production | **Oracle — only after T-34 passes** | IIS, HTTPS, DBA runs the migration script (ADR-11, ADR-13) |

---

## 11. Scalability, extensibility, maintainability — the manager's 12 questions

**Principles (manager, relayed by the user 2026-12-13, D-62):** the initial volume of NFR-05 (50 user accounts,
10,000 assets) is **not the system's lifetime maximum**; the architecture must allow growth. At the same time **no
future Feature is built now and nothing is over-engineered**: every answer below says what the current decisions
already give, the **current limit**, and the **trigger** (a measurement or a decision) that would justify the next step.

### Q1 — How can the number of users and data volume grow?
- **How our decisions achieve it:** production on **Oracle** (many concurrent writers, own server, ADR-11); sessions
  stored in the database and **no in-memory state between requests**, so a second app server can be added without code
  changes (ADR-13); lists paged (20), filters, nearby and dashboard on indexes (4.2); images on disk, not in the database.
- **Current limit:** one app server (ADR-13 A); the map endpoint sends all matching markers in one response; images on
  the local disk of that server.
- **Trigger to evolve:** measured NFR-06 timings missed with real data, server CPU or memory > 70 % at peak, a BO
  availability target, or > ~50,000 active assets → second app server (shared Data Protection keys + shared image
  folder), map loading by extent (Q8).

### Q2 — How can new Features be added without rebuilding large parts?
- **How:** one Feature = a vertical slice that touches only new files: entity + one migration per provider, repository
  interface + class, service with its rules and mocked unit tests, controller + DTOs + permission-matrix rows, and a new
  front-end **feature folder** that reuses design-system components (1.2 "How a new Feature is added"). Features do not
  import each other in the front end; services do not call controllers. The CI permission-matrix test and the two
  migration checks fail if a step is forgotten.
- **Current limit:** one deployable app — every Feature ships with the whole app.
- **Trigger:** a Feature needs its own release cycle, team or scaling → split it out as its own service (new ADR).

### Q3 — How can the permissions system evolve?
- **How:** roles are checked **only on the server**, declared per endpoint, verified at start-up and by the
  data-driven permission-matrix test (section 7). A new role = a new enum value + attributes + matrix rows.
- **Current limit:** two fixed roles (Admin, Viewer), one per user (approved scope, BR-12); no per-category or
  per-region rights.
- **Trigger:** a Change Request for a new role or finer rights (e.g. "edit only my region") → policy-based authorization
  (`[Authorize(Policy=…)]`) backed by a role → permission table; the matrix test stays the safety net. Organization SSO
  required → ADR-05 trigger (identity provider).

### Q4 — How can integrations with other systems be added?
- **How:** the API is already a documented JSON API (section 5) with stable message IDs; integrations sit behind an
  interface in `Application` with an adapter in `Data` (same pattern as `IImageStore`), so services do not depend on the
  other system's client library. The server makes no outbound calls today, so each new one is a visible, reviewed step.
- **Current limit:** no outbound calls; no import/export (out of scope, D-13); no published API contract file.
- **Trigger:** an approved integration (e.g. the organization's maintenance or GIS system) → adapter + allow-listed
  outbound host + ADR; an external client of the API → OpenAPI document (UNVERIFIED built-in support in .NET 10) and
  API versioning (`/api/v2`).

### Q5 — How can map and geographic capabilities evolve?
- **How:** all map code is in **one map module** behind the `AssetMap` interface (ADR-02); screens never touch the map
  library. The engine is chosen by the T-20 check (D-61); with the ArcGIS SDK the organization's own layers, geocoding
  and analysis can be added inside the module. Server-side geometry is behind `IBoundary` and repository methods;
  Oracle's EF Core spatial package (production release, ADR-11 F4) allows an `SDO_GEOMETRY` column when needed.
- **Current limit:** points only; one fixed boundary polygon; nearby = bounding box + haversine in C#; no spatial index;
  basemap licence for production open (TQ-13).
- **Trigger:** area or radius search across categories, map layers from the organization's GIS, or nearby checks
  > 100 ms measured → Oracle spatial column + spatial index (`SDO_WITHIN_DISTANCE`), new ADR; ArcGIS licence answer
  (TQ-13) → production basemap by configuration.

### Q6 — How can image/file storage evolve as usage grows?
- **How:** storage is behind **`IImageStore`** and processing behind **`IImageProcessor`** (ADR-06); rules (one image,
  JPG/PNG, 5 MB) stay in `ImageService`. Images are re-encoded (smaller, no metadata) and have thumbnails for the map.
- **Current limit:** local disk of one server; up to 10,000 × ≤ 5 MB ≈ 50 GB worst case (estimate); one image per asset
  (BR-03).
- **Trigger:** a second app server, disk > 80 %, or backup time too long → shared folder, then Oracle BLOB or object
  storage (new `IImageStore` implementation, data copied once). More images per asset = BO Change Request.

### Q7 — How can the database or runtime environment evolve?
- **How:** **database:** provider chosen by configuration; repository and API tests are provider-independent; from T-34 a
  second migration set and the same tests on Oracle prove the change instead of assuming it (ADR-11, ADR-08). Until
  T-34 passes, Oracle is **designed for, not tested**. **Runtime:**
  .NET 10 LTS (to 2028-11-14), pinned in `global.json`; Node.js is build-time only.
- **Current limit:** Oracle provider supports EF Core 8–10 only (not 11); SQLite is dev/demo only; Oracle 19c or later.
- **Trigger:** 6 months before .NET 10 end of support, or the Oracle provider supporting a newer EF Core → upgrade to the
  next LTS (version bump, tests on both databases); migration drift costs more than SQLite saves → developers move to
  Oracle Database Free and SQLite stays only for the reviewer demo.

### Q8 — How can performance improve as data grows?
- **How (already in the design):** indexes for every list/filter/nearby/dashboard query; paging; compact compressed map
  payload; lazy-loaded map module; clustering in the map; thumbnails; `Cache-Control: private` on images; one `DbContext`
  per request; measurement with `seed-10k` under documented conditions (D-24).
- **Current limit:** map = all matching markers per request; search = `LIKE %…%` on `name_key`; no caching layer.
- **Trigger (each step only when a measurement shows the need):** map > 3 s → load by map extent and/or server-side
  clustering; search > 2 s → Oracle Text index; dashboard slow → output cache for a short time; nearby slow → spatial
  index (Q5); CPU-bound → bigger server, then a second one (Q1).

### Q9 — How are responsibilities separated and direct dependencies between components reduced?
- **How:** back end in projects with a fixed direction **Api → Application ← Data** (1.2): controllers only HTTP,
  services all business rules, repositories and ports all I/O; `Application` references no web, database, image or
  geometry library; `Program.cs` is the only wiring point. Front end: feature folders that never import each other,
  one API layer, one map module, design-system components without business logic (1.3). The topology choices are
  separate decisions (section 2).
- **Current limit:** one solution and one process; the layering is enforced by project references and review, not by
  an architecture-test tool.
- **Trigger:** a forbidden reference found in review twice → add an automated architecture test (e.g. a small xUnit test
  over assembly references; no new library needed).

### Q10 — How can Components and Services be reused?
- **How:** **UI:** 37 design-system components (design-system.md) with typed props and tokens, reused by every screen
  and by any new Feature; the map module reused by list-to-map, details mini-map and the location picker. **Server:**
  `TextRules` (keys for usernames, categories, Arabic search BR-23) shared by create, edit and search; `RiyadhDate`,
  `Haversine`, `IBoundary`, `IImageStore` reused wherever needed; the error envelope and message IDs shared by all
  endpoints; API types shared by all front-end features.
- **Current limit:** components live inside this repository (not a published package); no shared library with the
  organization's other apps.
- **Trigger:** another organization app wants the same components or rules → extract them into a package (npm / NuGet)
  with its own version (new ADR).

### Q11 — How is maintenance, testing and fixing problems kept easy?
- **How:** one repository (ADR-12); TypeScript strict and C# nullable with warnings as errors; formatting and
  vulnerability checks in CI; tests at the lowest useful level (mocked service tests for rules, repository/API tests on
  both databases, few E2E, visual comparison with human review); every bug gets a regression test (qa-testing);
  technical and security logs with request IDs (8.2); ADRs with revisit triggers; traceability Feature → REQ → API →
  task → TC; one-command build and a reviewer package proved on a clean machine (ADR-09).
- **Current limit:** no central monitoring or alerting (logs are files); one developer's knowledge in the first version.
- **Trigger:** production go-live → connect logs to the organization's monitoring (TQ-07 / Phase 06 notes); more than
  one maintainer → code-review rule in the repository (branch protection).

### Q12 — What are the limits of the current architecture, and what conditions require evolving it?

| Limit (now) | Why it is acceptable now | Condition that requires evolving | Next step |
|---|---|---|---|
| One app server, one process | Initial volume; no availability target | BO availability target; CPU/memory > 70 % at peak; NFR-06 missed under real use | Second server (shared keys + images) behind the proxy |
| One deployable app | One team, one release | A part needs its own team, release or scaling | Split that part out (new ADR) |
| Map loads all matching markers | Measured with 10,000 (Phase 05) | > ~50,000 active assets or map > 3 s | Load by extent / server clustering |
| Nearby in C# with bounding box | A handful of candidates per check | Nearby check > 100 ms | Oracle spatial index |
| `LIKE` search | 10,000 rows | Search > 2 s | Oracle Text |
| Images on local disk | One server | Second server; disk > 80 % | Shared storage / BLOB / object storage |
| Two roles | Approved scope | Change Request for roles or finer rights | Policy-based permissions |
| No audit trail | Out of scope (D-05) | BO requests one (Change Request) | Audit table + retention |
| SQLite only for dev/demo | Oracle tests in T-34 before go-live | Frequent provider differences | Oracle Database Free for developers |
| Map engine needs WebGL2 (ArcGIS, if chosen) | Latest browsers (NFR-01) | Field phones fail (Phase 05) | Switch implementation behind the map interface |
| Free ArcGIS account / OSM tiles | Dev/demo only | Go-live | Organization's licence (TQ-13) |
| .NET 10 support to 2028-11-14 | Two years left | Six months before the end | Next LTS |
| File logs only | Delivery and demo | Go-live | Organization's monitoring |

**What is deliberately not built now** (would be over-engineering for the approved scope): microservices, message
queues, caching layers, a generic repository / CQRS framework, multi-tenant support, a spatial database column, a second
map engine, a second deployment package, an audit trail, API versioning.

---

## 12. Risks and mitigations

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| R-01 | Native parts (SQLite engine, SkiaSharp) missing on a machine | Cannot build/run | NuGet native assets; T-01 proves build and tests on Windows and Linux CI |
| R-02 | No production map licence (TQ-13 not answered by go-live) | Map unusable in production | Free account limited to dev/demo; OSM / organization tile service by configuration; Leaflet fallback |
| R-03 | Esri key copied from the browser | Cost / misuse | Key restricted to referrers and privileges; not shipped in the reviewer zip (P-13) |
| R-04 | Boundary polygon refuses valid coastal / island points | Valid asset refused | Full-detail polygon; test points incl. Farasan, Jeddah corniche; TQ-02 |
| R-05 | **2-day time box exceeded** — Oracle path (+3–4 h), ArcGIS SDK learning, TypeScript setup, repositories (+0.5 h) | Late delivery | **Step 3 re-plan with scope options for the BO** (D-45); cut list |
| R-06 | ArcGIS SDK heavy on low-end phones (WebGL2, memory, E7) | NFR-06 missed on mobile | Lazy map module; measured in Phase 05; Leaflet fallback trigger |
| R-07 | Two Admins edit the same asset | Earlier change lost | DQ-11 default sent to the BO (last save wins) |
| R-08 | CSP blocks or weakens because of SDK needs (E11) | Blank map or weaker CSP | Checked in T-20 before CSP is fixed; exception only with user approval. **T-20 result (D-81): one exception, `'wasm-unsafe-eval'`, approved by the user; any further exception → ask** |
| R-09 | Data loss (SQLite demo file; production images folder) | Data loss | Backup command; production: Oracle backup + `DataDir` together |
| R-10 | Organization's stack differs from the plan | Rework | Happened once (TQ-09), handled before code; context.md lists remaining unknowns |
| R-11 | No login lockout until TQ-05 | Password guessing | Slow hashing; failures logged; lockout ready to add |
| R-12 | Disk use by images (10,000 × ≤ 5 MB) | Disk full | Re-encoding; disk size in release notes |
| R-13 | Personal data outside the organization's control | PDPL | Own server in Saudi Arabia (TQ-07); browser sends no user data to map hosts beyond normal tile requests |
| R-14 | Large phone photos on slow networks | Slow saves | Pre-upload when picked |
| R-15 | Organization insists on .NET 8 | No security fixes | .NET 10 decided (D-46); .NET 8 risk accepted in writing if ever required |
| R-16 | IIS upload limit / folder rights | Production-only errors | `web.config` limit; rights in release notes; smoke check after deploy |
| R-17 | **SQLite and Oracle behave differently** (types, empty strings, locking) | Bugs only in production | Same tests on Oracle in T-34 before go-live (ADR-08); provider-differences table (4.3); no Oracle claim before T-34 |
| R-18 | Reviewer cannot start the package | No review | START-HERE, clean-machine check |
| R-19 | Demo passwords published | Exposure | Loopback-only demo mode |
| R-20 | **No Oracle database reachable from CI** (TQ-15; image UNVERIFIED) | T-34 cannot pass; go-live on Oracle waits | Raised at T-34; reported as blocked, never skipped; organization test schema as alternative |
| R-21 | Two migration sets drift | Oracle deploy fails | CI check for pending model changes per provider; script artefact reviewed by the DBA |
| R-22 | Network unknown (TQ-14): field staff cannot reach the app, or browsers cannot reach Esri | Map or app unusable in the field | ADR-14 rules; map basemap configurable (organization's ArcGIS Enterprise / internal tiles) |

---

## 13. Points for review

Business-facing points (for the BO in the joint review) keep their IDs from v0.6: **P-01** asset number `GA-000001` ·
**P-02** partial search by number · **P-03** English category names ignore case · **P-04** trimming, blank = missing ·
**P-05** username ≤ 50, password ≤ 128 · **P-06** boundary on the server only · **P-07** pre-upload · **P-08** concurrent
edits (now DQ-11) · **P-09** role change at next request (TQ-03) · **P-10** MSG-40 (done, D-51) · **P-12** 5 MB =
5,242,880 bytes.

Technical choices for the **user / manager** (v1.0 → decided in v1.1):

| # | Point | Decision |
|---|---|---|
| P-13 | Reviewer package basemap | **D-61:** T-20 (first task after setup) checks ArcGIS + OSM without a key; yes → ArcGIS, no → Leaflet; never a key in a package |
| P-14 | Leaflet fallback | **D-61:** only one engine is built |
| P-15 | Oracle tests on every PR or nightly | **Decided (D-67):** Oracle work deferred to T-34 (after delivery) |
| P-16 | Project split | Accepted with the architecture (D-58) |
| P-17 | No global state / data-fetching library | Accepted with ADR-10 (D-46) |
| P-18 | Topology | **D-59, D-60** |
| P-19 | 12 scalability questions | **D-62:** the manager's exact questions, answered in section 11 |

---|---|---|---|
| P-13 | Reviewer package basemap | OSM via `WebTileLayer` (no personal Esri key shipped); Esri basemap only in development | ADR-02 |
| P-14 | Leaflet fallback built now or only when triggered | Only when triggered (~3 h estimate) — keeps the time box | ADR-02 |
| P-15 | Oracle tests on every pull request or nightly | Decided: Oracle job deferred to T-34 (D-67); then every PR, nightly if > 10 min | ADR-08 |
| P-16 | Project split (Api / Application / Data / two migration projects) | As in section 3 — enforces dependency direction at low cost | 1.2 |
| P-17 | No global state library, no data-fetching library | As in 1.3 | ADR-10 |
| P-18 | Repository topology, deployment, network | ADR-12, ADR-13, ADR-14 recommendations | section 2 |
| P-19 | 12 scalability questions = skill step 2.4 list | Confirm, or give the manager's exact list | section 11 |

---

## 14. Quality checklist (Step 2)

| Check | Result |
|---|---|
| Architecture explained, not only named (layers, rules, data access, dependencies, testing, adding, replacing) | ✅ 1.2, 1.3 |
| Four topology choices separate | ✅ section 2, ADR-12 / ADR-01 / ADR-13 / ADR-14 |
| Data model as EF Core entities incl. provider differences | ✅ section 4 |
| API per Feature; every REQ covered | ✅ section 5 (27/27, matrix) |
| Every BR has a service-level place of enforcement | ✅ 23/23 (section 6) |
| Logging: technical / security vs audit trail | ✅ 8.2 |
| Scalability section: growth, extension, limits, triggers | ✅ section 11 |
| Facts verified or marked UNVERIFIED | ✅ UNVERIFIED: Oracle `double`/`DateOnly` mapping, SDK CSP, OpenAPI built-in, next LTS date (none drives a decision) |
| No business rule changed or invented | ✅ DQ-11 handled as a BO question with defaults; new P-13 … P-19 are technical |
| Nothing over-engineered for the time box | ⚠️ Oracle path, ArcGIS SDK and repositories add effort — Step 3 re-plan (R-05) |
