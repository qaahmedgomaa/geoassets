# GeoAssets — Joint Review Guide (Phases 01–03)

| Item | Value |
|---|---|
| For | Manager / Business Owner — joint review of Phases 01, 02 and 03 (BO decision, voice message 2026-12-10, 19:30) |
| Date | 2026-12-10 |
| Purpose | Where every output is, what each phase decided, and **every decision still needed**, with a proposed default |
| Gate | **Phase 04 (Implementation) starts only when Phases 01, 02 and 03 are all marked Approved** after this review |

## How to use this guide
1. Read the one-page summary of each phase (sections 2–4).
2. Open the documents linked there where you want detail. The prototype opens in any browser (double-click, no server).
3. Go through the **decision table (section 5)**: for each row, accept the proposed default or give another answer.
4. Tell the team the result: approval (or changes) per phase and the answers in section 5. The team records them in the
   documents; nobody else marks a phase Approved.

## 1. Where everything is

| Phase | Output | Path | Status today |
|---|---|---|---|
| 00 | Original business input (source of truth) | [`docs/00-input/business-requirements.md`](00-input/business-requirements.md) | — |
| 01 | Clarification questions and BO answers (Q-01 … Q-22) | [`docs/01-business-analysis/clarifications.md`](01-business-analysis/clarifications.md) | All answered |
| 01 | Requirements specification v1.3 | [`docs/01-business-analysis/requirements.md`](01-business-analysis/requirements.md) | **Approved** (2026-12-10); v1.1–v1.3 changes from BO decisions in Phase 02 |
| 02 | Product design v1.4 (sitemap, flows, screens, messages, UI rules) | [`docs/02-product-design/design.md`](02-product-design/design.md) | Complete — pending joint review |
| 02 | Clickable prototype | [`docs/02-product-design/prototype/index.html`](02-product-design/prototype/index.html) | Demo logins: `admin` / `admin1234`, `viewer` / `viewer1234` |
| 02 | Design review findings DR-01 … DR-19 | [`docs/02-product-design/review-findings.md`](02-product-design/review-findings.md) | All fixed or handed to Phase 03, except DR-11 (BO observation) |
| 02 | Automated prototype test report | [`docs/02-product-design/prototype-test-report.md`](02-product-design/prototype-test-report.md) | Retest passed |
| 03 | Technical decisions summary, licences, TQs | [`docs/03-engineering/technical-decisions.md`](03-engineering/technical-decisions.md) | Complete — pending joint review |
| 03 | Architecture decision records ADR-01 … ADR-09 | [`docs/decisions/`](decisions/) | Accepted (pending joint BO review); **ADR-01 rev 3** (ASP.NET Core) to be reviewed by the user |
| 03 | Technical specification | [`docs/03-engineering/technical-spec.md`](03-engineering/technical-spec.md) | Complete — pending joint review |
| 03 | Traceability matrix | [`docs/03-engineering/traceability-matrix.md`](03-engineering/traceability-matrix.md) | Complete — pending joint review |
| 03 | Test strategy (82 planned test cases) | [`docs/03-engineering/test-strategy.md`](03-engineering/test-strategy.md) | Complete — pending joint review |
| 03 | Implementation task plan (incl. Phase 06 release task T-32) | [`docs/03-engineering/tasks.md`](03-engineering/tasks.md) | Complete — pending joint review |
| — | Work log (what was done, time, problems) | [`WORKLOG.md`](../WORKLOG.md) | Updated after each session |
| — | Working method and lifecycle rules | [`CLAUDE.md`](../CLAUDE.md), `.claude/skills/` | — |

## 2. Phase 01 — Business Analysis (one page)

**Goal:** turn the short business input into clear, testable requirements.

- **Scope:** register field assets (street lights, trees, signs …) with location, photo and condition; find them in a
  list and on a map with search and filters; a simple dashboard. 50 users, 10,000 assets, Saudi Arabia, Arabic (default)
  and English, desktop and mobile browsers.
