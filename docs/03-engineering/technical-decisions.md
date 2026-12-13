# GeoAssets — Technical Decisions (Phase 03, Step 1)

| Item | Value |
|---|---|
| Version | 0.10 |
| Date | 2026-12-10 |
| Inputs | `requirements.md` v1.3 (Approved) · `design.md` v1.4 (Complete — pending joint review) · `review-findings.md` · `prototype-test-report.md` · prototype · organization's stack (**corrected in v0.8**: React + ASP.NET Core Web API + Oracle / EF Core + ArcGIS + xUnit + Jenkins → IIS) · user review notes |
| Status | **Complete — pending joint review** (Business Owner reviews Phases 01–03 together). ADR-01 rev 3 proposed after the corrected TQ-09 answer — to be reviewed by the user. |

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
| 0.9 | 2026-12-10 | **Simple, reliable delivery** (user request): ADR-09 rev 4 — `scripts/build.ps1` / `build.sh` (one command, one URL `http://localhost:5000`); reviewer package = self-contained single-folder `win-x64` zip with START-HERE.txt, built by GitHub Actions and attached to a GitHub Release; demo mode with loopback guard; clean-machine check on a fresh `windows-latest` runner = Phase 06 gate. Estimate: Phase 04 ≈ 25.0 h, + Phase 06 T-32 1.25 h. |

---

## 1. Decisions

Decision criteria used in every ADR: fit to requirements, simplicity, licence/cost, effort for ~2 days, risk, and
**alignment with the organization's stack, skills and maintenance**.

