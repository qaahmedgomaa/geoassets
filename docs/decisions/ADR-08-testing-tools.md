# ADR-08 — Testing tools (unit, repository/API, front end, end-to-end, visual)

| Item | Value |
|---|---|
| Status | **Decided by the user (2026-12-13, D-58)**; parts earlier: tests on both databases (D-46; Oracle run deferred to T-34 by D-67), visual comparison (D-52); scope of some tests is a BO option in plan.md (time box) — approved in the joint approval, 2026-12-13 (D-80) |
| Date | 2026-12-13 (revision 6) |
| Serves | Phase 04 gate "all tests pass in CI", Phase 05; DR-17, DR-50; NFR-01 … NFR-07; all REQ/BR (traceability-matrix.md) |
| Related | `context.md`; ADR-01, ADR-10, ADR-11, ADR-02, ADR-05, ADR-09; design.md 10.2 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | pytest + Playwright (Python); E2E for all main flows at 4 widths. |
| 2 | 2026-12-10 | Vitest + Fastify `inject()` + Playwright; unit + API with full permission matrix = main gate; E2E smoke 360/1366 × AR/EN. |
| 3 | 2026-12-10 | XSS, boundary pairs, security negatives, Arabic search, autocannon load test; GitHub Issues for defects. |
| 4 | 2026-12-10 | ASP.NET Core: xUnit + `WebApplicationFactory` on SQLite (not InMemory) + coverlet; `FakeTimeProvider`; Vitest; Playwright; Postman optional. |
| 5 | 2026-12-13 | Load test removed (CR-01); stack points superseded by D-46. |
| **7** | **2026-12-13** | **D-67 / D-70:** Oracle repository/API run moved to T-34 (after delivery). Until it passes, results are reported for **SQLite only**; Oracle is "designed for, not tested". E2E on 2 projects (D-67 O4); clean-machine check by hand (O5). |
| **6** | **2026-12-13** | **Batch 3.** (1) **Service unit tests with mocks** (NSubstitute) because services now depend on repository interfaces (ADR-01 rev 4). (2) **Repository and API tests run on SQLite and on Oracle** (D-46, ADR-11). (3) Front end in **TypeScript**: type check in CI (ADR-10). (4) **Visual comparison against the approved baselines in T-27** (D-52). (5) 9-criteria table; Microsoft's testing guidance verified. |

## Context (from `context.md`)
- The organization tests with **xUnit, EF Core InMemory / SQLite, coverlet**, and uses **Postman** (DT-1). The user has
  Postman CLI installed.
- Rules live in the services; permissions on the server (DR-17); time box 2 days → few, valuable E2E tests.