- **Roles:** **Admin** (manages assets, categories and users) and **Viewer** (read-only, incl. map and dashboard).
  No self-registration; at least one active Admin always.
- **Content:** **27 functional requirements** (users 5, assets 9, categories 4, map 6, dashboard 3) with acceptance
  criteria incl. negative cases; **22 business rules** (BR-01 … BR-22); **10 non-functional requirements**
  (browsers, languages/RTL, mobile, Saudi context, capacity, performance targets, security, data protection, usability,
  map licensing).
- **How the gaps were closed:** 22 clarification questions (Q-01 … Q-22) in two rounds, all answered by the BO. Main
  answers: delete = archive; nearby = 10 m, same category, warning only; location must be inside Saudi Arabia; one image
  JPG/PNG ≤ 5 MB; no export/import/history.
- **Changes after approval** (all from BO decisions in Phase 02): v1.1 "My location" optional (DQ-04); v1.2 asset number
  shown only on Edit (DR-10, **BO to confirm**); v1.3 usernames case-insensitive, passwords case-sensitive (BR-22, DQ-10).
- **Out of scope:** export/import, extra reports, archive screen, status history/audit, password self-service, offline/native apps.

## 3. Phase 02 — Product Design (one page)

**Goal:** show how the requirements look and behave before any code.

- **Structure:** 9 screens (SCR-01 … SCR-09) and 7 dialogs (DLG-01 … DLG-07); role-based menu; 8 user flows (FLOW-01 …
  FLOW-08) with error paths.
- **Screen specifications:** layout for mobile and desktop, fields and validation, states (loading, empty, no results,
  errors), and the requirement IDs each screen covers (27/27 REQ covered).
- **Message catalog:** MSG-01 … MSG-40 in Arabic and English (MSG-40 "Page not found", P-10, added to the design in v1.6 / DR-51).
- **Design system and quality (Batch 2):** `design-system.md` (tokens, C-01 … C-37, patterns), component gallery in the prototype (`#/gallery`), `edge-cases.md` (DQ-11 open), `review-findings.md` DR-20 … DR-51, visual approval package `screens/` (design.md 10–11).
- **UI rules:** status by colour **and** shape, RTL/LTR rules, long-text wrapping, DD/MM/YYYY dates, toasts, dialogs,
  show/hide password.
- **Design questions:** DQ-01 … DQ-10, all answered by the BO (e.g. language remembered per device, 20 assets per page
  newest first, dashboard numbers + simple bars, discard-changes warning, session timeout left to engineering).
- **Prototype and review:** clickable prototype (AR/EN, Admin/Viewer, demo states). Manual review in a real browser and an
  automated Playwright run found DR-01 … DR-19; all fixed and retested, except: **DR-11** (no minimum name length —
  observation for the BO) and DR-13 / DR-17 / DR-18 (handed to Phase 03: real boundary, server-side permissions,
  keyboard location picking — all handled there).

## 4. Phase 03 — Engineering Planning & Solution Design (one page)

**Goal:** decide the technology and produce a plan a developer (with AI) can build and a tester can verify.

