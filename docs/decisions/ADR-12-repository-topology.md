# ADR-12 — Repository topology

| Item | Value |
|---|---|
| Status | **Decided by the user (2026-12-13, D-59)** — one repository; approved in the joint approval, 2026-12-13 (D-80). |
| Date | 2026-12-13 (revision 1) |
| Serves | Phase 04 (one CI, one definition of done), Phase 06 (one release), project tracking (Issues reference commits) |
| Related | `context.md` (Q-C3); ADR-01, ADR-10, ADR-11, ADR-13 (deployment — a separate choice), ADR-09 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-13 | First version: repository topology separated from application and deployment architecture (manager review: four topology choices kept apart). |

## Context
- One small product: one React front end, one ASP.NET Core back end, shared message IDs and API types, one team, 2 days.
- This repository `qaahmedgomaa/geoassets` already holds all lifecycle documents (CLAUDE.md), issues and project board.
- The organization's repository layout is UNKNOWN (Q-C3): Emana is a back-end repository; front ends may live elsewhere.
- **Repository topology does not decide deployment:** a single repository can still deploy to several servers, and
  separate repositories can deploy as one site. Deployment is ADR-13.

## Options on the 9 criteria

| Criterion | **A. One repository (docs + back end + front end + tests)** | B. Two repositories (front end, back end) + docs in one of them | C. One repository with package workspaces / several solutions per module | D. Many repositories (one per module) |
|---|---|---|---|---|
| 1. Fit | **High**: one change to an API and its screen is one commit / PR, traced to one Issue | Medium: an API change needs two coordinated PRs | High | Low for this size |
| 2. Organization's technologies | Neutral; may differ from theirs (Q-C3) | Possibly theirs (UNKNOWN) | Neutral | Unlikely |
| 3. Team skills | Simple | Simple | Needs workspace tooling | Needs versioning skills |
| 4. Development and maintenance | One CI, one version tag, one lockfile per toolchain | Two CIs, two versions to keep compatible | More config | Most overhead |
| 5. Security and performance | One place for secrets scanning and dependency checks | Two | One | Many |
| 6. Scalability | Fine up to several teams; can split later (`git filter-repo`) | Good for separate teams | Good | Good for many teams |
| 7. Cost | Free | Free | Free | Free |
| 8. Testing and delivery | **E2E tests the exact front end + back end of one commit**; one reviewer zip (ADR-09) | E2E needs matching versions from two repos | One | Complex |
| 9. Continuity | Easy to hand over (everything in one place) | — | — | — |

## Recommendation
**A — one repository**, as today:
```
docs/  .github/  scripts/
src/GeoAssets.Api/  src/GeoAssets.Application/  src/GeoAssets.Data/  src/GeoAssets.Migrations.Sqlite/  src/GeoAssets.Migrations.Oracle/
web/   tests/
```
(details: technical-spec section 3).

**User decision (2026-12-13, D-59): A — one repository.**

## Consequences
- One `main` branch, one CI workflow file per purpose (`ci.yml`, `release.yml`), version tags `v*` for releases.
- If the organization requires separate repositories (Q-C3), the split is mechanical: `web/` → front-end repository,
  `src/` + `tests/` → back-end repository; API types (ADR-10) then need a shared contract (OpenAPI).

## Revisit triggers
- The organization's rule is one repository per tier (Q-C3).
- Separate teams own front end and back end with different release dates.
