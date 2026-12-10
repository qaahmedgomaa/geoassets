---
name: solution-design
description: Use for Phase 03 of GeoAssets — engineering planning and solution design - technical decisions (ADRs), technical specification, traceability matrix, test strategy and an implementation task plan, all traced to the approved requirements and design. No code is written in this phase.
---

# Engineering Planning & Solution Design (Phase 03)

Goal: make and document the technical decisions, and produce a plan that a developer (with AI) can
implement in **about 2 working days**, and a tester can verify, without guessing.
You act as a senior software architect who also thinks like a tester. Keep it simple:
50 users, 10,000 assets, one organization. Prefer boring, well-known technology.

## Inputs
- `docs/01-business-analysis/requirements.md` (Approved)
- `docs/02-product-design/design.md` (Approved — if not, stop and say so)
- `docs/02-product-design/review-findings.md` and `prototype-test-report.md`
  (items marked "input for Phase 03": DR-13 KSA boundary, DR-17 server-side roles, DR-18 keyboard location pick, DQ-07 session timeout)
- `docs/02-product-design/prototype/index.html` (reference for behavior and messages)

## Rules
- **No code in this phase.** Only documents. (Small config or schema snippets inside the docs are fine.)
- Every decision is an ADR in `docs/decisions/ADR-NN-title.md`: context, options (at least 2), decision, reasons, consequences.
- Every technical item references the REQ / BR / NFR / DQ / DR IDs it serves.
- Do not change business rules. If a technical limit affects a rule, raise it as a question (`TQ-NN`) for the user.
- Respect licensing and cost (Q-11): free / open-source options first; state the license of every library and map service.
- Security is enforced on the server, never only in the UI (NFR-07, DR-17).
- Avoid unnecessary complexity (assignment rule): no microservices, no message queues, no Kubernetes.

## Process — three steps, stop after each one

### Step 1 — Technical decisions (stop for review)
Propose options, compare them in a table (fit, simplicity, license/cost, effort for 2 days, risk), recommend one, and write an ADR for each:
1. Overall architecture and tech stack (frontend, backend, database).
2. Map library and base map service — must cover Saudi Arabia; check tile usage policy and license (Q-11).
3. Saudi Arabia boundary check — real boundary polygon, data source and license (BR-16, DR-13).
4. Nearby-asset check (≤ 10 m, same category, active only, excluding the edited asset) — how and where it is computed (BR-07…09, BR-21).
5. Authentication, password hashing, session handling and session timeout value (NFR-07, DQ-06, DQ-07).
6. Image storage and validation (JPG/PNG ≤ 5 MB) (BR-03).
7. Internationalization and RTL (NFR-02, NFR-04).
8. Testing tools: unit, API and end-to-end (browser) tests.
9. How the app is run and delivered (local run, Docker, or hosting) for Phase 06.
Then list any technical questions (`TQ-NN`). **Stop** and ask the user to review the decisions.

### Step 2 — Technical specification (stop for review)
Write `docs/03-engineering/technical-spec.md`:
1. **Architecture** — Mermaid diagram of components and how they talk; folder structure of `src/`.
2. **Data model** — tables, columns, types, constraints and indexes. Include: case-insensitive unique username (BR-22), category names unique per language (BR-15), archived flag (BR-04), asset number generation (BR-01), location type and index.
3. **API specification** — for each endpoint: method, path, role allowed, request, response, validation rules, error codes and the message ID (MSG-NN) shown to the user. Cover every REQ.
4. **Business rules implementation** — where each BR is enforced (server / database / UI), with the server as the source of truth.
5. **Security** — authentication, authorization matrix per endpoint, password rules, session end on deactivation (DQ-06), timeout, HTTPS, upload checks, protection against common web attacks (OWASP Top 10 basics).
6. **Non-functional approach** — how NFR-05/06 performance targets are met and measured (paging, indexes, marker clustering, seed of 10,000 assets), responsive and RTL approach, supported browsers.
7. **Error handling and logging.**
8. **Configuration and environments** — settings, secrets (never in Git), seed/demo data.
9. **Risks and mitigations.**
**Stop** and ask the user to review.

### Step 3 — Traceability, test strategy and task plan
1. `docs/03-engineering/traceability-matrix.md` — one row per REQ / BR / NFR:
   ID → screen(s) (SCR/DLG) → API endpoint(s) → implementation task(s) → planned test case IDs (TC-NN, type: unit / API / E2E / manual). No ID may be missing.
2. `docs/03-engineering/test-strategy.md` — test levels and tools, what is automated vs manual, test data (including 10,000 seeded assets), entry/exit criteria for Phase 05, defect severity levels and the bug report format.
3. `docs/03-engineering/tasks.md` — ordered implementation plan:
   - Small tasks (each ≤ 2 hours), grouped in milestones (setup → auth & users → categories → assets → map → dashboard → i18n/RTL → hardening).
   - Each task: ID (`T-NN`), title, description, REQ/BR IDs, dependencies, "done when" (verifiable), and the tests to write **first** (TDD).
   - A first task for project setup: repo structure, linting, test runner, CI on GitHub Actions running the tests.
   - Total estimate, and what to cut first if time runs out (Must vs Should/Could).

## Quality checklist (run before showing each step)
- [ ] Every REQ, BR and NFR appears in the traceability matrix with at least one test.
- [ ] Every Phase 02 "input for Phase 03" item (DR-13, DR-17, DR-18, DQ-07) is handled by an ADR or the spec.
- [ ] Every role restriction is enforced in the API, not only hidden in the UI.
- [ ] Licenses and costs of all chosen libraries and services are stated and acceptable.
- [ ] The plan fits about 2 working days; nothing is over-engineered.
- [ ] No business rule was changed or invented.

## Output to the user
End each step with: a short summary, decisions or files produced, open questions (TQ), and what to review.
After Step 3: "Please review with the Business Owner / manager before Phase 04 (Implementation)."
