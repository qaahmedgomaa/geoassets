# ADR-11 — Database: SQLite for development/demo; Oracle as the production target (tested only in T-34)

| Item | Value |
|---|---|
| Status | **Decided by the user (2026-12-13, D-46; Oracle work deferred to T-34 by D-67)** — approved in the joint approval, 2026-12-13 (D-80) |
| Date | 2026-12-13 (revision 1; the database part of ADR-01 rev 3 moved here) |
| Decided by | User (technical decision), 2026-12-13 |
| Serves | NFR-05, NFR-06, NFR-07, NFR-08; BR-01, BR-04, BR-11, BR-15, BR-16, BR-18, BR-21, BR-22, BR-23 |
| Related | `context.md`; ADR-01, ADR-03 (boundary), ADR-04 (nearby), ADR-08 (tests), ADR-09, ADR-13; TQ-15 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| — | 2026-12-10 | (in ADR-01 rev 3) SQLite for the assignment; Oracle later "by provider change"; Oracle NTS spatial package noted as "preview". |
| **1** | **2026-12-13** | Own ADR. **User decision D-46: SQLite for development/demo, Oracle for production, automated tests on both.** Studied on 9 criteria plus volume, concurrency, spatial support, integrity, maintenance, licences, dev/test setup, backup/restore and team skills. **Correction:** Oracle's EF Core spatial package (`Oracle.EntityFrameworkCore.NetTopologySuite`) is **no longer preview** — first production release 10.23.26200, April 2026 (checked today). Decision on spatial storage made with this fact (below). Oracle migrations are now **part of the build**, not "later". |
| **2** | **2026-12-13** | **D-67 / D-70:** the Oracle migration set and the Oracle test run move to **T-34** (after delivery, before go-live). Status wording: "designed to allow Oracle" until T-34 passes; "implemented and tested on Oracle" only after. |

> **Oracle status (manager review 3, D-70): designed to allow Oracle — NOT yet implemented or tested on Oracle.**
> The design avoids SQLite-only features and keeps every query provider-independent. The Oracle migration set and the
> Oracle test run are task **T-34** (after delivery, D-67). Until T-34 passes, no document, release note or report may
> say that GeoAssets supports, runs on or was tested on Oracle. Statements below about Oracle describe the **design and
> the plan**, not a proven capability.


## Context (from `context.md`)
- The organization runs **Oracle** with **EF Core migrations** (DT-1); version and edition UNKNOWN (TQ-15).
- Initial volume: **50 user accounts, 10,000 assets** (NFR-05). No growth figure and no concurrent-users figure exist.
- Location is a point (latitude, longitude); rules need **point-in-polygon** (BR-16, Saudi Arabia) and **distance ≤ 10 m**
  between points of the same category (BR-07, BR-08, BR-21).
- Reviewers must run the app from a clean environment without installing a database (Phase 06, ADR-09).
- Time box: 2 working days (D-45).

## Verified facts (checked 2026-12-13)