| ADR | Topic | Decision | Status | Main IDs served |
|---|---|---|---|---|
| [ADR-01](../decisions/ADR-01-architecture-and-tech-stack.md) | Architecture and tech stack | **Rev 3: React (Vite, no SSR) + ASP.NET Core Web API (C#, controllers) + EF Core with SQLite** for the assignment, Oracle by provider change later; one process. .NET line per **TQ-12** (recommended .NET 10 LTS). Node.js / Fastify (rev 2) and Oracle-from-day-one compared and not chosen. | Accepted (pending joint BO review) — rev 3 to be reviewed by the user | All REQs, NFR-05/06/07, DR-17 |
| [ADR-02](../decisions/ADR-02-map-library-and-base-map.md) | Map library and base map | **Leaflet + Leaflet.markercluster** (no react-leaflet), **configurable tile provider**: OSM for dev/demo; **Esri basemaps by configuration** if an ArcGIS key or token is available (TQ-08). Keyboard picking with centre crosshair. Unchanged in rev 3 except setting names. | Accepted (pending joint BO review) — default until TQ-08 | REQ-MAP-*, NFR-04, Q-11, DR-18 |
| [ADR-03](../decisions/ADR-03-saudi-arabia-boundary-check.md) | Saudi Arabia boundary check | **geoBoundaries SAU ADM0** (ODbL), checked **on the server only** with **NetTopologySuite** (prepared geometry, `Covers`); front end shows `MSG-06` from the API | Accepted (pending joint BO review) | BR-16, DR-13 |
| [ADR-04](../decisions/ADR-04-nearby-asset-check.md) | Nearby-asset check | **Server**: indexed bounding box (EF Core LINQ) + exact haversine (own code); HTTP 409 + `confirmNearby` re-send for "Save anyway" | Accepted (pending joint BO review) | BR-07/08/09/21, REQ-MAP-06 |
| [ADR-05](../decisions/ADR-05-authentication-and-sessions.md) | Auth, sessions, CSRF, headers | **ASP.NET Core cookie authentication + server-side ticket store** (EF Core `Sessions` table), user and **30-min idle** checked on every request, built-in **antiforgery** (`X-CSRF-TOKEN`), **PasswordHasher** (PBKDF2-HMAC-SHA512, 210,000 iterations), own security-headers middleware with the map CSP, roles per endpoint + start-up check. **Not the organization's 7-day JWT** (cannot meet DQ-06 / DQ-07). | Accepted (pending joint BO review) | NFR-07, DQ-06, DQ-07, BR-17/18/19/22 |
| [ADR-06](../decisions/ADR-06-image-storage-and-validation.md) | Image storage and validation | **Files on disk**, authenticated routes; built-in request size limits (5,242,880 bytes); **SkiaSharp** (MIT): format by content, 40 MP limit before decoding, re-encode (**metadata removed**), EXIF orientation, thumbnail. ImageSharp not chosen (Split License). | Accepted (pending joint BO review) | BR-03, NFR-08 |
| [ADR-07](../decisions/ADR-07-i18n-and-rtl.md) | i18n and RTL | **react-i18next** with the **prototype catalog reused unchanged**; API returns message IDs; DD/MM/YYYY text date fields; Noto fonts self-hosted; Riyadh date on the server with `TimeZoneInfo` | Accepted (pending joint BO review) | NFR-02, NFR-04, DQ-01, DR-12 |
| [ADR-08](../decisions/ADR-08-testing-tools.md) | Testing tools | **xUnit + `WebApplicationFactory` on SQLite + coverlet** for server unit + API tests with the **full permission matrix** = main gate; **Vitest** for front-end units; **Playwright Test** E2E **smoke set** (360/1366 px × AR/EN); volume check with 10k seed (load test removed, CR-01); Postman optional; GitHub Actions | Accepted (pending joint BO review) | DR-17, Phase 04/05 gates |
| [ADR-09](../decisions/ADR-09-run-and-delivery.md) | Run and delivery | **Developers: one command** `scripts/build.ps1 -Run` (React built into `wwwroot`, one process, `http://localhost:5000`). **Reviewers: self-contained `win-x64` zip** from a GitHub Release (no .NET / Node install), demo mode, START-HERE.txt; **clean-machine check** on a fresh Windows runner = Phase 06 gate. **Organization: IIS** with the Hosting Bundle, Jenkins steps documented; **no Docker** | Accepted (pending joint BO review) | Phase 06, NFR-07 |

Each ADR contains the option comparison table, decision, reasons, consequences, revision history and its own
library/licence table.

---

## 2. Licences and costs of everything chosen

| Component | Use | Licence | Cost |
|---|---|---|---|
| .NET SDK and runtime (LTS line per TQ-12), ASP.NET Core (Kestrel, authentication, authorization, antiforgery, Data Protection, rate limiting, response compression, static files) | Runtime and web framework | MIT | Free |
| ASP.NET Core Hosting Bundle (ASP.NET Core Module for IIS) | Run under IIS | MIT | Free |
| EF Core, Microsoft.EntityFrameworkCore.Sqlite, Microsoft.Data.Sqlite, dotnet-ef | ORM, SQLite provider, migrations | MIT | Free |
| SQLitePCLRaw bundle | Native SQLite binaries | Apache-2.0 | Free |
| SQLite | Database | Public domain | Free |
| Microsoft.Extensions.Identity.Core (`PasswordHasher` only) | Password hashing | MIT | Free |
| System.Text.Json | JSON | MIT | Free |
| Session ticket store, security-headers and Origin middleware (own code) | technical-spec 2.2, 5.4, 5.6 | — (project code) | Free |
| NetTopologySuite, NetTopologySuite.IO.GeoJSON | Boundary check | BSD-3-Clause | Free |
| SkiaSharp (+ NativeAssets.Win32; NativeAssets.Linux.NoDependencies for CI) | Image validation, re-encode, thumbnails | MIT | Free |
| Skia (native engine inside SkiaSharp) | Image engine | BSD-3-Clause | Free |
| Serilog.AspNetCore, Serilog.Sinks.File | Logging (rolling files under IIS) | Apache-2.0 | Free |
| React, React DOM, React Router | UI, client routing | MIT | Free |
| Vite, @vitejs/plugin-react | Dev server, build | MIT | Free |
| i18next, react-i18next | Translations | MIT | Free |
| Leaflet 1.x | Map | BSD-2-Clause | Free |
| Leaflet.markercluster | Marker grouping | MIT | Free |
| esri-leaflet, esri-leaflet-static-basemap-tile | Esri basemaps in Leaflet (only when `Map:Provider = esri`) | Apache-2.0 | Free (the tile service itself: see below) |
| OpenStreetMap tiles | Base map (dev / demo / pilot) | Data ODbL; tile usage policy (no SLA, attribution required) | Free; production provider = TQ-04 / TQ-08 |
| ArcGIS Location Platform basemaps (optional) | Base map if TQ-08 = yes | Esri terms of use; API key or token | Free monthly allowance, then pay-as-you-go (or covered by an org agreement) |
| geoBoundaries SAU ADM0 | Boundary polygon | ODbL 1.0 (© OpenStreetMap contributors) | Free; attribution required |
| Noto Sans Arabic, Noto Sans | Fonts | SIL OFL 1.1 | Free |
| Node.js LTS, npm (build and test tools only) | React build, Vitest, Playwright | MIT / Artistic-2.0 | Free |
| xUnit | Server unit + API tests | Apache-2.0 | Free |
| Microsoft.AspNetCore.Mvc.Testing, Microsoft.NET.Test.Sdk, Microsoft.Extensions.TimeProvider.Testing | API test host, fake clock | MIT | Free |
| coverlet.collector | Coverage | MIT | Free |
| NSubstitute (only if a fake is needed) | Test doubles | BSD-3-Clause | Free |
| Vitest, jsdom, @testing-library/react | Front-end unit tests | MIT | Free |
| @playwright/test | E2E smoke tests | Apache-2.0 | Free |
| ESLint, eslint-plugin-react-hooks | Front-end lint | MIT | Free |
| concurrently (dev only, optional) | Run `dotnet watch` + Vite together | MIT | Free |

| Postman CLI (optional) | Exploratory API checks (TC-84) | Postman terms | Free tier |
| GitHub Issues, GitHub Actions, GitHub Releases | Defect tracking, CI, reviewer package download | Service terms | Free on the repository's plan |
| IIS, Jenkins (organization) | Hosting, organization's build server | Part of Windows Server / MIT | Organization's existing infrastructure |

**Considered and not used:** SixLabors.ImageSharp (Six Labors Split License: commercial licence above a revenue
threshold, ADR-06); Magick.NET (Apache-2.0, many bundled native licences; ADR-06); System.Drawing.Common (Windows-only,
not for servers); FluentAssertions v8+ (commercial licence for commercial use; ADR-08); Moq; EF Core InMemory provider
for tests (ignores constraints); ArcGIS Maps SDK for JavaScript (ADR-02); react-leaflet (Hippocratic License 2.1);
Node.js / Fastify back end (ADR-01 rev 2); Django (ADR-01 rev 1); Oracle.EntityFrameworkCore (later only, L-05).

Checked at the source on 2026-12-10: [.NET support policy](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core)
(.NET 8 and 9 out of support since 2026-11-10; .NET 10 LTS to 2028-11-14),
[Oracle EF Core 10 provider](https://www.nuget.org/packages/Oracle.EntityFrameworkCore) (10.23.26xxx; EF Core 8–10; Oracle
19c+) and its [system requirements](https://docs.oracle.com/en/database/oracle/oracle-database/26/odpnt/InstallEFCoreRequirements.html),
[ODP.NET Core licence](https://www.nuget.org/packages/Oracle.ManagedDataAccess.Core/2.19.320/License) (Oracle Free
Distribution, Hosting, and Use Terms), [ImageSharp licence](https://packages.nuget.org/packages/SixLabors.ImageSharp/3.1.3/License)
(Six Labors Split License 1.0), [SkiaSharp](https://www.nuget.org/packages/SkiaSharp.NativeAssets.Win32) (MIT),
[FluentAssertions licence change](https://www.infoq.com/news/2025/01/fluent-assertions-v8-license); earlier: ArcGIS
pricing, esri-leaflet static basemap tiles, OSM tile policy, geoBoundaries SAU licence, Docker Desktop terms. The other
licences are the well-known licences of these projects; they are re-checked when versions are pinned in Phase 04
(NuGet lock files, `package-lock.json`).

---

### 2a. Licence points for the joint review

| # | Component | Point | Proposed handling |
|---|---|---|---|
| L-01 | ~~libvips in sharp's prebuilt binaries (LGPL-3.0)~~ | **Withdrawn in v0.8:** sharp is no longer used (ADR-06 rev 4). No LGPL component remains. | — |
| L-02 | OpenStreetMap tiles | Usage policy, no SLA, attribution | Dev/demo only; production provider via TQ-04 / TQ-08 |
| L-03 | Esri basemaps (if TQ-08 = yes) | Esri terms of use; pay-as-you-go after the free allowance | Organization accepts the terms and owns the key or token |
| L-04 | geoBoundaries SAU ADM0 | ODbL 1.0: attribution, share-alike for the data | Attribution in the app ("About / data sources") and in the data README; the file is used unchanged |
| L-05 | Oracle.EntityFrameworkCore / ODP.NET Core (**only when moving to Oracle**, not in the assignment) | *Oracle Free Distribution, Hosting, and Use Terms and Conditions*: free to use and redistribute unmodified, but **not an OSI open-source licence** | The organization already uses it in its apps; confirm under its existing Oracle agreement when GeoAssets moves to Oracle |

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
| TQ-01 | Environment | **Install the .NET 8 SDK (and Node.js LTS for the React build and Playwright).** *(Changed in v0.8; before: "install Node.js current LTS".)* | ADR-01 rev 3 needs the .NET SDK for the back end and Node.js for the front-end build and test tools | Install the .NET SDK and pin it in `global.json`; keep Node.js LTS (v22.21.1 found on this machine — supported Maintenance LTS; v26 is Active LTS) pinned in `.nvmrc`. **Note:** .NET 8 is out of support since 2026-11-10 — if **TQ-12** is answered with .NET 10 (recommended), install the **.NET 10 SDK** instead. | | Open — **user** |
| TQ-02 | Boundary (BR-16) | Are there assets **offshore or on piers / islands**, or very close to the coastline or a land border? The chosen polygon follows the official boundary; we do not add a tolerance zone. | A tolerance would accept points in neighbour countries; none would refuse some edge cases | Use the boundary as is, no tolerance; verify with the test points in ADR-03 | | Sent — default applied until answered |
| TQ-03 | Role change (REQ-USR-04 AC1) | A role change takes effect at the user's **next request** (immediately), not only at the next login. Is that acceptable? | AC1 says "at their next login"; immediate effect is stricter and safer | Accept: takes effect at the next request | | Sent — default applied until answered |
| TQ-04 | Base map (Q-11) | OpenStreetMap public tiles are free but have **no SLA**. Which tile provider for **production**? | Availability and possible cost | OSM for development, demo and pilot; the organization chooses a production provider before go-live (setting only). Linked to TQ-08. | | Sent — default applied until answered |
| TQ-05 | Login security | Add **brute-force protection**? **Lockout-DoS risk:** if the lock is per username only, anyone can lock out a real Admin. **Proposal:** count failures per **username + IP address** (5 failures / 15 min → that username is locked **from that IP** for 15 min); same generic MSG-03. | OWASP basics vs. availability for real Admins; not in the requirements | **Not implemented until confirmed.** If confirmed: lock by username + IP; real client IP from IIS / the trusted proxy (ADR-09). | | Sent — default applied until answered (default = not implemented) |
| TQ-06 | Usernames | Remove **spaces before/after** a username on create, edit and login? | Same identity question as BR-22 | Yes, trim on create, edit and login | | Sent — default applied until answered |
| TQ-07 | Hosting / data | Where will the production system be **hosted**, and who provides **HTTPS**? User names are personal data (Saudi PDPL). | Data location, HTTPS, cost | The organization's own **IIS server** in Saudi Arabia with its HTTPS certificate, as for its other ASP.NET Core apps (ADR-09) | | Sent — default applied until answered |
| TQ-08 | Base map (Q-11, ADR-02) | **Is an ArcGIS account / API key available for this project?** (Location Platform key with the "Static basemap tiles" privilege restricted to the app's domain — **or the organization's usual per-user `esriToken` approach**, or its own ArcGIS basemap service URL.) | Esri basemaps would match the organization's other apps, but need an account, key or token and Esri terms | **Until answered:** Leaflet with a configurable tile provider, OSM for dev/demo; Esri switched on by configuration | | **Answered 2026-12-13 (BO, D-44): no ArcGIS key has to be provided by the BO.** User decision D-46: ArcGIS Maps SDK with a free developer account for dev/demo; production licence = new question for the BO (next batch) |
| TQ-09 | Stack details (ADR-01) | Which framework, language and database do the organization's apps use? | ADR-01 aligns with the organization's stack | — | **Answered 2026-12-10** by a back-end developer (organization's "Emana" repository): ASP.NET Core 8 Web API (C#); Oracle with EF Core 8 migrations; JWT (7-day tokens); ArcGIS (`esriToken` per user); xUnit + EF Core InMemory / SQLite + coverlet; Postman; Jenkins → IIS on Windows; no Docker; React front ends. The earlier input "Node.js" was wrong. → **ADR-01 rev 3**. | **Answered** |
| TQ-10 | Plan length (`tasks.md`) | The Must scope is now estimated at **≈ 25.0 h ≈ 3.1 working days** (AI-assisted) **for implementation alone** (was ≈ 23 h with Node.js, ≈ 24.5 h before the delivery additions), plus **1.25 h** for the Phase 06 release task T-32. In his **first voice message** the manager said the **2 days cover implementation and testing**, so the real gap is **larger than 1.1 days**. How should scope or time be adjusted? | All REQs except one AC are Must (approved), so only non-functional extras can be cut without the Business Owner | **No default — manager decides.** Recommendation: **start with the full plan, measure actual velocity after M0 + M1** (T-01 … T-10, planned **9.75 h**), then **re-plan with the cut list** in `tasks.md`. | | **Answered 2026-12-13 (BO, D-45): time box kept — implementation + testing + delivery in 2 working days.** Re-plan in the next Phase 03 batch |
| TQ-11 | Arabic search (REQ-AST-08) | Should search **ignore Arabic letter variants** (أ / إ / آ / ا, ة / ه, ى / ي) **and diacritics**? | Field staff type without hamza or diacritics | **Yes** — normalize for **search only**; stored names unchanged (technical-spec 2.4, 3.5; TC-89) | | **Answered 2026-12-13 (BO, D-43): yes** → BR-23 (requirements v1.4); tatweel → Q-23 |
| TQ-12 | .NET version (ADR-01) | **Build GeoAssets on .NET 10 LTS instead of .NET 8?** The organization's apps use .NET 8, but **.NET 8 reached end of support on 2026-11-10** (no more security fixes). .NET 10 is the current LTS (supported to 2028-11-14); EF Core 10 is supported by the Oracle provider (10.23.26xxx, Oracle 19c+). | A new app on an unsupported runtime conflicts with NFR-07; the organization's IIS servers need the matching Hosting Bundle | **.NET 10 LTS** (recommended). Code and design are the same for both; only `global.json`, target framework and package versions differ. If the organization must stay on .NET 8, it accepts the support risk in writing (R-15). | | **Decided 2026-12-13 (user, D-46): .NET 10 LTS** — ADR-01 revision in the next batch |

---

## 5. Quality checklist (v0.8)

| Check | Result |
|---|---|
| Every Phase 02 "input for Phase 03" item (DR-13, DR-17, DR-18, DQ-07) is handled by an ADR | ✅ ADR-03, ADR-01/05/08, ADR-02, ADR-05 (section 3) |
| Every role restriction enforced in the API, not only in the UI | ✅ ADR-05 (roles per endpoint, fallback policy, start-up check, BR-17/18 in transactions), ADR-08 (full permission matrix incl. deactivated user) |
| Boundary enforced on the server only (review note a) | ✅ ADR-03 — front end shows `MSG-06` from the API |
| CSP allows what the map needs (review note d) | ✅ ADR-05 CSP table (unchanged) |
| Licences and costs stated and acceptable | ✅ Section 2 — all free; no LGPL and no commercial licence in the chosen stack; Oracle provider terms noted for later (L-05) |
| Alignment with the organization's stack | ✅ React + ASP.NET Core + EF Core + xUnit + IIS/Jenkins; deviations explained: SQLite (assignment), cookie sessions (DQ-06/07), SQLite instead of InMemory in tests |
| Fits about 2 working days; nothing over-engineered | ⚠️ ≈ 25.0 h (+ 1.25 h release) — TQ-10 open for the manager; one process, SQLite, no SSR, no spatial database |
| No business rule changed or invented | ✅ API, rules, MSG IDs and test cases unchanged; open points raised as TQs |
| Each decision has at least 2 options compared | ✅ 3–5 options per ADR |

---

## 6. What to review now
1. **ADR-01 rev 3** (stack after the corrected TQ-09 answer) — the user reviews it.
2. **TQ-12** (.NET 10 instead of .NET 8) — development team / manager.
3. **TQ-01** — install the .NET SDK (version per TQ-12) and keep Node.js LTS.
4. **TQ-10** — manager decides plan length / scope (new estimate ≈ 25.0 h + 1.25 h release).
5. TQ-02 … TQ-08, TQ-11 — Business Owner (TQ-08 now also allows the organization's `esriToken` approach).
6. Joint review: start with [`docs/REVIEW-GUIDE.md`](../REVIEW-GUIDE.md).
