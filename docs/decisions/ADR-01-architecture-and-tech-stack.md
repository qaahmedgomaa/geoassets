# ADR-01 — Overall architecture and tech stack

| Item | Value |
|---|---|
| Status | **Proposed** (Phase 03 Step 1, for review) |
| Date | 2026-12-10 |
| Serves | All REQs; NFR-01, NFR-03, NFR-05, NFR-06, NFR-07, NFR-08; DR-17 |
| Related | ADR-05 (auth), ADR-07 (i18n), ADR-08 (testing), ADR-09 (delivery), TQ-01 |

## Context
- About 2 working days of implementation (with AI). 50 users, 10,000 assets, one organization.
- Needs: login and sessions, two roles enforced **on the server** (NFR-07, DR-17), forms with validation,
  image upload, a map, bilingual UI with RTL, and API-level tests (DR-17 asks for API tests that call Admin actions as Viewer).
- The Phase 02 prototype (`docs/02-product-design/prototype/index.html`) already has every screen, state and message in
  plain HTML/CSS/JS with an AR/EN message catalog (MSG-01 … MSG-39).
- Environment found on the development machine (2026-12-10): **Node.js 16 (end of life), no Python, no Docker.**
  Every option below needs something installed (see TQ-01).

## Options

| Criterion | A. Django + Django REST Framework + plain JS front end + SQLite | B. Node.js + Express + plain JS front end + SQLite | C. Next.js (React) + Prisma + PostgreSQL | D. Django server-rendered pages (no JSON API) + SQLite |
|---|---|---|---|---|
| Fit to requirements | High: built-in auth, sessions, password hashing, CSRF, ORM, constraints, file uploads, test client | Medium-high: everything possible, but assembled from many packages | High, but more than needed | High for forms; weak for API tests (DR-17) and the dynamic map / dialogs |
| Simplicity | One backend framework with "batteries included"; no front-end build step | Many small packages (session store, CSRF, hashing, upload, validation) to wire together correctly | Build tooling, React, server/client components, separate DB server | Simple, but interactive parts (map picking, nearby dialog, unsaved-changes guard) mix server templates and JS |
| Licence / cost | All free: Django BSD-3, DRF BSD-3, SQLite public domain | All free (MIT / BSD-style) | Free (MIT / Apache-2.0); PostgreSQL licence (free) | All free |
| Effort for 2 days | Low-medium: reuse prototype UI, add API calls | Medium: more security code to write and test by hand | High | Low-medium, but re-writes the prototype UI as templates |
| Risk | Low: mature, well-documented security defaults | Medium: security gaps if one package is missed or misconfigured (sessions, CSRF) | Medium-high for the time box | Low technically; higher test risk (no clean API) |

## Decision
**Option A — Django (Python) + Django REST Framework for a JSON API, a plain HTML/CSS/JavaScript front end
(no build step) that grows from the Phase 02 prototype, and SQLite as the database.**

- **Runtime:** Python 3.12 or newer. Django on its current LTS line (5.2 LTS); DRF current 3.x.
- **Shape:** one process serves the API (`/api/...`), the front-end files and the uploaded images (through an
  authenticated view, ADR-06). No microservices, no message queue, no separate front-end server.
- **Database:** SQLite file (WAL mode), with constraints and indexes defined in Django migrations.
  The schema stays portable to PostgreSQL if the organization later needs it (same Django models).

## Reasons
- Security-critical parts come from the framework, not from our own code: session auth, password hashing,
  CSRF protection, `is_active` handling, and input validation (NFR-07, DR-17, DQ-06).
- A JSON API gives one place where **every** role check and business rule is enforced (BR-12, BR-17, BR-18, BR-22),
  and it can be tested directly by API tests (pytest, and optionally the Postman CLI already on this machine).
- The prototype's screens, messages and states can be reused almost as they are; only data access changes.
- SQLite is enough for 50 users and 10,000 assets (thousands of reads per second on one machine; writes are rare),
  needs no server, and makes "runs from a clean setup" (Phase 06) easy.

## Consequences
- Python 3.12+ must be installed on the development machine (TQ-01). Node.js is not needed for the app.
- Writes are serialized by SQLite. That is acceptable for 50 users and makes the "last active Admin" check (BR-18)
  safe inside one transaction.
- Server messages are returned as **message IDs** (e.g. `MSG-21`) plus parameters; the front end shows the text in
  the user's language (ADR-07).
- If the organization later needs several app servers or heavy concurrent writes, the database moves to PostgreSQL
  (new ADR); models and API do not change.