| # | Fact | Source |
|---|---|---|
| F1 | SQLite: "works great as the database engine for most low to medium traffic websites"; "supports an unlimited number of simultaneous readers, but it will only allow **one writer at any instant**"; use client/server "if the website is write-intensive or is so busy that it requires multiple servers", or when "many client programs [send] SQL to the same database over a network". | [sqlite.org/whentouse](https://www.sqlite.org/whentouse.html) (page dated 2025-05-31) |
| F2 | SQLite is **public domain**; usable "for any purpose, commercial or non-commercial". | [sqlite.org/copyright](https://www.sqlite.org/copyright.html) |
| F3 | `Oracle.EntityFrameworkCore` 10.23.26400 (2026-10-20), target net10.0; supports EF Core **8, 9, 10**; **Oracle DB 19c onwards**. Licence: **Oracle Free Distribution, Hosting, and Use Terms and Conditions** v1.0 (free; not an OSI open-source licence). | [NuGet](https://www.nuget.org/packages/Oracle.EntityFrameworkCore), [licence](https://www.nuget.org/packages/Oracle.EntityFrameworkCore/10.23.26400/License), [EF Core providers](https://learn.microsoft.com/en-us/ef/core/providers/) |
| F4 | **Spatial on Oracle — yes, supported.** `Oracle.EntityFrameworkCore.NetTopologySuite` 10.23.26200 (2026-04-06): release notes "**First production release**" (only earlier version: 10.23.26000-Preview.1). "Starting with Oracle EF Core 10, Oracle database `SDO_GEOMETRY` spatial data types can be accessed and mapped using the Oracle EF Core NTS library." Point, LineString, Polygon, Multi*, GeometryCollection. LINQ translated to Oracle SQL: `Distance` → `SDO_GEOM.SDO_DISTANCE`, `IsWithinDistance` → `SDO_WITHIN_DISTANCE`, `Covers` → `SDO_RELATE`. Requires EF Core 10. Known limitations: M/ZM values dropped; some GeometryCollection / aggregate cases on 19c. | [NuGet NTS package](https://www.nuget.org/packages/Oracle.EntityFrameworkCore.NetTopologySuite), [Oracle: Spatial Data and NetTopologySuite](https://docs.oracle.com/en/database/oracle/oracle-database/26/odpnt/SpatialDataandNetTopologySuite.html), [EF Core spatial](https://learn.microsoft.com/en-us/ef/core/modeling/spatial) |
| F5 | Whether Oracle's `SDO_*` spatial functions need a separately licensed option on the organization's edition | **UNVERIFIED** (the Oracle page does not say) → TQ-15 |
| F6 | Spatial on SQLite needs the native **`mod_spatialite`** library: "On Windows … distributed as a NuGet package dependency. Other platforms need to install it separately." Warning: do not use `Microsoft.EntityFrameworkCore.Sqlite` / `Microsoft.Data.Sqlite` with SpatiaLite on macOS and Linux (use the `.Core` packages + system SQLite). | [EF Core SQLite spatial](https://learn.microsoft.com/en-us/ef/core/providers/sqlite/spatial) |
| F7 | EF Core migrations are provider-specific: "maintaining multiple sets of migrations — one for each provider — and adding a migration to each for every model change"; with one `DbContext` type this "requires moving the migrations into a separate assembly". | [Migrations with multiple providers](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/providers) |
| F8 | Microsoft: "We recommend that developers have good test coverage of their application running against their **actual production database system**." "Testing against SQLite does not guarantee the same results as against SQL Server, or any other database." The in-memory provider is "highly discouraged". | [Choosing a testing strategy](https://learn.microsoft.com/en-us/ef/core/testing/choosing-a-testing-strategy) |
| F9 | Oracle Database Free resource limits (CPU, RAM, user data), terms, and the official container image name | **UNVERIFIED** — oracle.com/database/free returned HTTP 403, container registry failed (2026-12-13). Must not drive a decision → TQ-15 |

## Study

### Data volume now and later
- **Now:** 10,000 assets × about 0.5 KB per row + 50 users + categories + sessions ≈ **a few MB** of table data
  (estimate from the column list in technical-spec section 4; measured with `seed-10k` in Phase 05). Images are files on
  disk, not in the database (ADR-06).
- **Later:** no growth figure exists (NFR-05 says "initial"). Both databases hold far more than 10,000 rows (SQLite's
  limit is 281 TB, F1). Volume is **not** what separates them; **concurrency and operations** do.

### Performance and concurrency
- Reads: every list/map/dashboard query uses an index (technical-spec 4.4); tens of ms on 10,000 rows on either database.
- Writes: only Admins write (asset add/edit, users, categories). **SQLite allows one writer at a time** (F1) — writes
  wait briefly, which is fine for 50 accounts in one process, but SQLite cannot be shared by **several app servers**.
- **Oracle** allows many concurrent writers with row locks and runs on its own server, so GeoAssets can later run on
  more than one IIS server (ADR-13).
- Business transactions that must not interleave (asset number counter BR-01, last active Admin BR-18) use the
  **same code on both**: an `UPDATE … SET value = value + 1` on the counter row and a locking read inside one transaction.
  On SQLite the write lock serializes them; on Oracle the row lock is designed to do the same. The SQLite path is
  tested in this delivery (TC-32, TC-17); the Oracle path is tested only in T-34.

### Spatial support — how locations are stored and checked
- Oracle supports spatial types through EF Core + NTS in production (F4). SQLite needs SpatiaLite, a native library that
  is easy on Windows but must be installed separately on Linux CI and carries package-choice pitfalls (F6).
- The rules need only **one point per asset**, **one fixed polygon** (Saudi Arabia, ~1 ms in memory, ADR-03) and a
  **10 m distance within one category** among ≤ 10,000 rows (ADR-04). None needs a spatial index.
- **Decision for this version:** store the location as **two numeric columns** (`latitude`, `longitude`, WGS 84,
  6 decimals) on **both** databases. The boundary check uses **NetTopologySuite in memory** (ADR-03); the nearby check
  uses an **indexed bounding-box query + exact haversine** in C# (ADR-04). Same code on both; results proven on SQLite now and on Oracle in T-34;
  no SpatiaLite, no `SDO_GEOMETRY`, no dependency on F5.
- **Prepared path** (revisit triggers): add a `location` geometry column (`SDO_GEOMETRY` via the Oracle NTS package) on
  Oracle when spatial queries are needed (area search, large radius search, joins with the organization's GIS layers).

### Integrity
- Both enforce primary keys, foreign keys (`ON DELETE RESTRICT` for BR-11), unique indexes (BR-01, BR-15, BR-22) and
  check constraints (status, role, latitude/longitude range). Foreign keys are switched on explicitly for SQLite.
- Differences handled in the design (not left to chance): text comparison (SQLite is case-sensitive by default, F8) →
  **normalized key columns** (`username_key`, `name_*_key`, `name_key`) with plain unique indexes; Oracle treats an
  empty string as NULL (well-known Oracle behaviour; **guarded anyway**: optional text is stored as NULL when empty);
  SQLite filtered index → normal composite index on Oracle; identifiers ≤ 30 characters.
- These points are proven on Oracle only when T-34 runs the same tests there (TC-17 uniqueness, TC-32 concurrency,
  BR-11 delete refusal); until then they are design intentions.

### Maintenance
- SQLite: one file + WAL; `backup` command; no server to patch. Dev/demo only.
- Oracle: managed by the organization's DBA with its usual tools; schema changes as **reviewed SQL scripts** generated
  from the Oracle migration set (`dotnet ef migrations script --idempotent`).
- Two migration sets must stay in step (F7): **CI fails** if a model change lacks a migration for either provider.

### Licences
- SQLite: public domain (F2). `Microsoft.EntityFrameworkCore.Sqlite`: MIT.
- `Oracle.EntityFrameworkCore` / ODP.NET Core: Oracle Free Distribution, Hosting, and Use Terms (F3) — free, not OSI
  (licence point L-05, now **active**, not "later").
- Oracle Database production licence: the organization's (edition UNKNOWN, TQ-15). Oracle Database Free for CI: terms
  UNVERIFIED (F9).

### Development and test setup
- **Developers and reviewers:** SQLite — nothing to install (ADR-09).
- **CI (GitHub Actions):** in this delivery, unit + repository + API tests run on **SQLite** on every push. **T-34 (after
  delivery)** adds the job that runs the **same repository and API tests on Oracle**:
  - default: **Oracle Database Free** as a CI service container on the Linux runner (Docker exists on GitHub's runners;
    the organization's "no Docker" applies to its servers). Image name and limits UNVERIFIED (F9) → confirmed at T-02.
  - alternative: a test schema on the organization's Oracle server, if it can be reached from CI (TQ-15).
- If no Oracle database can be reached in T-34, the Oracle job is marked **blocked** (not silently skipped) and go-live
  on Oracle waits for it.

### Backup and restore
- SQLite (demo): `backup` command (SQLite online backup) + `images/` + `keys/`; restore = stop app, copy back.
- Oracle (production): the organization's Oracle backup (DBA) **plus** the `images/` folder and Data Protection keys
  on the app server, at the same time (release notes, Phase 06). Restore test = Phase 06 checklist item.

### Team skills
- The organization uses Oracle + EF Core migrations daily (DT-1). SQLite needs no skill beyond EF Core.

## Options

| Criterion | **A. SQLite dev/demo + Oracle production, tests on both** | B. SQLite everywhere (rev 3 "Oracle later") | C. Oracle everywhere (dev, demo, tests) | D. SQL Server / PostgreSQL |
|---|---|---|---|---|
| 1. Fit to Features | High | High for 10,000 assets | High | High |
| 2. Organization's technologies | **High** in production (Oracle) | Low in production | **Highest** | Low (not used) |
| 3. Team skills | High | Medium | High | Low |
| 4. Development and maintenance | Two migration sets to keep in step (CI check) | One set; Oracle move becomes a project later | One set; every developer needs Oracle | — |
| 5. Security and performance | Oracle: server security, many writers | One writer; file on the web server | Good | Good |
| 6. Scalability | **Oracle allows several app servers** | One app server only | Same as A | Good |
| 7. Licence / cost | SQLite free; Oracle provider free terms; Oracle DB owned | Free | Oracle for every developer and reviewer | New licences / skills |
| 8. Testing and delivery | Reviewer: nothing to install; CI tests both (F8) | Simplest, but production DB never tested | **Reviewer must install Oracle** — fails "clean environment" simplicity | — |
| 9. Product continuity | Both long-lived | — | — | — |
| Effort in 2 days | **+ about 3–4 h** (Oracle migrations, CI Oracle job, fixing differences) — re-plan in Step 3 | Lowest | Highest setup risk | — |

## Decision
**User decision (2026-12-13, D-46): Option A.**
- **EF Core 10**, one `GeoAssetsDbContext`; provider chosen by configuration `Database:Provider = Sqlite | Oracle`.
- **Two migration assemblies:** `GeoAssets.Migrations.Sqlite` now; `GeoAssets.Migrations.Oracle` is created in T-34 (F7).
  From T-34 on, every model change adds a migration to both and CI checks that neither has pending model changes.
- SQLite: applied automatically at start (dev/demo). Oracle: **never automatically** — the idempotent SQL script is
  generated in CI as a build artefact for the DBA.
- **Locations:** two numeric columns, checks in the service layer (above). No spatial column in this version.
- **Tests:** all repository and API tests are written provider-independent; they run on SQLite in this delivery and
  on Oracle from T-34 (ADR-08).

### Reasons (user)
1. Production on the organization's own database (Oracle), which its team operates.
2. Development, demo and review stay simple (SQLite file, nothing to install).
3. Microsoft recommends testing against the production database (F8): running the tests on Oracle finds provider
   differences **before** go-live, not after.

## Consequences
- About **+3–4 h** in the plan (Step 3 re-plan, time box D-45): second migration set, Oracle CI job, type differences.
- Oracle access for CI is a dependency (TQ-15); if unavailable, the BO/user is told at T-02.
- `double` mapping on Oracle (`BINARY_DOUBLE` or `NUMBER`) — **UNVERIFIED**; the column type is set explicitly if the
  Oracle test run shows a difference.
- L-05 (Oracle provider terms) moves from "later" to "now" in the licence table.

## Revisit triggers
| Trigger | Then |
|---|---|
| Spatial queries needed (search in an area, radius search across categories, map layers from the organization's GIS) | Add `SDO_GEOMETRY` column with the Oracle NTS package (F4); keep lat/lng; check F5 licence |
| Assets grow far beyond 10,000 with slow nearby checks (measured, NFR-06) | Spatial index on Oracle (`SDO_WITHIN_DISTANCE`) |
| Keeping two migration sets costs more than it saves (frequent drift) | Developers use Oracle Database Free locally; SQLite kept only for the reviewer demo |
| Organization's Oracle is older than 19c | Provider not supported (F3) → new decision |

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| Microsoft.EntityFrameworkCore.Sqlite, Microsoft.Data.Sqlite | SQLite provider | MIT |
| SQLitePCLRaw bundle | Native SQLite | Apache-2.0 (SQLite public domain, F2) |
| **Oracle.EntityFrameworkCore 10.23.x** | Oracle provider | Oracle Free Distribution, Hosting, and Use Terms v1.0 (F3) |
| Oracle.EntityFrameworkCore.NetTopologySuite | **Not used now** (revisit trigger) | same terms |
| Oracle Database Free (CI only) | Test database | **UNVERIFIED** terms (F9) |
