# ADR-08 — Testing tools (unit, API, end-to-end)

| Item | Value |
|---|---|
| Status | **Proposed** (Phase 03 Step 1, for review) |
| Date | 2026-12-10 |
| Serves | Phase 04 gate "all tests pass", Phase 05; DR-17 (API tests), NFR-01, NFR-02, NFR-03, NFR-06; all REQ/BR (traceability in Step 3) |
| Related | ADR-01, ADR-05, ADR-09 |

## Context
- Phase 04 is done when all tests pass; Phase 05 needs repeatable tests and evidence.
- DR-17: API tests must call Admin actions as Viewer and without login.
- End-to-end tests must cover both languages/directions and mobile widths (NFR-02, NFR-03); the Phase 02 review
  already used Playwright successfully.
- The Postman CLI is installed on the development machine.

## Options

| Criterion | A. pytest + pytest-django (unit + API with Django test client) + Playwright for Python (E2E) | B. Postman collections (API) + Playwright (Node) (E2E) + Django tests (unit) | C. Selenium or Cypress for E2E |
|---|---|---|---|
| Fit | One runner (pytest) for all levels; fixtures shared (users, seeded assets) | Strong API tooling; three runners and two languages | Work, but Cypress has limited multi-tab/mobile options; Selenium is slower and more setup |
| Simplicity | One command: `pytest` | More moving parts in CI | Medium |
| Licence / cost | pytest MIT; pytest-django BSD-3; Playwright Apache-2.0; pytest-playwright Apache-2.0; pytest-cov MIT; all free | Postman CLI is free to use but needs a Postman account for some features; Newman Apache-2.0 | Selenium Apache-2.0; Cypress MIT (app), paid cloud optional |
| Effort | Low | Medium | Medium |
| Risk | Low | Duplication between API test suites | Medium |

## Decision
**Option A** as the automated suite, run by **one command (`pytest`)** locally and in CI:
- **Unit tests** — business rules in the service layer: nearby distance and filters (BR-07/08/21), boundary
  (BR-16, ADR-03 test points), username key (BR-22), last active Admin (BR-18), date parsing (DR-12), image checks (BR-03).
- **API tests** — Django REST Framework test client against every endpoint: status codes, message IDs, and a
  **permission matrix test** that calls every Admin endpoint as Viewer (403) and anonymous (401) (DR-17).
- **E2E tests** — Playwright for Python (Chromium in CI; Firefox/WebKit on demand) at widths 360, 400, 768 and
  1366 px, in AR (RTL) and EN (LTR), for the main flows (FLOW-01 … FLOW-08).
- **Coverage report:** pytest-cov (target set in the test strategy, Step 3).
- **Lint:** ruff (MIT) for Python; the front-end catalog parity check runs as a test.
- **CI:** GitHub Actions runs lint + unit + API + E2E on every push (free minutes for this repository's plan;
  the suite is small).
- **Postman (optional, manual):** a small Postman collection for exploratory API testing in Phase 05, run with the
  installed Postman CLI. It is **not** part of the pass/fail gate, to avoid two API suites.

## Reasons
- One language and one runner for all automated tests; fixtures reused across levels; Playwright already proved
  useful on the prototype.

## Consequences
- Playwright browsers must be installed once (`playwright install chromium`).
- E2E tests run against a test server with a seeded database (small seed for E2E; 10,000-asset seed for the
  performance checks of NFR-06, measured under documented conditions).
