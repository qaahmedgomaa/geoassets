# ADR-01 — Back-end platform and application architecture

| Item | Value |
|---|---|
| Status | **Decided by the user (2026-12-13, D-46) — approved in the joint approval, 2026-12-13 (D-80)** |
| Date | 2026-12-13 (revision 4) |
| Decided by | User (technical decision), 2026-12-13 |
| Serves | All REQs; NFR-05, NFR-06, NFR-07, NFR-08; DR-17 |
| Related | `context.md`; ADR-10 (front end), ADR-11 (database), ADR-05, ADR-08, ADR-12 … ADR-14; TQ-09, TQ-12 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | First proposal: Django + DRF + plain JS + SQLite. |
| 2 | 2026-12-10 | New input "the organization uses React, Node.js, ArcGIS". Decision: React + Node.js LTS + Fastify + SQLite (Knex). |
| 3 | 2026-12-10 | Input corrected (TQ-09, DT-1): organization's back end is **ASP.NET Core 8 Web API**, Oracle + EF Core, JWT, xUnit, Jenkins → IIS. Decision: React + ASP.NET Core + EF Core with SQLite, Oracle later. Found: .NET 8 out of support → TQ-12. |
| **4** | **2026-12-13** | **User decision D-46.** This ADR now covers **only the back-end platform and the application architecture**. Front end moved to **ADR-10** (React + TypeScript), database to **ADR-11** (SQLite dev/demo, Oracle production, tests on both). **.NET 10 LTS** decided (TQ-12 closed). Support dates re-checked at the source. Options compared on the **9 criteria** of the solution-design skill. Architecture pattern changed from "Controller → Service → DbContext" to **Controller → Service → Repository** (interfaces), so business rules can be unit-tested with mocks and the same repositories run on SQLite and Oracle. |

## Context (from `context.md`)
- The organization builds **ASP.NET Core 8 Web API in C#**, EF Core, Oracle, xUnit, Jenkins → IIS, no Docker (DT-1).
- Approved needs: two roles enforced on the server (NFR-07, DR-17), sessions with immediate end on deactivation and a
  30-minute idle timeout (DQ-06, DQ-07), image upload, server-side boundary and nearby checks, bilingual messages.
- Scale: 50 user accounts and 10,000 assets as **initial volume** (NFR-05). Time box: 2 working days (D-45).

