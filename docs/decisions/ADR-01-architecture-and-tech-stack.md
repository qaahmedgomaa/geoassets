# ADR-01 — Overall architecture and tech stack

| Item | Value |
|---|---|
| Status | **Accepted (pending joint Business Owner review)** — revision 3 proposed. **Superseded on stack points by the user's decision of 2026-12-13 (decisions-log D-46: .NET 10 LTS, React + TypeScript, SQLite for dev/demo and Oracle for production with tests on both); revision 4 follows in the next batch.** |
| Date | 2026-12-10 (revision 3 — corrected input: the organization's back end is ASP.NET Core, not Node.js) |
| Serves | All REQs; NFR-01, NFR-03, NFR-05, NFR-06, NFR-07, NFR-08; DR-17 |
| Related | ADR-02 (map), ADR-03 … ADR-09, TQ-01, TQ-09 (answered), TQ-12 (new) |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | First proposal: Django + DRF + plain JS + SQLite. |
| 2 | 2026-12-10 | New input: the organization uses **React**, **Node.js** and **Esri / ArcGIS**. Criterion "alignment with the organization's stack, skills and maintenance" added. Decision: React + Node.js LTS + Fastify + SQLite (Knex). Accepted by the user as written. |
| 3 | 2026-12-10 | **Correction of the rev 2 input.** TQ-09 was answered by a back-end developer of the organization (from its "Emana" repository): the back end is **ASP.NET Core 8 Web API (C#)**, **Oracle** with **EF Core 8 migrations**, **JWT** auth (7-day tokens), ArcGIS integration (an `esriToken` per user), tests with **xUnit + EF Core InMemory / SQLite + coverlet**, **Postman** collections, **Jenkins → IIS on Windows**, **no Docker**. Front ends are React. **The earlier input "the back end is Node.js" was wrong.** Options re-evaluated (A / B / C below). Decision: **option A**. New finding: **.NET 8 is out of support since 2026-11-10** → TQ-12. |

## Context
- About 2 working days of implementation (with AI). 50 users, 10,000 assets, one organization.
- Needs: login and sessions, two roles enforced **on the server** (NFR-07, DR-17), forms with validation, image upload,
  a map, bilingual UI with RTL, and API tests that call Admin actions as Viewer and without login (DR-17).
- The Phase 02 prototype already has every screen, state and message (MSG-01 … MSG-39, AR/EN).
- **Organization's stack (corrected, TQ-09):** React front ends; ASP.NET Core 8 Web API in C#; Oracle with EF Core
  migrations; JWT; ArcGIS; xUnit; Postman; Jenkins builds deploying to IIS on Windows; no Docker.
  The team that maintains GeoAssets after the assignment knows **this** stack, not Node.js.
- **.NET support status (checked 2026-12-10 at the source):** .NET 8 (LTS) and .NET 9 reached **end of support on
  2026-11-10**. **.NET 10 is the current LTS** (supported until 2028-11-14); .NET 11 is STS. An out-of-support runtime
  gets no security fixes (NFR-07). → **TQ-12**.
- **Oracle EF Core provider (checked 2026-12-10):** `Oracle.EntityFrameworkCore` 10.23.26xxx supports EF Core 8, 9 and
  10 with Oracle Database 19c or later. Its licence is the *Oracle Free Distribution, Hosting, and Use Terms and
  Conditions* (free, but not an OSI open-source licence). Its NetTopologySuite spatial package is still preview
  (not needed: ADR-03 does the boundary check in memory).

## Options

Criteria: fit, simplicity, licence/cost, effort for 2 days, risk, and **alignment with the organization's stack, skills
and maintenance**.

| Criterion | **A. React (Vite) + ASP.NET Core Web API + EF Core with SQLite for the assignment (Oracle-ready by provider change)** | B. React (Vite) + Node.js + Fastify + SQLite *(rev 2 choice)* | C. React (Vite) + ASP.NET Core Web API + EF Core with **Oracle from day one** |
|---|---|---|---|
| Alignment with org stack, skills, maintenance | **High**: same front end, same back-end framework, language, ORM and test tool (xUnit) as the organization's apps; database differs only for the assignment | **Low** (after the correction): a runtime and framework the organization does not use for back ends | **Highest**: identical to existing apps |
| Fit to requirements | High: cookie authentication, antiforgery, authorization policies, request size limits, rate limiting, response compression and static files are **built into ASP.NET Core**; `WebApplicationFactory` for API tests | High (shown in rev 2) | High |
| Simplicity | One process (Kestrel / IIS) serves the API, the built React files and protected images; SQLite = one file, no database server | One Node process | Needs an Oracle database (Oracle XE / Free on the dev machine, or a schema on the organization's server), a client configuration and a test-database strategy |
| "Runs from a clean setup" (Phase 06) | Reviewer needs the .NET SDK + Node LTS (for the React build); no database install | Node LTS only | Reviewer also needs an Oracle database and credentials |
| Licence / cost | All free: .NET / ASP.NET Core / EF Core MIT; SQLite public domain; Microsoft.Data.Sqlite MIT | All free (MIT) | EF Core MIT; Oracle provider under Oracle's free-use terms (not OSI); Oracle Database Free / XE free with limits; a production Oracle licence is the organization's |
| Effort for 2 days | Medium: about **+1.5 h** over rev 2 (setup, ticket store, security headers without a helmet-like package, image code) — see `tasks.md` | Medium (rev 2 plan, ≈ 23 h) | **High**: + about 3–5 h (Oracle install, connection, migrations, a test database per test run is slower than SQLite files) and higher setup risk |
| Risk | Low-medium: later move to Oracle needs new migrations and a short list of differences (below) | High **maintenance** risk: a Node back end the team would not maintain | Medium-high for the time box; depends on database access the assignment may not have |

### Database portability in option A (what "Oracle-ready" means)
- Entities, relationships and LINQ queries are written once and are provider-neutral; the provider is chosen in one
  place (`UseSqlite(...)` → `UseOracle(...)`) from configuration.
- **EF Core migrations are provider-specific:** the SQLite migrations cannot run on Oracle. Moving to Oracle means
  generating an Oracle migration set (or a reviewed SQL script with `dotnet ef migrations script`), which the
  organization's DBA can review. Estimated at about half a day, outside this assignment.
- Kept portable on purpose (technical-spec section 2): normalized key columns for case-insensitive uniqueness (no
  collation tricks); no SQLite-only SQL; the asset-number counter uses an UPDATE + SELECT inside one transaction
  (works on both); empty optional text stored as NULL (Oracle treats `''` as NULL); names ≤ 30 characters for tables,
  columns and indexes.
- Known differences, listed for the later move: SQLite **filtered (partial) indexes** have no Oracle equivalent (a
  normal composite index is used there); date columns map to Oracle `DATE` / `TIMESTAMP`; `LIKE` escaping uses an
  explicit `ESCAPE` clause on both.
- **Oracle XE / Oracle Database Free (optional):** a developer who wants to try the Oracle path locally can install
  Oracle Database Free and switch the provider by configuration once Oracle migrations exist. Not required for the
  assignment, its tests or its review.

## Decision
**Option A — React single-page app (Vite, no SSR) + ASP.NET Core Web API (C#) + EF Core with SQLite for the
assignment; Oracle by provider change later.**

- **Front end:** unchanged from rev 2: React + Vite, JavaScript, React Router, no SSR, no state-management library,
  Leaflet used directly (ADR-02), react-i18next (ADR-07). Built files are served by the ASP.NET Core app.
- **Back end:** **ASP.NET Core Web API with controllers** (as in the organization's Web API projects), C#, nullable
  reference types on, warnings as errors. All role checks and business rules are enforced here (NFR-07, DR-17).
- **.NET version — TQ-12:** the organization's apps use .NET 8, which is **out of support since 2026-11-10**.
  **Recommended: .NET 10 LTS** (supported until 2028-11-14) with EF Core 10, which the Oracle provider also supports.
  The design and code are the same for both versions; only `global.json`, `TargetFramework` and package versions
  differ. TQ-01 asks to install the .NET 8 SDK as instructed; if TQ-12 is answered with .NET 10, the .NET 10 SDK is
  installed instead. **Until TQ-12 is answered, documents say "the .NET LTS line chosen in TQ-12".**
- **Database:** SQLite file (WAL mode) through **EF Core** with `Microsoft.EntityFrameworkCore.Sqlite`; schema created
  by EF Core migrations; portable design as above.
- **Authentication:** **server-side cookie sessions, not 7-day JWT** — the approved rules need immediate end of access
  on deactivation (DQ-06) and a 30-minute idle timeout (DQ-07). Reasons and design: ADR-05.
- **Shape:** one ASP.NET Core process (Kestrel locally; IIS in-process with the ASP.NET Core Hosting Bundle for the
  organization, ADR-09) serves `/api`, the built React app and the protected images. No microservices, no queue,
  no separate front-end server in production.

### Why not B (Node.js / Fastify, rev 2)
Rev 2 was chosen only for alignment, and that alignment was based on wrong input. With the corrected input, a Node back
end would be the organization's only one: other skills, another runtime to patch and other security follow-up — the
same reason Django was dropped in rev 2. B's design work is not lost: the API paths, data model, business-rule
enforcement, message IDs and test cases in the technical spec are framework-neutral and stay unchanged.

### Why not C (Oracle from day one)
C is the closest match, but for this assignment it adds a database server to install and run, credentials, slower and
more complex test databases, and a harder "runs from a clean setup" check for reviewers, for no requirement gain
(50 users, 10,000 assets). A keeps the same entities and queries, so the move to Oracle stays a planned, bounded step
(new migrations + configuration) when the organization hosts the system (TQ-07).

### Alignment with the organization's stack after rev 3
| Organization uses | GeoAssets | Note |
|---|---|---|
| React front end | Same | — |
| ASP.NET Core Web API, C# | Same | .NET line per TQ-12 |
| Oracle + EF Core migrations | EF Core migrations, **SQLite** for the assignment | Oracle-ready (see above) |
| JWT, 7-day tokens | **Cookie sessions** | Needed by DQ-06 / DQ-07 (ADR-05) |
| ArcGIS, `esriToken` per user | Leaflet + configurable basemap; Esri by configuration (ADR-02) | TQ-08 may be answered with the organization's token approach |
| xUnit + EF Core InMemory / SQLite + coverlet | xUnit + **SQLite** (not InMemory) + coverlet | InMemory ignores constraints and transactions (ADR-08) |
| Postman collections | Optional collection for exploratory API checks | Not part of the test gate (ADR-08) |
| Jenkins → IIS on Windows, no Docker | IIS deployment and Jenkins steps documented; GitHub Actions for this repository; no Docker | ADR-09 |

## Reasons
- Matches the stack the organization's developers build, test, deploy and maintain (main criterion after the correction).
- Everything the security design needs is built into ASP.NET Core (cookie authentication, antiforgery, authorization
  policies, rate limiting, data protection), so fewer third-party packages than rev 2.
- SQLite keeps the 2-day build and the clean-setup check simple; EF Core keeps the Oracle path open.

## Consequences
- Development machine needs the **.NET SDK** (version per TQ-12) **and Node.js LTS** (React build, Vitest, Playwright) — TQ-01.
- Every Node-specific item of rev 2 is replaced (ADR-03, ADR-05, ADR-06, ADR-08, ADR-09, technical spec, task plan).
  Business rules, API paths, MSG IDs and test case IDs are unchanged.
- Estimate rises by about 1.5 h (≈ 24.5 h, `tasks.md`); TQ-10 stays open for the manager.
- If .NET 8 is required by the organization (TQ-12), the risk "runtime without security fixes" is recorded and accepted
  by the organization, not by the project.
- Server messages stay **message IDs** + parameters; the front end shows the text (ADR-07).

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| .NET SDK / runtime, ASP.NET Core (LTS line per TQ-12) | Runtime, Web API, Kestrel | MIT |
| EF Core, Microsoft.EntityFrameworkCore.Sqlite, Microsoft.Data.Sqlite | ORM, migrations, SQLite provider | MIT |
| SQLitePCLRaw bundle (native SQLite, dependency of the provider) | SQLite engine binaries | Apache-2.0 (SQLite itself public domain) |
| dotnet-ef (local tool) | Create migrations | MIT |
| Oracle.EntityFrameworkCore (**later, not used now**) | Oracle provider | Oracle Free Distribution, Hosting, and Use Terms (not OSI) — L-05 |
| React, React DOM, React Router | UI, routing | MIT |
| Vite, @vitejs/plugin-react | Front-end dev server and build | MIT |
| Node.js LTS (build-time and test tools only) | React build, Vitest, Playwright | MIT |
