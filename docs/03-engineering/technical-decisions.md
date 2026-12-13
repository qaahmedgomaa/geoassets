# GeoAssets — Technical Decisions (Phase 03, Step 1)

| Item | Value |
|---|---|
| Version | 0.13 |
| Date | 2026-12-13 |
| Inputs | `requirements.md` v1.4 · `features.md` v1.0 · `design.md` v1.6 · `context.md` v1.0 · organization's stack (TQ-09, DT-1) · user decisions D-46 |
| Status | **Approved** — Manager (Business Owner of this assignment), 2026-12-13 (decisions-log D-80). User decisions D-46 recorded in ADR-01 rev 4, ADR-02 rev 4, ADR-10, ADR-11; ADR-05/06/08 to confirm; ADR-12/13/14 need a user decision. |

**Why Phase 03 started before design.md is Approved:** Business Owner decision (voice message, 2026-12-10, 19:30),
recorded in `design.md` section 9 and in `CLAUDE.md`: Phases 01–03 are reviewed together before Phase 04.

## Change log
| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-10 | First proposal: Django + DRF + plain JS + SQLite; Leaflet + OSM; pytest + Playwright (Python). TQ-01 … TQ-07. |
| 0.2 | 2026-12-10 | **New input:** the organization's existing apps use React, Node.js and Esri / ArcGIS. Added decision criterion **"alignment with the organization's stack, skills and maintenance"**. ADR-01 → React (Vite) + Node.js LTS + Fastify + SQLite (Knex). ADR-02 compares ArcGIS Maps SDK vs Leaflet; default Leaflet with configurable tile provider; new **TQ-08**. ADR-05 … ADR-09 revised for Node.js. Review notes (a)–(d) applied. TQ-02 … TQ-07 sent to the Business Owner. |
| 0.3 | 2026-12-10 | User reviewed ADR-01 and ADR-02: **accepted as written**. Added **TQ-09** (organization's framework, language and database). |
| 0.4 | 2026-12-10 | Step 2: added `@fastify/compress` (MIT) and pino (MIT) to the licence table. |
| 0.5 | 2026-12-10 | ADR-05 rev 3 (custom Knex session store; scrypt N=2^16, r=8, p=2, `maxmem` 128 MiB); ADR-06 rev 3 (libvips LGPL note); section 2a "Licence points for the joint review". |
| 0.6 | 2026-12-10 | Step 3: **TQ-10** (plan length). |
| 0.7 | 2026-12-10 | TQ-10 kept open for the manager; **TQ-11** (Arabic search normalization); autocannon (MIT); GitHub Issues for defects. |
| 0.8 | 2026-12-10 | **TQ-09 answered** by a back-end developer of the organization (from its "Emana" repository): back end is **ASP.NET Core 8 Web API (C#)**, **Oracle with EF Core 8 migrations**, JWT (7-day tokens), ArcGIS (`esriToken` per user), xUnit + EF Core InMemory / SQLite + coverlet, Postman, Jenkins → IIS, no Docker; front ends React. **The v0.2 input "back end is Node.js" was wrong.** ADR-01 **rev 3**: React + ASP.NET Core Web API + EF Core with **SQLite for the assignment (Oracle-ready)**. ADR-02 rev 3 (settings names), ADR-03 rev 3 (NetTopologySuite), ADR-04 rev 3, ADR-05 rev 4 (cookie authentication + ticket store + antiforgery + PasswordHasher; why not 7-day JWT), ADR-06 rev 4 (SkiaSharp; ImageSharp not chosen — Split License), ADR-07 rev 3 (unchanged decision), ADR-08 rev 4 (xUnit + WebApplicationFactory + SQLite + coverlet; Vitest; Playwright; Postman optional), ADR-09 rev 3 (Kestrel, IIS, Jenkins steps, GitHub Actions, no Docker). Licence table rewritten; **L-01 withdrawn** (no LGPL left), **L-05** (Oracle provider terms, later). **TQ-01** changed; new **TQ-12** (.NET 8 is out of support since 2026-11-10 → recommend .NET 10 LTS). |
| 0.10 | 2026-12-13 | Batch 1: TQ-08, TQ-10, TQ-11 answered by the BO; TQ-12 decided by the user (D-43 … D-46, `decisions-log.md`). autocannon removed (CR-01). **The user's stack decisions D-46 (.NET 10, React + TypeScript, SQLite + Oracle with tests on both, ArcGIS Maps SDK + Leaflet fallback) supersede ADR-01 / ADR-02 / ADR-08 / ADR-09 on those points; the ADR revisions follow in the next batch.** |
| 0.11 | 2026-12-13 | **Batch 3 (Steps 0–2).** New `context.md`. ADRs on the **9 criteria** with verified facts: ADR-01 rev 4 (back end .NET 10 LTS, Controller → Service → Repository), **ADR-10** front end React + TypeScript, **ADR-11** database SQLite + Oracle with tests on both (Oracle EF Core spatial now production — checked), ADR-02 rev 4 ArcGIS SDK conditional + Leaflet fallback, ADR-05 rev 5, ADR-06 rev 5, ADR-08 rev 6, ADR-03/04/07/09 revision notes, **ADR-12** repository topology, **ADR-13** deployment architecture, **ADR-14** network configuration. Licence table re-checked; L-05 active, L-06, L-07 new. TQ-01 updated; TQ-04 merged into **TQ-13**; new **TQ-14**, **TQ-15**. |
| 0.12 | 2026-12-13 | User decisions D-58 … D-63: ADR-05/06/08 confirmed; ADR-12 one repository; ADR-13 one package (SPA/API split possible in production); ADR-14 one domain + `/api` behind the HTTPS reverse proxy; ADR-02 engine by the T-20 check, one engine only, no key in packages; TQ-13/14/15 **Sent**. Q-C1 still unanswered. |
| 0.13 | 2026-12-13 | Manager review 3 (D-70): Oracle wording — designed for Oracle, tested only in T-34; TQ-16 closed (D-66). |
| 0.9 | 2026-12-10 | **Simple, reliable delivery** (user request): ADR-09 rev 4 — `scripts/build.ps1` / `build.sh` (one command, one URL `http://localhost:5000`); reviewer package = self-contained single-folder `win-x64` zip with START-HERE.txt, built by GitHub Actions and attached to a GitHub Release; demo mode with loopback guard; clean-machine check on a fresh `windows-latest` runner = Phase 06 gate. Estimate: Phase 04 ≈ 25.0 h, + Phase 06 T-32 1.25 h. |

---

## 1. Decisions

Decision criteria used in every ADR (solution-design skill, since v0.11): **1** fit to the business and Features · **2** organization's
technologies · **3** team skills · **4** ease of development and maintenance · **5** security and performance ·
**6** scalability · **7** operating and licence cost · **8** ease of testing and delivery · **9** product continuity.
Organization context: [`context.md`](context.md).

| ADR | Topic | Decision | Status | Main IDs served |
|---|---|---|---|---|
| [ADR-01](../decisions/ADR-01-architecture-and-tech-stack.md) rev 4 | Back-end platform + application architecture | **.NET 10 LTS**, ASP.NET Core Web API (controllers), C#, EF Core 10; layered monolith **Controller → Service → Repository** | **Decided — user, D-46** | All REQs, NFR-05/06/07 |
| [ADR-10](../decisions/ADR-10-front-end.md) rev 1 | Front end | **React + TypeScript** (Vite, strict), feature folders, design-system components, no state library | **Decided — user, D-46** | SCR/DLG, NFR-01/02/03/09 |
| [ADR-11](../decisions/ADR-11-database.md) rev 2 | Database | **SQLite dev/demo; Oracle = production target — designed for, not tested until T-34 (D-67, D-70)**; two migration sets; location as two numeric columns (Oracle spatial available, not needed now) | **Decided — user, D-46** | NFR-05/06, BR-01/11/15/18/22 |
| [ADR-02](../decisions/ADR-02-map-library-and-base-map.md) rev 5 | Maps | **ArcGIS Maps SDK for JavaScript**, conditional: free developer account for dev/demo; production licence = **TQ-13**; **Leaflet fallback** behind one map module | **Decided — user, D-46 + D-61** (engine confirmed by the T-20 check; one engine only; no key in packages) | F-08, REQ-MAP-*, NFR-10 |
| [ADR-03](../decisions/ADR-03-saudi-arabia-boundary-check.md) rev 4 | Saudi boundary | geoBoundaries SAU ADM0, NTS in memory, server only | Accepted (unchanged) | BR-16 |
| [ADR-04](../decisions/ADR-04-nearby-asset-check.md) rev 4 | Nearby check | Repository bounding box + haversine in the service; 409 + confirm | Accepted (unchanged) | BR-07/08/09/21 |
| [ADR-05](../decisions/ADR-05-authentication-and-sessions.md) rev 5 | Authentication | Cookie + server-side ticket store, 30-min idle, antiforgery, PBKDF2 210k — **not the organization's 7-day JWT** (fails DQ-06/07) | **Decided — user, D-58** | F-01, F-02, NFR-07 |
| [ADR-06](../decisions/ADR-06-image-storage-and-validation.md) rev 5 | Images | Files on disk + SkiaSharp (MIT); **ImageSharp not used** (Split License) | **Decided — user, D-58** | F-05, BR-03 |
| [ADR-07](../decisions/ADR-07-i18n-and-rtl.md) rev 4 | i18n, RTL, dates | react-i18next, prototype catalog, typed keys | Accepted (unchanged) | F-10 |
| [ADR-08](../decisions/ADR-08-testing-tools.md) rev 7 | Testing tools | xUnit + NSubstitute (mocked services), repository + API tests on **SQLite** (Oracle only in T-34), Vitest, Playwright smoke + **visual comparison** (T-27) | **Decided — user, D-58** (with D-46, D-52) | Phase 04/05 gates |
| [ADR-09](../decisions/ADR-09-run-and-delivery.md) rev 6 | Build, demo, reviewer package | One-command build; self-contained zip; clean-machine check | Accepted (unchanged) | Phase 06 |
| [ADR-12](../decisions/ADR-12-repository-topology.md) rev 1 | Repository topology | **One repository** | **Decided — user, D-59** | — |
| [ADR-13](../decisions/ADR-13-deployment-architecture.md) rev 2 | Deployment architecture | **One package / one process** for this delivery and demo; production may deploy SPA and API separately on one domain | **Decided — user, D-60** | NFR-05/07 |
| [ADR-14](../decisions/ADR-14-network-configuration.md) rev 2 | Network configuration | **One domain, API under `/api`, behind the organization's HTTPS reverse proxy**; no server outbound | **Decided — user, D-60** | NFR-03/07/08 |

Each ADR contains the option comparison table, decision, reasons, consequences, revision history and its own
library/licence table.

---

## 2. Licences and costs of everything chosen

Column "Checked": date and source of the licence check. **UNVERIFIED** = not confirmed at an official source; it must
not drive a decision. All versions are pinned and licences re-checked in T-01 (lock files).

| Component | Use | Licence / terms | Cost | Checked |
|---|---|---|---|---|
| .NET 10 SDK and runtime, ASP.NET Core 10 (Kestrel, auth, antiforgery, Data Protection, rate limiting, compression) | Runtime, web framework | MIT | Free | Support dates 2026-12-13 ([policy](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core)); licence 2026-12-10 |
| ASP.NET Core Hosting Bundle 10 | Run under IIS | MIT | Free | 2026-12-13 ([docs](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/iis/hosting-bundle)) |
| EF Core 10, Microsoft.EntityFrameworkCore.Sqlite, Microsoft.Data.Sqlite, dotnet-ef | ORM, SQLite provider, migrations | MIT | Free | 2026-12-10 |
| SQLitePCLRaw bundle | Native SQLite | Apache-2.0 | Free | 2026-12-10 |
| SQLite | Dev/demo database | **Public domain** | Free | 2026-12-13 ([sqlite.org](https://www.sqlite.org/copyright.html)) |
| **Oracle.EntityFrameworkCore 10.23.x** (+ Oracle.ManagedDataAccess.Core) | **Production database provider** (now used, ADR-11) | **Oracle Free Distribution, Hosting, and Use Terms and Conditions v1.0** — free, not OSI (L-05) | Free | 2026-12-13 ([NuGet licence](https://www.nuget.org/packages/Oracle.EntityFrameworkCore/10.23.26400/License)) |
| Oracle.EntityFrameworkCore.NetTopologySuite | **Not used now** (ADR-11 trigger); production release 10.23.26200 | same Oracle terms | Free | 2026-12-13 ([NuGet](https://www.nuget.org/packages/Oracle.EntityFrameworkCore.NetTopologySuite)) |
| Oracle Database (production) | Database | Organization's licence; edition and Spatial coverage **UNKNOWN** (TQ-15) | Organization's | — |
| Oracle Database Free (CI only) | Oracle test database | **UNVERIFIED** (oracle.com returned 403) — L-07 | Free (UNVERIFIED) | 2026-12-13 attempt failed |
| Microsoft.Extensions.Identity.Core (`PasswordHasher`) | Password hashing | MIT | Free | 2026-12-10 |
| NetTopologySuite 2.6, NetTopologySuite.IO.GeoJSON | Boundary check | BSD-3-Clause | Free | 2026-12-13 ([NuGet](https://www.nuget.org/packages/NetTopologySuite)) |
| SkiaSharp (+ native assets) | Image validation, re-encode, thumbnails | **MIT** | Free | 2026-12-13 ([LICENSE](https://github.com/mono/SkiaSharp/blob/main/LICENSE.md)) |
| Skia (native) | Image engine | BSD-3-Clause | Free | 2026-12-10 |
| Serilog.AspNetCore, Serilog.Sinks.File | Logging | Apache-2.0 | Free | 2026-12-10 |
| React, React DOM | UI | MIT | Free | 2026-12-13 ([LICENSE](https://github.com/facebook/react/blob/main/LICENSE)) |
| React Router | Routing | MIT | Free | at pinning |
| **TypeScript** | Types, type check | **Apache-2.0** | Free | 2026-12-13 ([LICENSE](https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt)) |
| Vite, @vitejs/plugin-react | Build | MIT | Free | at pinning |
| i18next, react-i18next | Translations | MIT | Free | 2026-12-10 |
| **ArcGIS Maps SDK for JavaScript 5.x** (`@arcgis/core`, `@esri/calcite-components`) | Map engine | **Esri product-specific terms of use** (proprietary); npm licence field **UNVERIFIED** (npm 403) — L-06 | Free SDK; services per account | 2026-12-13 ([licensing](https://developers.arcgis.com/javascript/latest/licensing/)) |
| ArcGIS Location Platform — free developer account | Esri basemaps in **development** | Esri terms; 2M basemap tiles/month free, then $0.15 per 1,000; production use of the free tier **UNVERIFIED** | Free (dev) | 2026-12-13 ([pricing](https://location.arcgis.com/pricing/)) |
| Organization's ArcGIS Online / Enterprise (production, TQ-13) | Basemaps / services | Organization's agreement; "no additional purchase" for the SDK with it | Organization's | 2026-12-13 ([licensing](https://developers.arcgis.com/javascript/latest/licensing/)) |
| Leaflet 1.x + Leaflet.markercluster (**fallback only**) | Map engine if triggered | BSD-2-Clause / MIT | Free | 2026-12-13 ([LICENSE](https://github.com/Leaflet/Leaflet/blob/main/LICENSE)) / 2026-12-10 |
| OpenStreetMap tiles | Demo basemap (P-13) | ODbL data; tile policy, no SLA, attribution (L-02) | Free | 2026-12-10 |
| geoBoundaries SAU ADM0 | Boundary polygon | ODbL 1.0 (L-04) | Free | 2026-12-10 |
| Noto Sans Arabic, Noto Sans | Fonts | SIL OFL 1.1 | Free | 2026-12-10 |
| Node.js LTS, npm (build and test only) | Front-end build, test tools | MIT / Artistic-2.0 | Free | 2026-12-10 |
| xUnit | Tests | Apache-2.0 | Free | 2026-12-10 |
| Microsoft.AspNetCore.Mvc.Testing, Microsoft.NET.Test.Sdk, Microsoft.Extensions.TimeProvider.Testing | API host, fake clock | MIT | Free | 2026-12-10 |
| NSubstitute | Mocks in service unit tests | BSD-3-Clause | Free | 2026-12-10 |
| coverlet.collector | Coverage | MIT | Free | 2026-12-10 |
| Vitest, jsdom, @testing-library/react | Front-end tests | MIT | Free | 2026-12-10 |
| @playwright/test | E2E + screenshot comparison | Apache-2.0 | Free | 2026-12-10 |
| ESLint, typescript-eslint, eslint-plugin-react-hooks | Lint | MIT | Free | at pinning |
| Postman CLI (optional) | Exploratory API checks | Postman terms | Free tier | 2026-12-10 |
| GitHub Issues, Actions, Releases | Tracking, CI, reviewer zip | Service terms | Free on the plan | — |
| IIS, Jenkins (organization) | Hosting, build | Windows Server / MIT | Existing | — |

**Considered and not used:** SixLabors.ImageSharp (**Six Labors Split License 1.0** — commercial licence for for-profit
users above USD 1M revenue and "all other scenarios", from USD 799/year; checked 2026-12-13,
[licence](https://github.com/SixLabors/ImageSharp/blob/main/LICENSE), [pricing](https://sixlabors.com/pricing/));
Magick.NET; System.Drawing.Common; FluentAssertions v8+ (commercial); Moq; EF Core InMemory (discouraged by Microsoft);
SpatiaLite (native install on Linux, F6 of ADR-11); react-leaflet (Hippocratic License 2.1); esri-leaflet (only with the
Leaflet fallback); Node.js / Fastify; Django.

---

### 2a. Licence points for the joint review

| # | Component | Point | Proposed handling |
|---|---|---|---|
| L-01 | ~~libvips (LGPL-3.0)~~ | Withdrawn (v0.8) | — |
| L-02 | OpenStreetMap tiles | No SLA, attribution | Demo only (P-13); production per TQ-13 |
| L-03 | Esri services | Esri terms; pay-as-you-go after the free allowance | Production per TQ-13; organization owns the account |
| L-04 | geoBoundaries SAU ADM0 | ODbL 1.0 attribution | Shown in the app and data README |
| L-05 | Oracle.EntityFrameworkCore / ODP.NET Core | **Now used in production** (ADR-11). Oracle Free Distribution, Hosting, and Use Terms: free, not OSI | Organization already uses it (Emana); confirm under its Oracle agreement |
| L-06 | ArcGIS Maps SDK for JavaScript | Proprietary Esri terms; "Powered by Esri" attribution must stay visible | Accept the terms with the organization (TQ-13) |
| L-07 | Oracle Database Free (CI) | Terms and limits **UNVERIFIED** | Confirm at T-02, or use an organization test schema (TQ-15) |

---

## 3. Phase 02 inputs — how each is handled

| Input | Source | Handled by |
|---|---|---|
| E-01 Real Saudi Arabia boundary | DR-13 (T13), BR-16 | ADR-03 (server only) |
| E-02 Server-side permissions + API tests | DR-17 (T03), NFR-07 | ADR-01, ADR-05, ADR-08 (full permission matrix) |
| E-03 Keyboard location picking | DR-18 (T29), NFR-09 | ADR-02 |
| E-04 Session timeout | DQ-07 | ADR-05 (30 minutes idle, checked on the server) |
| E-05 Map service and technology | Q-11, NFR-10 | ADR-02 (+ TQ-04, TQ-08) |
| E-06 Font | design.md 5.3 | ADR-07 (Noto Sans Arabic + Noto Sans) |
| E-07 Date fields DD/MM/YYYY | DR-12, design.md 5.6b | ADR-07 |
| E-08 Username letter case | DQ-10, BR-22 | ADR-05 (normalized unique key) |
| Session end on deactivation | DQ-06 | ADR-05 |

---

## 4. Technical questions (TQ)

No business rule was changed. Where a technical choice touches a rule or needs a decision outside engineering,
it is a question with a proposed default. TQ-01 is for the user; TQ-12 is for the development team / manager; TQ-10 is
for the manager; TQ-02 … TQ-08 and TQ-11 are for the Business Owner; work continues with the proposed default until an
answer arrives.

| ID | Topic | Question | Why it matters | Proposed default | Answer | Status |
|---|---|---|---|---|---|---|
| TQ-01 | Environment | **Install the .NET 10 SDK and keep Node.js LTS** (React build, Vitest, Playwright). *(v0.11: .NET 10 per D-46; before: .NET 8.)* | ADR-01 rev 4 / ADR-10 | `global.json` pins SDK 10.0.x; `.nvmrc` pins Node LTS (v22.21.1 found on this machine) | | Open — **user** (environment task at T-01) |
| TQ-02 | Boundary (BR-16) | Are there assets **offshore or on piers / islands**, or very close to the coastline or a land border? **Should coastal assets (piers, marinas, reclaimed land) get a tolerance?** The chosen polygon follows the official boundary; we do not add a tolerance zone. *(T-13 finding, 2026-12-13: the polygon follows the land coastline — at Jeddah a point ≈ 70 m into the sea is refused, a corniche-road point is accepted; ADR-03 implementation notes.)* | A tolerance would accept points in neighbour countries; none would refuse some edge cases | Official boundary as is, no tolerance; verify with the test points in ADR-03 | | **Open** — for the BO; default applied until answered |
| TQ-03 | Role change (REQ-USR-04 AC1) | A role change takes effect at the user's **next request** (immediately), not only at the next login. Is that acceptable? | AC1 says "at their next login"; immediate effect is stricter and safer | Accept: takes effect at the next request | | Sent — default applied until answered |
| TQ-04 | Base map (Q-11) | ~~Which tile provider for production?~~ | — | — | **Merged into TQ-13** (v0.11): with the ArcGIS SDK (ADR-02 rev 4) the production basemap comes with the production ArcGIS licence | Superseded by TQ-13 |
| TQ-05 | Login security | Add **brute-force protection**? **Lockout-DoS risk:** if the lock is per username only, anyone can lock out a real Admin. **Proposal:** count failures per **username + IP address** (5 failures / 15 min → that username is locked **from that IP** for 15 min); same generic MSG-03. | OWASP basics vs. availability for real Admins; not in the requirements | **Not implemented until confirmed.** If confirmed: lock by username + IP; real client IP from IIS / the trusted proxy (ADR-09). | | Sent — default applied until answered (default = not implemented) |
| TQ-06 | Usernames | Remove **spaces before/after** a username on create, edit and login? | Same identity question as BR-22 | Yes, trim on create, edit and login | | Sent — default applied until answered |
| TQ-07 | Hosting / data | Where will the production system be **hosted**, and who provides **HTTPS**? User names are personal data (Saudi PDPL). | Data location, HTTPS, cost | The organization's own **IIS server** in Saudi Arabia with its HTTPS certificate, as for its other ASP.NET Core apps (ADR-09) | | Sent — default applied until answered |
| TQ-08 | Base map (Q-11, ADR-02) | **Is an ArcGIS account / API key available for this project?** (Location Platform key with the "Static basemap tiles" privilege restricted to the app's domain — **or the organization's usual per-user `esriToken` approach**, or its own ArcGIS basemap service URL.) | Esri basemaps would match the organization's other apps, but need an account, key or token and Esri terms | **Until answered:** Leaflet with a configurable tile provider, OSM for dev/demo; Esri switched on by configuration | | **Answered 2026-12-13 (BO, D-44): no ArcGIS key has to be provided by the BO.** User decision D-46: ArcGIS Maps SDK with a free developer account for dev/demo; production licence → **TQ-13** (v0.11) |
| TQ-09 | Stack details (ADR-01) | Which framework, language and database do the organization's apps use? | ADR-01 aligns with the organization's stack | — | **Answered 2026-12-10** by a back-end developer (organization's "Emana" repository): ASP.NET Core 8 Web API (C#); Oracle with EF Core 8 migrations; JWT (7-day tokens); ArcGIS (`esriToken` per user); xUnit + EF Core InMemory / SQLite + coverlet; Postman; Jenkins → IIS on Windows; no Docker; React front ends. The earlier input "Node.js" was wrong. → **ADR-01 rev 3**. | **Answered** |
| TQ-10 | Plan length (`tasks.md`) | The Must scope is now estimated at **≈ 25.0 h ≈ 3.1 working days** (AI-assisted) **for implementation alone** (was ≈ 23 h with Node.js, ≈ 24.5 h before the delivery additions), plus **1.25 h** for the Phase 06 release task T-32. In his **first voice message** the manager said the **2 days cover implementation and testing**, so the real gap is **larger than 1.1 days**. How should scope or time be adjusted? | All REQs except one AC are Must (approved), so only non-functional extras can be cut without the Business Owner | **No default — manager decides.** Recommendation: **start with the full plan, measure actual velocity after M0 + M1** (T-01 … T-10, planned **9.75 h**), then **re-plan with the cut list** in `tasks.md`. | | **Answered 2026-12-13 (BO, D-45): time box kept — implementation + testing + delivery in 2 working days.** Re-plan in the next Phase 03 batch |
| TQ-11 | Arabic search (REQ-AST-08) | Should search **ignore Arabic letter variants** (أ / إ / آ / ا, ة / ه, ى / ي) **and diacritics**? | Field staff type without hamza or diacritics | **Yes** — normalize for **search only**; stored names unchanged (technical-spec 2.4, 3.5; TC-89) | | **Answered 2026-12-13 (BO, D-43): yes** → BR-23 (requirements v1.4); tatweel → Q-23 |
| TQ-12 | .NET version (ADR-01) | Build GeoAssets on .NET 10 LTS instead of .NET 8? | .NET 8 out of support since 2026-11-10 (re-checked 2026-12-13) | .NET 10 LTS | **Decided 2026-12-13 (user, D-46): .NET 10 LTS** → ADR-01 rev 4 | **Closed** |
| **TQ-13** | Production map licence (ADR-02 rev 4) | Does the organization have **ArcGIS Online or ArcGIS Enterprise**, and may GeoAssets use it **in production** (basemaps, token approach like `esriToken`)? If not, will the organization buy an ArcGIS Location Platform plan, or use another tile service? | Esri: "No additional purchase is required" for the SDK with ArcGIS Online / Enterprise; Location Platform is pay-as-you-go (checked 2026-12-13). Whether the free developer account may be used in production is **UNVERIFIED** | Free developer account for development/demo only; OSM in the reviewer package (P-13); **no production default** — go-live needs the answer | | **Sent — default applied until answered** (D-63) |
| **TQ-14** | Network (ADR-14) | Must field staff use GeoAssets **outside the office network** (mobile data)? Is there a **reverse proxy / WAF** in front of IIS? May users' browsers reach **Esri's cloud** hosts? | Decides internal-only vs published; map hosts in the CSP and firewall | Internal network only; app built to work behind a proxy | | **Sent — default applied until answered** (D-63) |
| **TQ-15** | Oracle (ADR-11, ADR-08) | Production Oracle **version and edition**? Is an Oracle **test schema** reachable from CI, or may CI use **Oracle Database Free**? Are Oracle **Spatial** functions licensed (only relevant for a later spatial column)? | Tests on both databases (D-46) need an Oracle database in CI; provider needs 19c+ | Oracle Database Free in CI; no spatial column | | **Sent — default applied until answered** (D-63) |
| **TQ-16** | Plan (plan.md 6–7) | The Must scope does not fit 2 working days (≈ 52 h for one developer; critical path 22.25 h). Choose D1 more time, D2 a second developer or D3 fewer Must Features (Change Request), and options O1 … O10 (to the **BO**) | Time box fixed (D-64) and Must Features kept; scope options alone save ≈ 6 h | S1 order, no options applied; checkpoint C1 | **Keep the box (D-66); Plan A in plan.md v2.0** | **Closed** |

---

## 5. Quality checklist (v0.11, solution-design skill)

| Check | Result |
|---|---|
| `context.md` exists and every ADR uses it; the organization's technology is in every comparison | ✅ context.md v1.0; organization option in every ADR (ASP.NET Core 8, React, Oracle, ArcGIS, 7-day JWT, xUnit + InMemory, IIS, Q-C3 layout) |
| Every ADR: ≥ 3 options, 9 criteria, verified facts with link and date, decision (user's) or recommendation, consequences, revisit triggers, revision history | ✅ ADR-01, 02, 05, 06, 08, 10 … 14; ADR-03/04/07/09 unchanged decisions with revision notes |
| Every factual claim has a source link and date, or is UNVERIFIED | ✅ UNVERIFIED items listed in REVIEW-GUIDE 5.4 |
| Decisions are the user's; recommendations marked as such | ✅ D-46 items "Decided"; ADR-05/06/08 "to confirm"; ADR-12/13/14 "decision needed" |
| Licences: no LGPL, no commercial licence | ✅ ImageSharp avoided; proprietary: ArcGIS SDK (L-06), Oracle provider terms (L-05) |
| Fits the time box | ⚠️ Oracle path, ArcGIS SDK, repositories add effort → Step 3 re-plan with BO scope options (D-45) |

## 6. What to review now
1. `context.md` — correct anything wrong; answer Q-C1 (TypeScript in the team's apps?) if you know it from your QA work.
2. ADR-05, ADR-06, ADR-08 — confirm the recommendations.
3. ADR-12, ADR-13, ADR-14 — decide (repository, deployment, network).
4. P-13 … P-19 (technical-spec section 13).
5. Send **TQ-13** and **TQ-14** to the BO, **TQ-15** to the development team.
6. Then Step 3: traceability, test strategy and the 2-day re-plan.
