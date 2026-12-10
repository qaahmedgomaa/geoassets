# ADR-09 — How the app is run and delivered

| Item | Value |
|---|---|
| Status | **Accepted (pending joint Business Owner review)** |
| Date | 2026-12-10 (revision 2 — Node.js stack) |
| Serves | Phase 06 gate "app runs from a clean setup"; NFR-01, NFR-07 (HTTPS), NFR-08; Q-11 (cost) |
| Related | ADR-01, ADR-02, ADR-05, ADR-06, TQ-01, TQ-04, TQ-07, TQ-08 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | Local run with Python (Waitress, WhiteNoise); container optional. |
| 2 | 2026-12-10 | Local run with **Node.js current LTS** and npm scripts; one Node process serves API + built React app. Container still optional (Docker Engine / Podman, not Docker Desktop). |

## Context
- Phase 06 requires the app to run from a clean setup, with documented steps.
- Development machine: Windows; Node.js current LTS to be installed (TQ-01); no Docker.
- **Docker Desktop licence (checked 2026-12-10, docs.docker.com):** free only for personal use, education,
  non-commercial open source and small businesses (< 250 employees **and** < USD 10 million revenue);
  **government entities and larger organizations need a paid subscription.** Docker Engine (open source) is not affected.
- HTTPS is required for real use (NFR-07); hosting location for personal data is not decided (TQ-07).
- The organization already runs Node.js applications, so it has a way to host and patch them.

## Options

| Criterion | **A. Local run with Node.js: `npm ci` + setup script + `npm start`** | B. Container image (Dockerfile / Compose) | C. Cloud hosting (PaaS) |
|---|---|---|---|
| Alignment with org stack | High: same runtime as existing apps | Medium-high | Depends |
| "Clean setup" for reviewers | Needs Node.js LTS; then 3 commands | Needs a container runtime | Only a URL |
| Licence / cost | Free | Docker Desktop paid for a government org; free with Docker Engine on Linux or Podman (Apache-2.0) | Monthly cost; data location question (PDPL) |
| Effort | Low | Low-medium | Medium + account |
| Risk | Node version differences (pinned) | Runtime licence/installation on Windows | Data residency, cost, credentials |

## Decision
1. **Primary (assignment and demo): option A — local run with Node.js.**
   - Node version pinned: `.nvmrc` and `package.json` `engines` (current LTS line, TQ-01).
   - `npm ci` — install exact dependency versions from `package-lock.json`.
   - `npm run setup` — create the data folder and database (Knex migrations), create the first Admin (asks for username
     and password, or reads them from environment variables in CI), optionally load the small demo set.
   - `npm run build` — Vite builds the React app into `dist/`.
   - `npm start` — one Node process (Fastify) serves `/api`, the built app and the protected images on
     `http://localhost:8000` (port is a setting).
   - `npm run seed:10k` — 10,000 assets for the performance check (NFR-06).
   - Development: `npm run dev` runs Fastify and the Vite dev server together (Vite proxies `/api`).
2. **Secondary (for the organization's server): a container file** for **Docker Engine on Linux or Podman** (both
   free), based on the official Node LTS image. The data folder (SQLite file + images) is a mounted volume. Not needed
   to review the assignment. Alternatively the organization runs `npm start` under the process manager it already uses
   for its Node apps (e.g. a Windows service or systemd).
3. **HTTPS:** in production the app runs behind the organization's HTTPS reverse proxy; `trustProxy`, secure cookies and
   HSTS are switched on by configuration. Local demo uses `http://localhost` only.
4. **Settings and secrets:** environment variables, read from a local `.env` file (Node's built-in `--env-file`, no
   extra package) that is **never committed**; a committed `.env.example` lists every setting: session secret, port,
   data folder, HTTPS mode, session idle timeout, map provider settings (ADR-02, incl. `MAP_ESRI_API_KEY`), log level.

## Reasons
- The cheapest and simplest path a reviewer can repeat, on the runtime the organization already operates, with no
  licence cost; the container route stays open without Docker Desktop.

## Consequences
- Phase 06 release notes list the Node.js version, the commands above, first-Admin creation, and how to back up the
  data folder (SQLite file + images).
- `better-sqlite3` and `sharp` are native modules with prebuilt binaries; `npm ci` on the pinned Node LTS downloads them.
  An offline server needs the npm cache or a built package from a connected machine (noted for TQ-07).
- Production hosting, HTTPS certificate and data location are the organization's decision (TQ-07); production map tiles
  are decided by TQ-04 / TQ-08.

## Tools (this ADR) and licences
| Tool | Use | Licence |
|---|---|---|
| Node.js current LTS, npm | Runtime, install, scripts | MIT / Artistic-2.0 (npm CLI) |
| concurrently (dev only) | Run Fastify + Vite in `npm run dev` | MIT |
| Docker Engine / Podman (optional) | Container run on a server | Apache-2.0 |
