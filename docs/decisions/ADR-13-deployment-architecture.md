# ADR-13 — Deployment architecture

| Item | Value |
|---|---|
| Status | **Decided by the user (2026-12-13, D-60)** — one package / one process for this delivery and the demo; production may deploy the SPA and the API separately (documented below); approved in the joint approval, 2026-12-13 (D-80). |
| Date | 2026-12-13 (revision 1) |
| Serves | NFR-05, NFR-06, NFR-07, NFR-08; Phase 06 |
| Related | `context.md`; ADR-01, ADR-11 (Oracle), ADR-06 (image files), ADR-05 (sessions, Data Protection keys), ADR-09 (build, reviewer package), ADR-12 (repository — separate choice), ADR-14 (network — separate choice); TQ-07, Q-C5 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-13 | First version. Production now uses **Oracle** (ADR-11), so the app server no longer holds the database. Options for one or several app servers compared. ADR-09 keeps the build, demo and reviewer package. |
| 2 | 2026-12-13 | **User decision D-60:** A (one package, one process) for this delivery and the demo; **production may deploy the SPA and the API separately** — documented as variant B-same-domain (below), which keeps one domain and `/api` (ADR-14). |

## Context (from `context.md`)
- The organization deploys **ASP.NET Core to IIS on Windows** with **Jenkins**; **no Docker** (DT-1).
- Production database: **Oracle** on the organization's database server (ADR-11).
- Stateful parts that live on the app server: **image files** (ADR-06), **Data Protection keys** (protect the session
  cookie, ADR-05), **log files**. Session rows are in the database.
- 50 user accounts, 10,000 assets initially (NFR-05); no availability target exists in the requirements.

## Options on the 9 criteria

| Criterion | **A. One IIS site: one ASP.NET Core app serves SPA + API + images; Oracle on the DB server** | B. Two IIS sites: static SPA site + API site | C. Several app servers behind a load balancer (web farm) | D. Cloud PaaS / containers |
|---|---|---|---|---|
| 1. Fit | **High**; one URL, same origin, no CORS | Medium: CORS or path routing; cookies across sites | High availability, not required | High |
| 2. Organization's technologies | **High** (IIS, Hosting Bundle, Jenkins) | High (IIS) | Medium (needs a load balancer: UNKNOWN) | **Low** (no Docker; data residency TQ-07) |
| 3. Team skills | High | High | Medium | Low |
| 4. Development and maintenance | One deploy step | Two deploy steps, versions must match | Shared folders and keys to manage | New platform |
| 5. Security and performance | One origin: strict CSP, `SameSite` cookie, no CORS | CORS / cookie scope to configure | Good | Good |
| 6. Scalability | Vertical (bigger server); horizontal later via C | Same as A | **Horizontal** | Horizontal |
| 7. Cost | Existing server + licences | same | Extra servers + balancer | Monthly cost |
| 8. Testing and delivery | E2E tests the same shape as production | Extra config to test | Needs farm tests | — |
| 9. Continuity | Standard IIS hosting | same | same | Vendor-dependent |

## Recommendation
**A — one IIS site with one ASP.NET Core 10 app (in-process, .NET 10 Hosting Bundle), Oracle on the organization's
database server, the data folder (images, keys, logs) on the app server outside the site folder.**

```
Browser ──HTTPS──> [reverse proxy, if any — ADR-14] ──> IIS site "GeoAssets" (ASP.NET Core 10, in-process)
                                                         ├─ /            built React app (wwwroot)
                                                         ├─ /api/*       Web API
                                                         └─ DataDir\     images\, keys\, logs\   (Modify rights: app-pool identity only)
                                                         │
                                                         └──Oracle Net──> Oracle database (organization's DB server)
Browser ──HTTPS──> ArcGIS basemap/services (Esri cloud or organization's ArcGIS Enterprise — ADR-02, ADR-14)
```

- Built by Jenkins with the documented steps (ADR-09), deployed with the organization's usual step (e.g. app offline +
  copy).
- Oracle schema changes: the idempotent SQL script from CI, run by the DBA **before** the new version starts (ADR-11).
- Demo / review: the self-contained `win-x64` package on `localhost` with SQLite (ADR-09) — not a production shape.
- **Prepared for C** (not built now): sessions already in the database; the app keeps no in-memory state between
  requests. Moving to C needs a shared image folder (or BLOB/object storage, ADR-06) and shared Data Protection keys.

**User decision (2026-12-13, D-60):**
1. **This delivery and the demo: A** — one package, one process (the API serves the built SPA).
2. **Production may deploy the SPA and the API separately** (variant **B-same-domain**), documented for the organization:

| Part | Where | How |
|---|---|---|
| SPA | Static IIS site (or the proxy's static hosting) | Contents of the Vite build output (`web/dist`), with a fallback rule: unknown paths → `index.html` |
| API | IIS site with the ASP.NET Core 10 app | Same `dotnet publish` output; setting **`Hosting:ServeSpa = false`** (the app then serves only `/api`) |
| Domain | Reverse proxy (ADR-14) | `https://<one host>/` → SPA site, `https://<one host>/api/*` → API site |

   Because both stay on **one domain**, nothing else changes: no CORS, same cookie, same CSP (sent by the API for
   `/api`, and set as headers on the static site for `/` — the release notes list them). The SPA calls relative
   `/api/...` URLs, so no build-time API address is needed. Cost now: one setting and one release-notes section
   (≈ 0.25 h); no second package is built in this delivery.

## Consequences
- IIS servers need the .NET 10 Hosting Bundle (Q-C5).
- One app-pool worker process (no web garden) — simple and enough for the initial volume.
- Backups: Oracle (DBA) + `DataDir` (images, keys) together (ADR-11 backup section).

## Revisit triggers
| Trigger | Then |
|---|---|
| The BO sets an availability target (e.g. no downtime during deploys) | C (two app servers) |
| Measured response times above NFR-06 under real use, with the server CPU-bound | Bigger server, then C |
| Organization policy requires static content on a separate site / CDN | B |