## Verified facts (checked 2026-12-13)
| Fact | Source |
|---|---|
| .NET 8 LTS: released 2023-11-14, **end of support 2026-11-10**. .NET 9 STS: end of support 2026-11-10. | [.NET support policy](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core), [lifecycle](https://learn.microsoft.com/en-us/lifecycle/products/microsoft-net-and-net-core) |
| **.NET 10 LTS**: released 2025-11-11, **end of support 2028-11-14**; latest patch 10.0.16 (2026-12-08). | same |
| .NET 11 STS: released 2026-11-10; end of support 2028-11-14 on the policy page (the lifecycle page gives no end date). | same |
| "LTS releases get free support and patches for three years. STS releases get free support and patches for two years." The last 6 months are a maintenance period with security fixes only. | same |
| Oracle EF Core provider supports **EF Core 8, 9, 10** (not 11). | [EF Core providers](https://learn.microsoft.com/en-us/ef/core/providers/) (2026-12-02) |
| .NET, ASP.NET Core, EF Core: MIT licence. | Re-checked when versions are pinned (T-01); well-known licence, last checked 2026-12-10 |

## Options

| # | Option |
|---|---|
| A | **.NET 10 LTS, ASP.NET Core Web API (controllers), EF Core 10** — the organization's framework, current LTS |
| B | **.NET 8, ASP.NET Core 8** — exactly the organization's current apps (Emana) |
| C | **.NET 11 STS, ASP.NET Core 11, EF Core 11** — newest release |
| D | **Node.js LTS + Fastify** (rev 2 choice) |

| Criterion | A. .NET 10 LTS | B. .NET 8 (organization's version) | C. .NET 11 STS | D. Node.js + Fastify |
|---|---|---|---|---|
| 1. Fit to the business and Features | High: cookie auth, antiforgery, authorization policies, request limits, rate limiting built in (F-01, F-02, F-05) | High (same features) | High | High |
| 2. Organization's technologies | **High**: same framework, language, ORM, tests, IIS | **Highest** (identical) | High, but EF Core 11 **not supported** by the Oracle provider | **Low**: not used for back ends |
| 3. Team skills | High (C#, ASP.NET Core; small version step) | Highest | High | Low |
| 4. Ease of development and maintenance | High; one LTS line for 3 years | High now, but must be upgraded immediately | Medium: STS, more frequent upgrades | Medium |
| 5. Security and performance | **Supported, gets security fixes** | **No security fixes since 2026-11-10** → conflicts with NFR-07 | Supported | Supported |
| 6. Scalability | Same for A–C: stateless request handling, can run more instances once the database is Oracle (ADR-11, ADR-13) | same | same | similar |
| 7. Operating and licence cost | Free (MIT); IIS needs the **.NET 10 Hosting Bundle** (Q-C5) | Free; Hosting Bundle 8 already installed (assumed, Q-C5) | Free; Hosting Bundle 11 | Free; Node on IIS is unusual for the organization |
| 8. Ease of testing and delivery | xUnit + `WebApplicationFactory`; self-contained publish for reviewers (ADR-09) | same | same | Different tool chain |
| 9. Product continuity | **To 2028-11-14** | **Ended** | To 2028-11-14 but STS and **blocked by Oracle provider** | Depends on Node LTS line |

## Decision
**User decision (2026-12-13, D-46): Option A — .NET 10 LTS, ASP.NET Core Web API with controllers, C#, EF Core 10.**

Application architecture (details and explanation: technical-spec section 1):
- **One deployable back end** (a layered monolith) serving `/api`, the built React app and protected images.
- **Layers:** `Controllers` (HTTP only) → `Services` (business rules BR-01 … BR-23) → `Repositories` (interfaces in the
  application layer, EF Core implementations in the data layer) → `DbContext` (SQLite or Oracle, ADR-11).
- **Dependency direction:** controllers depend on service interfaces; services depend on repository interfaces and
  small ports (`IClock` via `TimeProvider`, `IImageStore`, `IBoundary`); only the data layer knows EF Core.
- Nullable reference types on; warnings as errors; analyzers on.
- Pinned with `global.json` (SDK 10.0.x) and central package versions.

### Reasons (user)
1. Same framework and language as the organization's apps, so its developers can maintain GeoAssets.
2. **.NET 8 is out of support** — a new system must not start on a runtime without security fixes (NFR-07).
3. .NET 10 is the current LTS (to 2028-11-14) and EF Core 10 is supported by Oracle's provider; .NET 11 is not.

## Consequences
- Development machine and CI need the **.NET 10 SDK** (TQ-01 now reads ".NET 10 SDK"); IIS servers need the **.NET 10
  Hosting Bundle** (Q-C5).
- The organization's .NET 8 apps are out of support: told to the team in context.md (not a GeoAssets task).
- Repository interfaces add a small amount of code (one interface + one class per aggregate: users, sessions,
  categories, assets, counters) — about +0.5 h in the plan (Step 3).
- The Node.js and Django designs are gone; API paths, payloads, message IDs, rules and test cases are unchanged.

## Revisit triggers
- The organization **requires .NET 8** for GeoAssets → the organization accepts the support risk in writing (R-15).
- Oracle's provider supports EF Core 11+ and the organization moves to a newer LTS (.NET 12, expected Nov 2027 —
  UNVERIFIED, not checked) → upgrade before 2028-11-14.
- More than one team needs to deploy parts independently, or a part needs its own scaling → split a module out
  (technical-spec section 9).

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| .NET 10 SDK / runtime, ASP.NET Core 10 | Runtime, Web API, Kestrel | MIT |
| EF Core 10 (`Microsoft.EntityFrameworkCore`), `dotnet-ef` | ORM, migrations | MIT |
| Database providers | see ADR-11 | — |
| Node.js LTS (build-time only) | React build and test tools (ADR-10) | MIT |
