# ADR-08 — Testing tools (unit, API, end-to-end)

| Item | Value |
|---|---|
| Status | **Accepted (pending joint Business Owner review)** |
| Date | 2026-12-10 (revision 4 — ASP.NET Core stack, ADR-01 rev 3) |
| Serves | Phase 04 gate "all tests pass", Phase 05; DR-17 (API tests), NFR-01, NFR-02, NFR-03, NFR-05, NFR-06; all REQ/BR (traceability-matrix.md) |
| Related | ADR-01, ADR-03, ADR-05, ADR-09 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | pytest + Playwright for Python; E2E for all main flows at 4 widths. |
| 2 | 2026-12-10 | Vitest (unit + API via Fastify `inject()`) and Playwright Test. **Review note (b):** unit + API tests with the full permission matrix are the main gate; E2E is a smoke set at 360 / 1366 px in AR and EN. |
| 3 | 2026-12-10 | XSS (TC-19, TC-65), boundary pairs (TC-87), security negatives (TC-88), Arabic search (TC-89), autocannon load test (TC-74); GitHub Issues for defects. |
| 5 | 2026-12-13 | autocannon load test removed (CR-01, NFR-05 corrected). Stack points superseded by the user's decision D-46 (tests on SQLite **and** Oracle) — full revision in the next batch. |
| 4 | 2026-12-10 | **ASP.NET Core stack (ADR-01 rev 3).** Server unit + API tests: **xUnit + `WebApplicationFactory`** on **SQLite** (not EF Core InMemory) + **coverlet**; `FakeTimeProvider` for the idle timeout. Front-end unit tests stay **Vitest**; E2E stays **Playwright Test**; autocannon kept for the load test; **Postman** optional. Gate, scope and TC IDs unchanged. |

## Context
- Phase 04 is done when all tests pass; Phase 05 needs repeatable tests and evidence.
- DR-17: API tests must call Admin actions as Viewer and without login.
- The organization tests with **xUnit + EF Core InMemory / SQLite + coverlet** and uses **Postman** collections (TQ-09).
- E2E tests are slow and fragile compared with API tests; in 2 days they must be few and valuable.

## Options — server tests

| Criterion | **A. xUnit + `WebApplicationFactory` + real SQLite file per test class + coverlet** | B. Same, with the **EF Core InMemory** provider | C. NUnit / MSTest + `WebApplicationFactory` | D. Postman / Newman collections as the API suite |
|---|---|---|---|---|
| Alignment with the organization | **High** (xUnit, coverlet, SQLite as in their projects) | High | Medium | Medium (they use Postman, but not as the gate) |
| Tests the real rules | **Yes**: unique indexes, FK RESTRICT, check constraints, transactions (BR-01, BR-11, BR-15, BR-18, BR-22) are enforced by SQLite | **No**: InMemory ignores unique / FK / check constraints and transactions, so TC-17 and TC-32 would pass falsely | Yes | Yes, but slower, needs a running server |
| Speed | Fast (in-process host, no network) | Fastest | Fast | Slow |
| Licence | xUnit Apache-2.0; Microsoft.AspNetCore.Mvc.Testing MIT; coverlet MIT | Same | NUnit MIT / MSTest MIT | Postman terms / Newman Apache-2.0 |

## Decision
**Option A** for server unit and API tests; front-end and browser tools unchanged.

### Main gate (Phase 04 "all tests pass") — unit + API
- **Server unit tests (xUnit, `tests/GeoAssets.UnitTests`)** — rules and services: nearby distance and filters
  (9.9 / 10.0 / 10.1 m), boundary test points (ADR-03), username key (BR-22), last active Admin (BR-18), Riyadh date and
  ISO parsing (BR-14, DR-12), Arabic search normalization (TC-89), image pipeline incl. EXIF removal (BR-03),
  password hasher settings, session ticket store.