## Verified facts (checked 2026-12-13)
| Fact | Source |
|---|---|
| "We recommend that developers have good test coverage of their application running against their **actual production database system**." SQLite "does not guarantee the same results" as another database. In-memory provider: "**highly discouraged**". With the repository pattern, business logic can be tested with test doubles. | [EF Core: choosing a testing strategy](https://learn.microsoft.com/en-us/ef/core/testing/choosing-a-testing-strategy) |
| FluentAssertions v8+ needs a commercial licence for commercial use (v7 Apache-2.0) | Checked 2026-12-10 ([InfoQ report](https://www.infoq.com/news/2025/01/fluent-assertions-v8-license)); not used |
| xUnit Apache-2.0; NSubstitute BSD-3-Clause; coverlet MIT; Playwright Apache-2.0; Vitest MIT | Well-known licences, checked 2026-12-10; re-checked at pinning (T-01) |

## Options on the 9 criteria

| Criterion | **A. xUnit (unit with NSubstitute mocks; repository + API with `WebApplicationFactory` on SQLite and Oracle) + Vitest + Playwright** | B. Organization's set: xUnit + EF Core **InMemory** + coverlet + Postman | C. NUnit / MSTest + same | D. Postman / Newman collections as the API suite |
|---|---|---|---|---|
| 1. Fit (rules, permissions, DR-17) | **High**: rules in isolation + real constraints and transactions on both databases | Low: InMemory ignores unique/FK/check constraints and transactions → TC-17, TC-32 pass falsely | High | Medium (black box only) |
| 2. Organization's technologies | **High** (xUnit, coverlet; SQLite also used by them) | **Highest** | Medium | High (Postman) |
| 3. Team skills | High | High | Medium | High |
| 4. Development and maintenance | Medium: two database runs in CI | Simple | Medium | Collections drift from code |
| 5. Security and performance | Full permission matrix as data-driven test; fast in-process | Same speed, weaker | same | Needs a running server; slower |
| 6. Scalability | New Feature = new test classes; matrix grows automatically | — | — | — |
| 7. Licence / cost | Free (Apache-2.0 / MIT / BSD-3) | Free | Free | Postman terms / Newman Apache-2.0 |
| 8. Testing and delivery | One `dotnet test` + `npm test` + `npm run e2e` | Easy | Easy | Extra runner |
| 9. Product continuity | Widely used | — | — | Vendor product |

**Recommendation: A. User decision (2026-12-13, D-58): A confirmed.** Postman stays **optional** (TC-84) for exploratory checks with the user's Postman CLI.

## Decision

| Level | Tool | Database | What | When |
|---|---|---|---|---|
| **Service unit tests** | xUnit + **NSubstitute** (mocks of repository interfaces, `IImageStore`, `IBoundary`) + `FakeTimeProvider` | none | Every business rule BR-01 … BR-23 in isolation: nearby 9.9 / 10.0 / 10.1 m, BR-17/18 decisions, BR-21 change detection, dates across Riyadh midnight, Arabic search key (BR-23), username key (BR-22), password settings, image pipeline (real SkiaSharp on fixtures) | every push |
| **Repository tests** | xUnit + real `GeoAssetsDbContext` | **SQLite** (every push); **Oracle only from T-34** (after delivery, D-67) | Queries, unique/FK/check constraints, counter and last-Admin transactions, filtered/normal index use, empty string → NULL | every push (SQLite); every push to `main` and every pull request (Oracle) |
| **API tests** | xUnit + `WebApplicationFactory<Program>` | **SQLite** now; **Oracle from T-34** (same test classes; provider from `TEST_DB_PROVIDER`) | Every endpoint: status codes, envelopes, MSG IDs, save sequence, nearby 409 + confirm, Amman → MSG-06, **permission matrix** (every endpoint × anonymous / Viewer / Admin / deactivated; fails if an endpoint is missing from the table), start-up role check | as above |
| **Front-end unit** | Vitest + jsdom + Testing Library; `tsc --noEmit` | — | Catalog parity AR/EN, DD/MM/YYYY parsing, API client error mapping, map-module interface with a fake engine, no HTML injection | every push |
| **E2E smoke** | Playwright Test, 2 projects (360 px AR, 1366 px EN; D-67 O4 — the other two by hand) on the **published** app (SQLite) | SQLite | TC-60 … TC-65; fails on console error or CSP violation | every push to `main` |
| **Visual comparison (T-27, D-52)** | Playwright screenshot assertion | SQLite (demo seed) | Same views as `docs/02-product-design/screens/`. **First run:** human side-by-side review against the prototype baselines (design.md 10.2). After the BO accepts the first build, its screenshots become the pixel baselines; diffs reviewed by a person (expected / defect / noise); map tiles and dates masked | T-27; Phase 05 |
| **Volume check** | `seed-10k` + Playwright timings | SQLite (Oracle only after T-34) | NFR-05 / NFR-06 (CR-01: no concurrent-user load test) | Phase 05 |
| Exploratory API | Postman CLI (optional) | — | TC-84 | manual |

- **Test isolation:** SQLite = fresh file per test class; Oracle = fresh schema (or transaction rollback) per test class,
  migrations from the Oracle migration set applied once per run.
- **Oracle database for CI:** Oracle Database Free as a GitHub Actions service container (image and limits UNVERIFIED,
  ADR-11 F9) or an organization test schema (TQ-15). If none is reachable, the Oracle job is reported **blocked** — never
  silently skipped.
- **Coverage:** coverlet (`coverlet.collector`); report in CI; target in test-strategy.md.
- **Lint and supply chain:** `dotnet format --verify-no-changes`, analyzers as errors; ESLint (TypeScript parser);
  `dotnet list package --vulnerable --include-transitive`; `npm audit --omit=dev --audit-level=high`.
- **Not used:** EF Core InMemory (discouraged by Microsoft, ignores constraints); FluentAssertions v8+ (commercial); Moq.

### Reasons
- Rules are proven in isolation (fast, precise) **and** against both real databases (Microsoft's recommendation).
- Same main tools as the organization (xUnit, coverlet), plus Playwright for the browser.

## Consequences
- CI has two jobs in this delivery: build + SQLite tests + front end; E2E + visual. **T-34** adds the Oracle job. Estimated **+1 h** for the
  Oracle job and **+0.25 h** for visual comparison (Step 3 re-plan).
- Map E2E needs WebGL in headless Chromium (ArcGIS SDK, ADR-02 E7) — proved in T-20; Leaflet fallback trigger.
- Test-strategy.md is updated in Step 3 (levels, TC list, Oracle job, visual review).

## Revisit triggers
- Oracle job too slow for every pull request (> 10 min) → run it nightly + before release.
- E2E flaky more than twice a week → fewer E2E, more API tests.

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| xUnit | Unit, repository, API tests | Apache-2.0 |
| Microsoft.AspNetCore.Mvc.Testing, Microsoft.NET.Test.Sdk, Microsoft.Extensions.TimeProvider.Testing | API host, test SDK, fake clock | MIT |
| NSubstitute | Mocks of interfaces | BSD-3-Clause |
| coverlet.collector | Coverage | MIT |
| Vitest, jsdom, @testing-library/react | Front-end unit | MIT |
| TypeScript (`tsc --noEmit`) | Type check | Apache-2.0 (verified 2026-12-13) |
| @playwright/test | E2E + screenshot comparison | Apache-2.0 |
| ESLint, typescript-eslint | Lint | MIT |
| Oracle Database Free (CI only) | Oracle test database | UNVERIFIED terms (ADR-11 F9) |
| Postman CLI (optional) | Exploratory API | Postman terms (free tier) |
| GitHub Actions / Issues | CI, defects | Service terms |