- **Stack (ADR-01 rev 3):** React (Vite) + **ASP.NET Core Web API (C#)** + **EF Core with SQLite** for the assignment
  (Oracle-ready by provider change) — the organization's own stack (React, ASP.NET Core, EF Core, xUnit, Jenkins → IIS).
  An earlier input said the back end was Node.js; it was corrected before any code was written. **.NET 8 is out of
  support since 2026-11-10 → .NET 10 LTS recommended (TQ-12).** One process, no cloud services required.
- **Map (ADR-02):** Leaflet with a configurable base map: OpenStreetMap for development and demo; **Esri basemaps can be
  switched on by configuration** if an ArcGIS key is available (TQ-08).
- **Business rules on the server:** real Saudi boundary polygon (ADR-03), nearby check ≤ 10 m with "Save anyway"
  (ADR-04), every role check and BR-17/18 enforced by the API and tested with a full permission matrix (ADR-05, DR-17).
- **Security:** server-side cookie sessions with a 30-minute idle timeout (not the organization's 7-day JWT, which cannot
  end access at once on deactivation or after 30 idle minutes), CSRF protection, hashed passwords (PBKDF2, 210,000
  iterations), security headers, uploads checked by content with photo location data (GPS) removed (ADR-05, ADR-06).
- **Languages:** the prototype's Arabic/English texts reused; Arabic default; DD/MM/YYYY (ADR-07).
- **Testing (ADR-08, test strategy):** unit + API tests (xUnit, real SQLite) are the main gate; a small browser smoke suite at phone and
  desktop width in both languages; manual checks for browsers, layout, map and performance (incl. a volume check with 50 user accounts and
  10,000 assets, NFR-05); bugs tracked as GitHub Issues.
- **Delivery (ADR-09):** **reviewers download one zip** from a GitHub Release and double-click `GeoAssets.exe` (no .NET
  or Node install; demo accounts in START-HERE.txt); **developers run one command** (`scripts/build.ps1 -Run`). An
  automatic **clean-machine check** on a fresh Windows machine proves "runs from a clean setup" on every release. For the
  organization: IIS on Windows, built by Jenkins with the documented steps; no Docker.
- **Plan:** 28 Must tasks (≤ 2 h each) in 8 milestones, **≈ 25.0 h**, plus one Phase 06 release task (1.25 h) —
  **above the 2-day budget** (TQ-10).
- **Licences:** all free / open source; no LGPL or commercial component (ImageSharp avoided); map and boundary data need
  attribution; Oracle provider terms only matter later (L-05).

## 5. Decisions needed

**Who:** BO = Business Owner · M = Manager · U = User / development team. "Default" = what the team does if you agree
or until you answer.

### 5.1 Phase approvals and open BO confirmations

| # | Decision | Where | Proposed default | Who |
|---|---|---|---|---|
| A-1 | Approve **Phase 01** (requirements v1.3, already Approved; confirm the later v1.1–v1.3 changes) | requirements.md §11 | Approve | BO |
| A-2 | Approve **Phase 02** (design v1.4, prototype, review findings) | design.md §9 | Approve | BO |
| A-3 | Approve **Phase 03** (ADRs, spec, matrix, test strategy, tasks) | technical-decisions.md | Approve, with the answers below | BO / M |
| A-4 | **DR-10:** asset number not shown on the Add form, read-only on Edit (requirements v1.2) | requirements.md v1.2 | Accept | BO |
| A-5 | **DR-11:** asset name has no minimum length (1 character accepted) | design.md §9 | Accept (rule BR-13 unchanged) | BO |

### 5.2 Technical questions (TQ)

| ID | Question | Proposed default | Who |
|---|---|---|---|
| TQ-02 | Assets offshore, on piers or islands, or right on the border/coast? (Boundary check has no tolerance zone.) | Use the official boundary as is, no tolerance | BO |
| TQ-03 | Role change takes effect at the user's **next request** (not only next login) — acceptable? | Yes, next request | BO |
| TQ-04 | Which **production** base-map provider? (OSM public tiles have no SLA.) | OSM for dev/demo/pilot; organization chooses before go-live (configuration only) | BO |
| TQ-05 | Add login **brute-force protection**? Risk: locking per username lets anyone lock out a real Admin. | Not implemented until confirmed; if yes: lock per **username + IP** (5 failures / 15 min) | BO |
| TQ-06 | Remove spaces before/after usernames (create, edit, login)? | Yes | BO |
| TQ-07 | Production **hosting** and who provides **HTTPS**? (Personal data, PDPL) | Organization's own IIS server in Saudi Arabia with its HTTPS certificate | BO |
| TQ-08 | Is an **ArcGIS account / API key** (or the organization's per-user `esriToken` approach) available for this project? | Leaflet + OSM until a key or token exists; Esri basemap by configuration | BO |
| TQ-09 | ~~Which framework, language and database?~~ | **Answered** 2026-12-10: ASP.NET Core Web API, C#, Oracle / EF Core → ADR-01 rev 3 | — |
| TQ-10 | **Plan length:** Must scope ≈ 25.0 h ≈ 3.1 days for implementation alone (+ 1.25 h release task), but the 2 days must cover implementation **and** testing | **No default — manager decides.** Recommendation: start the full plan, measure velocity after M0 + M1, then re-plan with the cut list | **M** |
| TQ-11 | Should **Arabic search** ignore letter variants (أ/إ/آ/ا, ة/ه, ى/ي) and diacritics? ("أشجار" not found by "اشجار".) | Yes, for search only; stored names unchanged | BO |
| **TQ-12** | **.NET 10 LTS instead of .NET 8?** .NET 8 has had no security fixes since 2026-11-10; .NET 10 is supported to 2028-11-14 and works with the Oracle EF Core provider | **.NET 10 LTS**; if the organization must stay on .NET 8, it accepts the risk in writing | **U (dev team) / M** |

(TQ-01 — install the .NET SDK (8, or 10 per TQ-12) and Node.js LTS on the development machine — is an environment task for the team.)

### 5.3 Technical choices to confirm (P) and licence points (L)

| ID | Choice | Proposed default | Who |
|---|---|---|---|
| P-01 | Asset number format | `GA-000001` (as in the prototype; BR-01 requires no format) | BO |
| P-02 | Search by asset number | Partial match, letter case ignored (exact number always found) | BO |
| P-03 | English category names compared ignoring letter case and outer spaces | "Trees" = "trees" → duplicate (MSG-18) | BO |
| P-04 | Outer spaces removed from names; a blank name counts as missing | Yes | BO |
| P-05 | Technical maximums not in the requirements | Username ≤ 50, password ≤ 128 characters | BO |
| **P-06** | **Saudi boundary checked on the server only** — the design (E-01) said "server **and** form" | Server only; the form shows MSG-06 after Save and keeps all data | **BO** |
| P-07 | Image uploaded when picked, attached on Save | Yes (errors appear at once; no re-upload after the nearby warning) | BO |
| P-08 | Two Admins editing the same asset at the same time | Last save wins (no locking) | BO |
| P-09 | Role change effective at next request | Same as TQ-03 | BO |
| P-10 | New message MSG-40 "Page not found" / «الصفحة غير موجودة.» for unknown pages | Add to design.md 4.10 and both catalogs in Phase 04 | BO |
| P-11 | ~~sharp / libvips (LGPL-3.0)~~ | **Withdrawn**: SkiaSharp (MIT) is used now | — |
| P-12 | "5 MB" as an exact number | 5 × 1024 × 1024 = 5,242,880 bytes accepted; one byte more refused | BO |
| L-01 | ~~LGPL-3.0 libvips in sharp~~ | **Withdrawn** (no LGPL component left) | — |
| L-02 | OpenStreetMap tiles: no SLA, attribution required | Dev/demo only; production provider per TQ-04 / TQ-08 | BO |
| L-03 | Esri basemaps: Esri terms, pay-as-you-go after the free allowance | Only if TQ-08 = yes; organization owns the key | BO |
| L-04 | Boundary data (geoBoundaries, ODbL 1.0): attribution | Attribution shown in the app and in the data README | BO |
| L-05 | Oracle EF Core provider (only when moving to Oracle later): Oracle free-use terms, not an OSI licence | Confirm under the organization's existing Oracle agreement at that time | M |

## 6. After the review
- The team records each answer in its document (TQ table, P table, approval sections) and in `WORKLOG.md`.
- If all three phases are **Approved**, Phase 04 starts with task T-01 (project setup), applying TQ-01 and TQ-12.
- If anything changes a requirement or rule, the team updates the requirements with a version note and re-runs the
  traceability check before Phase 04.
