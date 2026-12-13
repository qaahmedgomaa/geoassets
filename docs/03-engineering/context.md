# GeoAssets — Organization Context (Phase 03, Step 0)

| Item | Value |
|---|---|
| Version | 1.2 |
| Date | 2026-12-13 |
| Purpose | What we know about the organization's technology, people, infrastructure and limits **before** any technology is compared. Every ADR uses this page (solution-design skill, rule 1). |
| Status | **Complete — reviewed by the user (2026-12-13); approved** — Manager (Business Owner of this assignment), 2026-12-13 (D-80). v1.1: TQ-13 … TQ-15 sent; Q-C1 still open. v1.2: section 10 "Assumptions to confirm with the BO" (reviewer feedback, D-77). |

**How to read the "Source" column.** `DT-1` = answer of a back-end developer of the organization from the "Emana"
repository, relayed by the user on 2026-12-10 (TQ-09, decisions-log D-41). `U-QA` = the user's own QA work on the
team's React applications. `BO` / `M` = Business Owner / Manager decisions in `decisions-log.md`. `WEB` = official
web page, link and date in the row. Anything without a source is marked **UNKNOWN** and must not drive a decision.

## 1. Existing technologies

| Area | What the organization uses | Source | Confidence |
|---|---|---|---|
| Front end | **React** single-page apps | DT-1; U-QA | High (two sources) |
| Front-end language (JavaScript or TypeScript) | **UNKNOWN** | — | — → Q-C1 |
| Front-end build tool, UI kit, state library | **UNKNOWN** | — | — |
| Back end | **ASP.NET Core 8 Web API**, C# | DT-1 | High |
| ORM / migrations | **EF Core 8** with EF Core migrations | DT-1 | High |
| Database | **Oracle** | DT-1 | High; **version and edition UNKNOWN** → TQ-15 |
| Authentication | **JWT**, tokens valid **7 days** | DT-1 | High |
| Identity provider (Active Directory, SSO) | **UNKNOWN** — DT-1 mentions only JWT issued by the app | — | — → Q-C2 |
| GIS | **ArcGIS** integration; an `esriToken` kept per user | DT-1 | High that ArcGIS is used; **licence type (ArcGIS Online / Enterprise / Location Platform) UNKNOWN** → TQ-13 |
| Server tests | **xUnit**, EF Core **InMemory / SQLite** providers, **coverlet** coverage | DT-1 | High |
| API tests (manual / collections) | **Postman** collections | DT-1 | High |
| CI / CD | **Jenkins** builds, deploys to **IIS on Windows** | DT-1 | High; pipeline details UNKNOWN |
| Containers | **No Docker** | DT-1 | High |
| Repository layout (one repo per app, or front end and back end apart) | Emana is a back-end repository; whether front ends live in separate repos is **UNKNOWN** | DT-1 (repo name only) | Low → Q-C3 |

### 1.1 Facts checked at the official source (2026-12-13)

