# ADR-09 — How the app is run and delivered

| Item | Value |
|---|---|
| Status | **Proposed** (Phase 03 Step 1, for review) |
| Date | 2026-12-10 |
| Serves | Phase 06 gate "app runs from a clean setup"; NFR-01, NFR-07 (HTTPS), NFR-08; Q-11 (cost) |
| Related | ADR-01, ADR-05, ADR-06, TQ-01, TQ-07 |

## Context
- Phase 06 requires the app to run from a clean setup, with documented steps.
- Development machine today: Windows, no Python, no Docker (TQ-01).
- **Docker Desktop licence (checked 2026-12-10, docs.docker.com):** free only for personal use, education,
  non-commercial open source, and small businesses (< 250 employees **and** < USD 10 million revenue);
  **government entities and larger organizations need a paid subscription.** Docker Engine (open source) is not
  affected by those terms.
- HTTPS is required for real use (NFR-07); hosting location for personal data is not decided (TQ-07).

## Options

| Criterion | A. Local run with Python: one setup script + one run command (Windows and Linux) | B. Container image (Dockerfile / Compose) | C. Cloud hosting (PaaS) |
|---|---|---|---|
| "Clean setup" for reviewers | Needs Python installed; then 2 commands | Needs a container runtime | Only a URL |
| Licence / cost | Free | Docker Desktop paid for a government org; free with Docker Engine on Linux or Podman (Apache-2.0) | Monthly cost; data location question (PDPL) |
| Effort | Low | Low-medium | Medium + account |
| Risk | Python version differences (pin ≥ 3.12) | Runtime licence/installation on Windows | Data residency, cost, credentials |

## Decision
1. **Primary (assignment and demo): Option A — local run.**
   - `scripts/setup` (PowerShell and shell versions): create a virtual environment, install pinned dependencies,
     create the database, create the first Admin, optionally load demo data.
   - `scripts/run`: start the app with a production-grade pure-Python server (**Waitress**, ZPL 2.1, works on Windows
     and Linux) on `http://localhost:8000`. Static files served by **WhiteNoise** (MIT).
   - Demo data command: small demo set (like the prototype) or **10,000 assets** for the performance check (NFR-06).
2. **Secondary (for the organization's server): a container file** usable with **Docker Engine on Linux or Podman**
   (both free). Data folder (SQLite file + media) is a mounted volume. Not needed to review the assignment.
3. **HTTPS:** in production the app runs behind the organization's HTTPS reverse proxy; the app's secure-cookie and
   HSTS settings are switched on by configuration. Local demo uses `http://localhost` only.
4. **Secrets and settings:** environment variables / a local `.env` file that is **never committed**; a committed
   `.env.example` lists every setting (secret key, debug off, allowed hosts, tile URL and attribution, session idle
   timeout, data folder).

## Reasons
- The cheapest and simplest path that a reviewer can repeat, with no licence cost; the container option keeps a clean
  route to a server without forcing Docker Desktop.

## Consequences
- Phase 06 release notes must list the Python version, the setup steps, the first-Admin creation, and how to back up
  the data folder (SQLite file + media).
- Production hosting, HTTPS certificate and data location are the organization's decision (TQ-07).