- **API tests (xUnit + `WebApplicationFactory<Program>`, `tests/GeoAssets.ApiTests`)** — every endpoint in-process
  (no network) on a **fresh SQLite file per test class** (temporary data folder, migrations applied), with a helper that
  logs in and carries the cookie and the `X-CSRF-TOKEN` header. Status codes, envelopes, message IDs, nearby 409 +
  confirm, `MSG-06` for Amman, and the **full permission matrix**: a data-driven test (`[Theory]` + `MemberData`) that
  calls **every endpoint × {anonymous, Viewer, Admin, deactivated user}**; it **fails if an endpoint registered in the
  app is missing from the matrix table** (read from `EndpointDataSource`). The start-up role check is tested too (TC-21).
- **Time:** the app uses `TimeProvider`; tests replace it with **`FakeTimeProvider`** to move the clock 29 / 31 minutes
  (idle timeout, TC-26) and across midnight in Riyadh (TC-10).
- **Assertions:** xUnit's own `Assert`. **Not used:** FluentAssertions **v8+** (commercial licence for commercial use
  since 2025; v7 is Apache-2.0) and Moq (past SponsorLink controversy). Real SQLite replaces most mocks; if a fake is
  needed, NSubstitute (BSD-3-Clause).
- **Coverage:** coverlet (`coverlet.collector`), report in CI; target in test-strategy.md.
- **Front-end unit tests (Vitest + jsdom + Testing Library):** catalog parity, DD/MM/YYYY parsing, basemap config,
  i18n renders no HTML (TC-14, TC-11 front-end part, TC-18, TC-19).

### E2E smoke set — Playwright Test (unchanged scope)
Runs against the **published app** (`dotnet publish` output with the built React files) started by Playwright's
`webServer` on a free port with a temporary data folder and a small seed. **4 projects: 360 px and 1366 px × AR (RTL)
and EN (LTR).** Smoke tests TC-60 … TC-65 (login/logout, add with nearby warning, search and filter in list and map,
delete, Viewer restrictions, stored XSS). Each fails on a browser console error or CSP violation. Chromium in CI.

### Volume check (rev 5, CR-01)
No load test with concurrent connections: the input gives an initial volume (50 user accounts, 10,000 assets), not a
number of simultaneous users. TC-74 checks all views with the seeded volume and measures the NFR-06 timings.

### Optional — Postman
A small **Postman collection** (`tests/postman/`) for exploratory API checks with the installed Postman CLI, in the
organization's usual format (TC-84). **Not part of the gate.**

### Lint and CI
- `dotnet format --verify-no-changes` and the built-in .NET analyzers (warnings as errors) for C#; ESLint for the front end.
- Vulnerable packages: `dotnet list package --vulnerable --include-transitive` and `npm audit --omit=dev --audit-level=high`.
- **GitHub Actions** (this repository): restore → format check → build → xUnit (unit + API, coverage) → npm ci → ESLint →
  Vitest → Vite build → publish → Playwright smoke → vulnerability checks. **Jenkins** steps for the organization are the
  same commands (ADR-09).

## Reasons
- Rules and permissions live on the server, so server tests are the most reliable and fastest proof (DR-17); real SQLite
  makes constraint and transaction tests meaningful.
- Same tools as the organization's .NET projects (xUnit, coverlet) and as React projects (Vitest, Playwright).

## Consequences
- Two toolchains in CI (.NET SDK and Node LTS); both pinned (`global.json`, `.nvmrc`).
- Playwright Chromium installed once (`npx playwright install chromium`).
- The 10,000-asset seed is a separate command for Phase 05 performance checks.

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| xUnit (same major as the organization's projects) | Server unit + API test framework | Apache-2.0 |
| Microsoft.AspNetCore.Mvc.Testing (`WebApplicationFactory`) | In-process API tests | MIT |
| Microsoft.Extensions.TimeProvider.Testing (`FakeTimeProvider`) | Controlled clock | MIT |
| coverlet.collector | Coverage | MIT |
| Microsoft.NET.Test.Sdk | Test host | MIT |
| NSubstitute (only if a fake is needed) | Test doubles | BSD-3-Clause |
| Vitest, jsdom, @testing-library/react | Front-end unit tests | MIT |
| @playwright/test | E2E smoke | Apache-2.0 |
| ESLint, eslint-plugin-react-hooks | Front-end lint | MIT |

| Postman CLI (optional, manual) | Exploratory API checks | Postman terms (free tier) |
| GitHub Actions / GitHub Issues | CI / defect tracking | Service terms |
