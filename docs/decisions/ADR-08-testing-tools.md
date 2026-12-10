# ADR-08 — Testing tools (unit, API, end-to-end)

| Item | Value |
|---|---|
| Status | **Accepted (pending joint Business Owner review)** |
| Date | 2026-12-10 (revision 2 — Node.js stack and review note b) |
| Serves | Phase 04 gate "all tests pass", Phase 05; DR-17 (API tests), NFR-01, NFR-02, NFR-03, NFR-06; all REQ/BR (traceability in Step 3) |
| Related | ADR-01, ADR-03, ADR-05, ADR-09 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | pytest + pytest-django + Playwright for Python; E2E for all main flows at 4 widths. |
| 2 | 2026-12-10 | Node tools: **Vitest** (unit + API via Fastify `inject()`) and **Playwright Test** (E2E). **Review note (b):** unit + API tests with the **full permission matrix** are the main gate; E2E is a **smoke set** at **360 and 1366 px in AR and EN**; everything else is manual in Phase 05. |
| 3 | 2026-12-10 | User review of Step 3: XSS smoke test added (TC-65), boundary pairs (TC-87), security negatives (TC-88), Arabic search normalization (TC-89), load test with **autocannon** (MIT) for 50 concurrent users (TC-74); defects tracked as **GitHub Issues** with a template and severity / priority labels. |

## Context
- Phase 04 is done when all tests pass; Phase 05 needs repeatable tests and evidence.
- DR-17: API tests must call Admin actions as Viewer and without login.
- E2E tests are slow and fragile compared with API tests; in 2 days they must be few and valuable.
- The Postman CLI is installed on the development machine.

## Options

| Criterion | **A. Vitest (unit + API with Fastify `inject()`) + Playwright Test (E2E)** | B. `node:test` (built in) + supertest (API) + Playwright Test | C. Jest + supertest + Cypress | D. Postman collections (API) + Playwright (E2E) |
|---|---|---|---|---|
| Alignment with org stack | High: same tools as a React/Vite project | High | High (common in older React projects) | Medium |
| Fit | One runner for server and React code; native ESM; works with Vite config | Fine for server; React tests need extra setup | Jest needs ESM/transform setup with Vite; Cypress limited multi-viewport/RTL matrix in one run | Good API tooling, but a second suite next to unit tests |
| Simplicity | `npm test` (Vitest) + `npm run e2e` (Playwright) | Similar, more glue | More config | More moving parts |
| Licence / cost | Vitest MIT; Playwright Apache-2.0; all free | MIT / Apache-2.0 | MIT; Cypress cloud paid (optional) | Postman CLI free with account; Newman Apache-2.0 |
| Risk | Low | Low | Medium | Duplication |

## Decision
**Option A.**

### Main gate (Phase 04 "all tests pass") — unit + API, Vitest
- **Unit tests** — business rules in the service layer: nearby distance and filters (BR-07/08/21; 9.9 / 10.0 / 10.1 m),
  boundary (BR-16, ADR-03 test points), username key (BR-22), last active Admin (BR-18), self-change block (BR-17),
  date parsing and Riyadh date (DR-12, BR-14), image checks incl. EXIF removal (BR-03), catalog key/placeholder parity (ADR-07).
- **API tests** — every endpoint through Fastify `app.inject()` (no network, real SQLite test database per run):
  status codes, message IDs, validation errors, nearby 409 + confirm, `MSG-06` for Amman, and the
  **full permission matrix**: a table-driven test that calls **every endpoint × {anonymous, Viewer, Admin,
  deactivated user}** and checks the expected status (401 / 403 / 2xx). A start-up check makes sure every route declares
  its roles (ADR-05), and a test fails if a route exists that is not in the matrix table.
- **Security tests** — CSRF token required, session ID changes at login, idle timeout, session ends after deactivation,
  security headers and CSP present.
- **Coverage:** `@vitest/coverage-v8`; target set in the test strategy (Step 3).

### E2E smoke set — Playwright Test
Runs against the production build with a small seed. **4 projects: 360 px and 1366 px × AR (RTL) and EN (LTR).**
| Smoke test | Covers |
|---|---|
| Login (Admin, Viewer) and logout | REQ-USR-01, BR-22 (other letter case) |
| Add asset with the nearby warning → "Save anyway" | REQ-AST-01, REQ-MAP-06, BR-07/09, DLG-01 |
| Search and filter in the **list and the map** | REQ-AST-03, REQ-AST-08, REQ-AST-09, REQ-MAP-02, REQ-MAP-05 |
| Delete (archive) an asset | REQ-AST-06, BR-04 |
| Viewer restrictions (no Admin actions visible; direct URL to an Admin screen refused) | BR-12, NFR-07 |
Each smoke test also fails on a browser console error or a CSP violation (ADR-05, map CSP).
Chromium only in CI; Firefox / WebKit on demand.

### Manual in Phase 05
Everything else: the other flows and widths (400, 768 px), keyboard location picking (DR-18), visual RTL checks, other
browsers, the 10,000-asset performance check (NFR-06, measured under documented conditions), exploratory testing.
A small **Postman** collection (installed Postman CLI) may be used for exploratory API checks; it is **not** part of the gate.

### Lint and CI
- **ESLint** (+ `eslint-plugin-react-hooks`) for server and front end.
- **GitHub Actions:** `npm ci` → lint → Vitest (unit + API) → build → Playwright smoke, on every push.

## Reasons
- The rules and permissions are enforced on the server, so server-level tests are the most reliable and fastest proof
  (DR-17). E2E is kept to the few flows where the browser adds risk (map, dialogs, RTL, mobile width).
- One JavaScript toolchain for the whole project, matching the organization's stack.

## Consequences
- Playwright Chromium must be installed once (`npx playwright install chromium`).
- E2E tests start the app with a temporary data folder and a small seed; the 10,000-asset seed is a separate script for
  Phase 05 performance checks.

## Libraries (this ADR) and licences
| Library | Use | Licence |
|---|---|---|
| Vitest | Unit + API test runner | MIT |
| @vitest/coverage-v8 | Coverage | MIT |
| @playwright/test | E2E smoke | Apache-2.0 |
| ESLint, eslint-plugin-react-hooks | Lint | MIT |
| Postman CLI (optional, manual) | Exploratory API checks | Postman terms (free tier) |
| GitHub Actions | CI | Service terms; free minutes on the repository's plan |
| autocannon (dev only) | Load test, 50 concurrent users (TC-74) | MIT |
| GitHub Issues | Defect tracking with issue template and severity / priority labels (test-strategy 7.2) | Service terms |
