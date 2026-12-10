# ADR-01 — Overall architecture and tech stack

| Item | Value |
|---|---|
| Status | **Accepted (pending joint Business Owner review)** |
| Date | 2026-12-10 (revision 2 — new input: organization's existing stack) |
| Serves | All REQs; NFR-01, NFR-03, NFR-05, NFR-06, NFR-07, NFR-08; DR-17 |
| Related | ADR-02 (map), ADR-05 (auth), ADR-07 (i18n), ADR-08 (testing), ADR-09 (delivery), TQ-01 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | First proposal: Django + DRF + plain JS + SQLite (option D below). |
| 2 | 2026-12-10 | New input from the user: the organization's existing applications use **React** (front end), **Node.js** (back end) and **Esri / ArcGIS** (maps). Added the criterion **"alignment with the organization's stack, skills and maintenance"** and re-evaluated. Decision changed to option A. |

## Context
- About 2 working days of implementation (with AI). 50 users, 10,000 assets, one organization.
- Needs: login and sessions, two roles enforced **on the server** (NFR-07, DR-17), forms with validation,
  image upload, a map, bilingual UI with RTL, and API-level tests (DR-17 asks for API tests that call Admin actions as Viewer).
- The Phase 02 prototype (`docs/02-product-design/prototype/index.html`) already has every screen, state and message,
  with an AR/EN message catalog (MSG-01 … MSG-39).
- **The organization's existing applications use React, Node.js and Esri / ArcGIS.** The team that will maintain
  GeoAssets after the assignment knows this stack. A second language or runtime (e.g. Python) would add skills,
  servers to patch and security updates to follow.
- Development machine: see TQ-01 (Node.js current LTS must be installed).

## Options

Criteria: fit, simplicity, licence/cost, effort for 2 days, risk, and (new) **alignment with the organization's stack,
skills and maintenance**.

| Criterion | **A. React (Vite, no SSR) + Node.js LTS + Fastify REST API + SQLite (via Knex)** | B. React (Vite) + Node.js LTS + Express REST API + SQLite (via Knex) | C. Next.js (React, SSR) + PostgreSQL | D. Django + Django REST Framework + plain JS + SQLite *(revision 1 choice)* |
|---|---|---|---|---|
| Alignment with org stack, skills, maintenance | **High**: React + Node, as in existing apps | **High**: React + Node, as in existing apps | Medium-high: React + Node, but SSR framework and its own conventions | **Low**: adds Python, Django and a second ecosystem to patch and staff |
| Fit to requirements | High: official plugins for sessions, CSRF, security headers, uploads, static files; JSON schema validation built in; `inject()` for API tests without a network | High, but CSRF and some security parts come from third-party packages (`csurf` is deprecated) | High, but more than needed (SSR not required: internal app, no SEO) | High: built-in auth, sessions, CSRF, ORM |
| Simplicity | One Node process serves API + built React files; one language (JavaScript) front and back | Same shape; more small packages to choose and wire | Server/client components, SSR, separate DB server | One process; but two languages in the org |
| Licence / cost | All free: React MIT, Vite MIT, Node.js MIT, Fastify MIT, Knex MIT, better-sqlite3 MIT, SQLite public domain | All free (MIT) | Free (MIT); PostgreSQL licence (free) | All free (BSD-3) |
| Effort for 2 days | Low-medium: React screens follow the prototype; API with schema validation | Low-medium | High | Low-medium |
| Risk | Low: mature framework, maintained official plugins | Low-medium: security depends on choosing and configuring third-party packages correctly | Medium-high for the time box | Low technically; **high maintenance risk** for this organization |

## Decision
**Option A — React single-page app built with Vite (no SSR) + Node.js current LTS + a simple REST JSON API with
Fastify + SQLite through Knex (portable to PostgreSQL).**

- **Front end:** React (current major) + Vite, JavaScript (ES modules). Client-side routing with React Router.
  No SSR, no state-management library (React state + a small `fetch` wrapper are enough). Screens and messages follow
  the Phase 02 prototype. The map uses Leaflet directly (ADR-02).
- **Back end:** Node.js **current LTS** (pinned in `package.json` `engines` and `.nvmrc`; see TQ-01), Fastify (current
  major). REST endpoints under `/api/...`, request bodies validated with Fastify's built-in JSON schemas.
  All role checks and business rules are enforced here (NFR-07, DR-17).
- **Database:** SQLite file (WAL mode) through **Knex** (query builder + migrations) with the **better-sqlite3**
  driver. Only portable SQL features are used (no SQLite-only functions in queries; case-insensitive username handled
  by a stored normalized key, ADR-05), so moving to PostgreSQL later = change the Knex client and connection settings.
- **Shape:** one Node process serves the API, the built React files (`@fastify/static`) and the uploaded images
  (through an authenticated route, ADR-06). In development, the Vite dev server proxies `/api` to Fastify.
  No microservices, no message queue, no separate front-end server in production.
- **Language:** plain JavaScript (ES modules) on both sides, to keep the 2-day build simple. If the organization's
  standard is TypeScript, it can be adopted at project setup (Phase 04 task T-01) without changing this design.

### Why Django (option D) is no longer chosen
Django still meets every functional requirement, and its built-in security was the main reason for revision 1.
It is no longer chosen because:
1. **Maintenance and skills:** the organization builds and maintains React + Node.js applications. A Python/Django app
   would be the only one of its kind, needing different skills, a second runtime to patch, and separate security
   follow-up.
2. **The security gap closed:** the Fastify ecosystem has **official, maintained plugins** for the parts Django gave us
   for free (sessions, CSRF, security headers, uploads, rate limiting). Password hashing uses Node's built-in
   `crypto.scrypt` (ADR-05). The remaining security work is configuration, covered by API tests (ADR-08).
3. **Front end:** Django option D used plain JS; React matches the organization's front-end skills and makes the
   prototype's interactive parts (map picking, nearby dialog, unsaved-changes guard) easier to maintain.

### Why Fastify rather than Express (option B)
Both are free and well known. Fastify is chosen because its **official** plugins cover sessions, CSRF, helmet,
multipart and static files, request validation is built in, and `app.inject()` makes API tests fast and simple.
Express would need third-party choices for CSRF (the old `csurf` package is deprecated) and validation.
If the organization's existing Node services are standardized on Express, switching now costs little (no code yet);
the API design in Step 2 does not depend on the framework.

## Reasons
- Matches the organization's stack, so the team can maintain it after delivery (new criterion).
- One language front and back; one process; no build or runtime beyond Node.js.
- A JSON API gives one place where **every** role check and business rule is enforced (BR-12, BR-17, BR-18, BR-22),
  testable directly by API tests (Vitest + `inject()`, and optionally the Postman CLI already on this machine).
- SQLite is enough for 50 users and 10,000 assets, needs no database server, and keeps "runs from a clean setup"
  (Phase 06) easy; Knex keeps the PostgreSQL route open.

## Consequences
- Node.js current LTS must be installed on the development machine (TQ-01). Python is **not** needed.
- `better-sqlite3` is a native module; it ships prebuilt binaries for current Node LTS on Windows, Linux and macOS.
  The Node version is pinned so `npm ci` finds them.
- Writes are serialized by SQLite. That is acceptable for 50 users and makes the "last active Admin" check (BR-18)
  safe inside one transaction.
- Server messages are returned as **message IDs** (e.g. `MSG-21`) plus parameters; the front end shows the text in
  the user's language (ADR-07).
- If the organization later needs several app servers or heavy concurrent writes, the database moves to PostgreSQL
  (new ADR); the API does not change. Server-side sessions are in the database, so they work with several servers too.

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| Node.js (current LTS) | Runtime | MIT |
| Fastify | HTTP server, routing, JSON schema validation | MIT |
| @fastify/static | Serve built React files | MIT |
| Knex | Query builder, migrations | MIT |
| better-sqlite3 | SQLite driver | MIT |
| SQLite | Database | Public domain |
| React, React DOM | UI | MIT |
| React Router | Client routing | MIT |
| Vite, @vitejs/plugin-react | Dev server and build | MIT |