| Fact | Source |
|---|---|
| **.NET 8 (LTS) reached end of support on 2026-11-10** (last patch 8.0.34, 2026-11-10). .NET 9 (STS) also ended 2026-11-10. **.NET 10 is LTS, supported to 2028-11-14** (latest patch 10.0.16, 2026-12-08). .NET 11 is STS (released 2026-11-10, end 2028-11-14 per the policy page). "LTS releases get free support and patches for three years." | [.NET support policy](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core) (page updated 2026-12-08); [Microsoft lifecycle](https://learn.microsoft.com/en-us/lifecycle/products/microsoft-net-and-net-core) |
| **Consequence for Emana:** the organization's ASP.NET Core 8 apps run on a runtime that no longer gets security fixes. This is not a GeoAssets decision, but the team should know it (it affects the IIS Hosting Bundle on shared servers too). | as above |
| Oracle's EF Core provider `Oracle.EntityFrameworkCore` supports **EF Core 8, 9 and 10** and **Oracle DB 19c onwards**; it does **not** list EF Core 11. | [EF Core providers](https://learn.microsoft.com/en-us/ef/core/providers/) (updated 2026-12-02); [NuGet](https://www.nuget.org/packages/Oracle.EntityFrameworkCore) (10.23.26400, 2026-10-20) |

## 2. Team skills

| Skill | Who | Source |
|---|---|---|
| C#, ASP.NET Core Web API, EF Core, Oracle, xUnit | Organization's back-end developers | DT-1 (what they build) |
| React | Organization's front-end developers | DT-1, U-QA |
| Manual and exploratory QA of React apps; Postman (CLI installed on the dev machine) | The user | U-QA; user's global settings |
| Building with an AI assistant in this repo | The user | CLAUDE.md |
| Team size, who maintains GeoAssets after the assignment | **UNKNOWN** | → Q-C4 |

## 3. Infrastructure and network

| Item | Known | Source |
|---|---|---|
| Web servers | **IIS on Windows** | DT-1 |
| Windows Server version, installed Hosting Bundle versions | **UNKNOWN** | → Q-C5 |
| Reverse proxy / WAF / load balancer in front of IIS | **UNKNOWN** | → TQ-14 |
| Who can reach the apps (internal network only, VPN, internet) | **UNKNOWN.** GeoAssets is used on **mobile browsers** (NFR-03) and has field-capture helpers (F-11, Could) — field staff may be outside the office network. | NFR-03, features.md; → TQ-14 |
| Outbound internet from users' browsers (needed for cloud map tiles) | **UNKNOWN** | → TQ-14 |
| HTTPS certificates | Default: organization's IIS binding with its certificate (TQ-07 default) | TQ-07 (sent, default applied) |
| Development machine | Windows 11; Node.js v22 found (nvm); .NET SDK to install (TQ-01); **GitHub CLI not installed** (2026-12-10) | WORKLOG, CLAUDE.md |

## 4. Licences already owned

| Product | Known | Source |
|---|---|---|
| Oracle Database | Owned (apps run on it); edition and whether **Oracle Spatial** features are covered: **UNKNOWN** | DT-1; → TQ-15 |
| ArcGIS | Used (ArcGIS integration, `esriToken`); account type and whether GeoAssets may use it: **UNKNOWN** | DT-1; → TQ-13 |
| Windows Server / IIS | Owned (deploy target) | DT-1 |
| ArcGIS key for this project | **The BO does not have to provide one** (TQ-08) | BO, D-44 |

## 5. Procurement and cost limits
- Q-11 (BO): no GIS product is prescribed; the choice must respect **licence and cost** (NFR-10). Source: D-12.
- No budget figure exists. **Default:** only free components or components already owned by the organization; any
  paid item is a question for the BO. Source: NFR-10; this is a working rule, not a business rule.

## 6. Security, compliance, data residency

| Item | Known | Source |
|---|---|---|
| Server-side permissions, hashed passwords, HTTPS | Required | NFR-07 |
| Minimum personal data, nothing public | Required | NFR-08 |
| Data location (Saudi PDPL) | Default: organization's own server in Saudi Arabia | TQ-07 (sent, default applied) |
| Audit trail | Out of scope; technical/security logs are separate | requirements.md 7a, D-05, D-49 |
| Organization's security policy (pen-test, code review, approved-library list) | **UNKNOWN** | → Q-C6 |

## 7. Delivery constraints
- Reviewers must be able to run the app **from a clean environment** (Phase 06 gate). Source: CLAUDE.md lifecycle.
- The organization deploys with **Jenkins → IIS**, **no Docker**. Source: DT-1.
- This repository: GitHub (`qaahmedgomaa/geoassets`), GitHub Actions allowed for CI. Source: CLAUDE.md.

## 8. Time box
- **Implementation + testing + delivery in 2 working days** (BO, 2026-12-13, D-45). The plan must fit it or offer scope
  options to the BO (CLAUDE.md). The re-plan is Step 3 of this phase (next batch).
- Phases 01–03 are reviewed together before Phase 04 (D-38).

## 9. Unknowns and how they are closed

| ID | Unknown | Asked to | Default until answered | Affects / status |
|---|---|---|---|---|
| Q-C1 | Do the team's React apps use TypeScript or JavaScript? | User (from QA work) / DT | TypeScript (user decision D-46). **Still open:** the user's reply of 2026-12-13 contained the placeholder, not an answer | ADR-10 |
| Q-C2 | Is there an organization identity provider (AD / SSO) that apps must use? | DT | No; local accounts managed by the Admin (BR-10) | ADR-05 |
| Q-C3 | One repository per app, or front end and back end in separate repositories? | DT | One repository (ADR-12) | ADR-12 |
| Q-C4 | Who maintains GeoAssets after the assignment? | M | Organization's .NET + React team | ADR-01, ADR-10 |
| Q-C5 | Windows Server version and Hosting Bundle versions on the IIS servers; can .NET 10 Hosting Bundle be installed? | DT | Yes (needed for .NET 10) | ADR-01, ADR-13 |
| Q-C6 | Security policy: approved-library list, pen-test before go-live? | M / DT | Licences checked by us (technical-decisions.md section 2) | all ADRs |
| **TQ-13** | Does the organization have **ArcGIS Online or ArcGIS Enterprise**, and may GeoAssets use it in **production** (or must it buy a Location Platform plan)? | **BO** | Free developer account for dev/demo only; production map licence open | ADR-02 — **Sent 2026-12-13, default applied (D-63)** |
| **TQ-14** | **Network:** must field staff reach GeoAssets from outside the office network (mobile data)? Is there a reverse proxy / WAF? Can users' browsers reach Esri's cloud? | **BO** / organization IT | Internal + published through the organization's reverse proxy over HTTPS; browsers may reach Esri hosts | ADR-14, ADR-02 — **Sent 2026-12-13, default applied (D-63)** |
| **TQ-15** | **Oracle:** production version (19c / 23ai / 26ai) and edition; is a test schema available for CI, or may CI use Oracle Database Free? Are Oracle Spatial functions licensed? | DT | Oracle Database Free in CI only; no spatial column used | ADR-11, ADR-08 — **Sent 2026-12-13, default applied (D-63)** |

## 10. Assumptions to confirm with the BO (reviewer feedback, D-77)

**Lesson (second reviewer, 2026-12-13):** technology choices must come from **business questions**, not from a
previous project. The stack follows the organization's current technology (section 1, DT-1) because the
organization's team will maintain it (Q-C4); the business assumptions below were never asked as such. They stay
**Open** until the BO answers. The current choices stay in force meanwhile; an answer that differs triggers a
review of the decisions in the last column.

| ID | Assumption (current default) | Question for the BO | Status | Decisions it affects |
|---|---|---|---|---|
| AS-01 | **Users:** internal staff of a government organization only (50 accounts, NFR-05; local accounts, BR-10); no public users | Who uses GeoAssets — only the organization's staff, other government bodies, or the public? | **Open** | ADR-05 (accounts, sessions), ADR-14 (network exposure), ADR-10 (front end), NFR-05 scale |
| AS-02 | **Deployment environment:** the organization's Windows servers with IIS, published through its reverse proxy (DT-1; TQ-14 default) | Where will GeoAssets run in production — organization servers, a government cloud, or another host? | **Open** (TQ-14 sent, default applied) | ADR-09, ADR-13, ADR-14 |
| AS-03 | **Database licence:** Oracle in production, the organization's current database (DT-1); SQLite for dev/demo | Will production use the organization's existing Oracle licence, or may it use a free database such as PostgreSQL? | **Open** (TQ-15 asks the version only) | ADR-11, ADR-03/-04 (no spatial column), T-34. **EF Core keeps a switch cheap now:** the data access goes through EF Core with provider-independent code (ADR-11), so a provider change is a new provider package + migration set — cheap before go-live, costly after |
| AS-04 | **Map licence:** free ArcGIS developer account for dev/demo only; production licence open | Does the organization have ArcGIS Online / Enterprise that GeoAssets may use in production, or must a plan be bought (or an open map engine used)? | **Open** (TQ-13 sent, default applied) | ADR-02 (ArcGIS vs Leaflet fallback, D-61) |
| AS-05 | **Front end:** internal single-page React app behind login; no search-engine indexing needed | If GeoAssets (or a part of it) becomes **public**, must pages be found by search engines (SEO)? | **Open** | ADR-10. If yes: a server-rendering framework (e.g. Next.js for React, or SvelteKit) would be studied then — not built now (keep it simple, CLAUDE.md) |

The answers go to `decisions-log.md`; an answer that differs from the default is a re-planning trigger (plan.md).
