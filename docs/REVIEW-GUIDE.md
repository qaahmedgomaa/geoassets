# GeoAssets — Joint Review Guide (Phases 01–03)

| Item | Value |
|---|---|
| For | Manager / Business Owner — joint review of Phases 01, 02 and 03 (BO decision, voice message 2026-12-10, 19:30) |
| Date | 2026-12-13 (after manager review 3, visual review 1 and the manager's final notes) |
| Purpose | Where every output is, what each phase decided, and **every decision still needed**, with a proposed default |
| Gate | **Implementation (Phase 04) and testing (Phase 05) approved** by the manager (D-79), after the second reviewer's technical discussion (D-77); the manager is **informed for review** after each. Phases 01, 02 and 03 approvals: decisions-log section 2 |

## How to use this guide
1. Read the one-page summary of each phase (sections 2–4).
2. Open the documents linked there where you want detail. The prototype opens in any browser (double-click, no server).
   For the **visual review**, use section 7 (how to open, screenshots, checklist).
3. Go through the **decision table (section 5)**: for each row, accept the proposed default or give another answer.
4. Tell the team the result: approval (or changes) per phase and the answers in section 5. The team records them in the
   documents; nobody else marks a phase Approved.

## 0. Manager's reviews and tracking
- **Response to the manager's reviews 1–3, comment by comment:** [REVIEW-RESPONSE.md](REVIEW-RESPONSE.md) (original texts in [`reviews/`](reviews/))
- **Project board:** https://github.com/users/qaahmedgomaa/projects/1 · **Issues:** https://github.com/qaahmedgomaa/geoassets/issues
  (Features with tasks as sub-issues, "blocked by" dependencies, all Backlog until approval)

## 1. Where everything is

| Phase | Output | Path | Status today |
|---|---|---|---|
| 00 | Original business input (source of truth) | [`docs/00-input/business-requirements.md`](00-input/business-requirements.md) | — |
| 01 | Clarification questions and BO answers (Q-01 … Q-23) | [`docs/01-business-analysis/clarifications.md`](01-business-analysis/clarifications.md) | Q-01 … Q-22 answered; Q-23 see the document |
| 01 | **Feature register F-01 … F-11** (v1.1; F-11 Deferred, D-75) | [`docs/01-business-analysis/features.md`](01-business-analysis/features.md) | **Approved** (D-80) |
| 01 | Requirements specification **v1.5** (by Feature; CR-01 … CR-04; change management §12) | [`docs/01-business-analysis/requirements.md`](01-business-analysis/requirements.md) | v1.0 **Approved** (2026-12-10); v1.1 … v1.5 changes **approved** (D-80) |
| 01 | Consultative proposals PRO-01 … PRO-18 (v1.0) | [`docs/01-business-analysis/proposals.md`](01-business-analysis/proposals.md) | For the BO — not in scope until accepted |
| 02 | Product design **v1.7** (Feature map, flows, screens, messages, design-change control, visual approval package) | [`docs/02-product-design/design.md`](02-product-design/design.md) | **Approved** (D-80) |
| 02 | Design system v1.1 (tokens, C-01 … C-37, patterns) · edge-case matrix v1.0 | [`design-system.md`](02-product-design/design-system.md) · [`edge-cases.md`](02-product-design/edge-cases.md) | **Approved** (D-80) |
| 02 | **Visual approval package** — 23 views × AR / EN × 360 / 1366 px | [`docs/02-product-design/screens/`](02-product-design/screens/) | Visual review 1 by the user **closed** — [VR-01 … VR-04](reviews/visual-review-01-2026-12-13.md), #55 … #58 (D-76); **visual approval given** (D-80) |
| 02 | Clickable prototype + component gallery (`#/gallery`) | [`docs/02-product-design/prototype/index.html`](02-product-design/prototype/index.html) | Demo logins: `admin` / `admin1234`, `viewer` / `viewer1234` |
| 02 | Design review findings DR-01 … DR-51 (incl. Nielsen + WCAG 2.1 AA evaluation) | [`docs/02-product-design/review-findings.md`](02-product-design/review-findings.md) | Fixed, or deferred and linked to tasks (B5, GitHub); DR-11 for the BO |
| 02 | Automated prototype test report | [`docs/02-product-design/prototype-test-report.md`](02-product-design/prototype-test-report.md) | Retest passed |
| 03 | **Organization context** (Step 0) | [`docs/03-engineering/context.md`](03-engineering/context.md) | Reviewed by the user; Q-C1 still open |
| 03 | Technical decisions summary, licences, TQs (**v0.13**) | [`docs/03-engineering/technical-decisions.md`](03-engineering/technical-decisions.md) | **Approved** (D-80) |
| 03 | Architecture decision records **ADR-01 … ADR-14** | [`docs/decisions/`](decisions/) | **All technical decisions made by the user** (D-46, D-58 … D-61, D-67); **approved** (D-80) |
| 03 | Technical specification **v1.2** (architecture explained, four topology choices, API per Feature, scalability; Oracle = designed for, tested in T-34) | [`docs/03-engineering/technical-spec.md`](03-engineering/technical-spec.md) | Reviewed by the user (D-58 … D-62, D-70); **Approved** (D-80) |
| 03 | Traceability matrix **v1.0** (section 0: one row per Feature) | [`docs/03-engineering/traceability-matrix.md`](03-engineering/traceability-matrix.md) | **Approved** (D-80) |
| 03 | Test strategy **v1.3** (levels on SQLite — Oracle in T-34, design rules, evidence, result values incl. Not run, task / Feature / system / release gates, bug lifecycle — bugs never closed by a commit, 83 planned TCs) | [`docs/03-engineering/test-strategy.md`](03-engineering/test-strategy.md) | **Approved** (D-80) |
| 03 | **Plan for Phases 04–06 v2.1 — Plan A: 2-day target, all Must Features** (measured estimation basis, day-by-day schedule, checkpoints, cuts that keep the gates, critical path, measures) — `tasks.md` is a pointer | [`docs/03-engineering/plan.md`](03-engineering/plan.md) | **Approved** (D-80) |
| — | Decisions and approvals log (D-01 … D-80; **current approvals in §2**) | [`decisions-log.md`](decisions-log.md) | Updated with every decision |
| — | Work log (what was done, time, problems; from Phase 04 also estimate vs actual, defects, AI usage %) | [`WORKLOG.md`](../WORKLOG.md) | Updated after each session |
| — | Tracking: Issues + Project board | [Issues](https://github.com/qaahmedgomaa/geoassets/issues) · [board](https://github.com/users/qaahmedgomaa/projects/1) | 58 items: 54 planned (Backlog until approval; F-11 #11 and T-29 #54 Deferred) + visual review 1 #55 … #58 Closed |
| — | Working method and lifecycle rules | [`CLAUDE.md`](../CLAUDE.md), `.claude/skills/` | — |

## 2. Phase 01 — Business Analysis (one page)

**Goal:** turn the short business input into clear, testable requirements.

- **Scope:** register field assets (street lights, trees, signs …) with location, photo and condition; find them in a
  list and on a map with search and filters; a simple dashboard. 50 user accounts and 10,000 assets as **initial volume**
  (no concurrent-users figure; CR-01), Saudi Arabia, Arabic (default)
  and English, desktop and mobile browsers.
- **Roles:** **Admin** (manages assets, categories and users) and **Viewer** (read-only, incl. map and dashboard).
  No self-registration; at least one active Admin always.
- **Content:** **11 Features** (10 Must; F-11 Could — **Deferred, out of approved scope**, D-75) · **27 functional requirements** (users 5, assets 9, categories 4,
  map 6, dashboard 3) with acceptance criteria incl. negative cases; **23 business rules** (BR-01 … BR-23); **10 non-functional requirements**
  (browsers, languages/RTL, mobile, Saudi context, capacity, performance targets, security, data protection, usability,
  map licensing).
- **How the gaps were closed:** clarification questions Q-01 … Q-23 (Q-01 … Q-22 answered by the BO). Main
  answers: delete = archive; nearby = 10 m, same category, warning only; location must be inside Saudi Arabia; one image
  JPG/PNG ≤ 5 MB; no export/import/history.
- **Changes after approval:** v1.1 "My location" optional (DQ-04); v1.2 asset number shown only on Edit (DR-10, **BO to
  confirm**); v1.3 usernames case-insensitive, passwords case-sensitive (BR-22, DQ-10); **v1.4** requirements by Feature,
  CR-01 (initial volume), CR-02 (camera / GPS = Could, F-11), CR-03 (Arabic search BR-23), audit trail vs logs, change
  management.
- **Out of scope:** export/import, extra reports, archive screen, status history / business audit trail (technical and
  security logs are kept), password self-service, offline/native apps. Proposals PRO-01 … PRO-18 are kept apart.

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

- **Context first** (`context.md` v1.1): the organization builds React + ASP.NET Core 8 + Oracle/EF Core + ArcGIS + xUnit +
  Jenkins → IIS, no Docker. Unknowns are listed with a question each. **Note for the organization: .NET 8 has been out
  of support since 2026-11-10** (checked at Microsoft's page).
- **Decided by the user (D-46):** back end **.NET 10 LTS** (supported to 2028-11-14), ASP.NET Core, layered
  **Controller → Service → Repository** (ADR-01); front end **React + TypeScript** (ADR-10); database **SQLite for
  development/demo; Oracle as the production target — designed for, not yet tested** (ADR-11; the Oracle migration
  set and tests are T-34, after delivery, D-67; no Oracle support is claimed before T-34 passes, D-70); maps **ArcGIS
  Maps SDK**, confirmed by the first map task T-20 or else Leaflet — one engine only (ADR-02); production licence =
  TQ-13 for the BO.
- **Spatial:** Oracle's EF Core spatial package is a production release since April 2026 (checked); not needed now —
  locations are two numeric columns and the boundary / 10 m checks run in the service layer — provider-independent by
  design, tested on SQLite now and on Oracle in T-34.
- **Also decided by the user (D-58 … D-61):** cookie sessions with a 30-minute idle timeout instead of the organization's
  7-day JWT (which cannot meet DQ-06 / DQ-07) (ADR-05); images on disk with SkiaSharp, ImageSharp avoided for its licence
  (ADR-06); tests on SQLite now, Oracle in T-34, visual comparison (ADR-08); map engine confirmed by the first task, one engine
  only, never an API key in a package (ADR-02).
- **Four topology choices, separate (all decided):** one repository (ADR-12) · layered monolith (ADR-01) · one package
  for this delivery, SPA/API may be split in production on one domain (ADR-13) · one domain, `/api`, behind the HTTPS
  reverse proxy (ADR-14).
- **Scalability** (technical-spec 11): the manager's 12 questions answered — how the design achieves each, the current
  limit and the trigger to evolve; initial volume is not the lifetime maximum; nothing over-engineered.
- **Plan A (`plan.md` v2.1, D-66, D-67, D-70): 2 working days with all Must Features — the target.** Basis: measured AI run times
  (prototype ≈ 10 min, design system ≈ 31 min, Phase 03 < 2 h) + human review and testing time from WORKLOG. Total
  **910 min (15.2 h)** = AI 275 + human 635; buffer 50 min; ≈ 110 min of pre-ordered cuts that keep every gate; critical path 485 min.
  Day 1: API, shell, login, users, categories, list, details, picker. Day 2: form, map, dashboard, responsive, E2E +
  visual, seeds; then testing, bug fixing, delivery. Actual time recorded from the first minute; checkpoints at mid-day 1,
  end of day 1 and mid-day 2 compare actual vs plan; quality is never lowered and no unverified result is recorded to
  meet the time. Measures: estimate vs actual per task, defects per phase, Claude usage % per session.
  Scope: Oracle migration set + CI job after delivery (T-34; design allows Oracle); E2E on 2 projects; clean-machine
  check by hand; visual comparison and ArcGIS check kept; F-11 Deferred (D-75). **Tight:** AI speed was measured on
  documents, not on compiled code — checkpoint C1 tests this early. D1 / D2 only as contingency.
- **Test strategy v1.2:** task gate; Feature gate (all mandatory TCs **Passed** with evidence — Not run or Failed keeps the
  Feature In Test — ACs verified, Must requirements met, no open Critical/High, BO accepts); system acceptance (all Must
  Features Done, NFRs under documented conditions, known issues listed); release conditions (no API key in the package,
  clean-machine check, "Oracle: designed for, not yet tested"). **Bugs** are referenced with `Refs #N`, go Fixed →
  Retest, and are closed by the tester only after a passed retest with evidence.
- **Licences:** all free; proprietary terms only for the ArcGIS SDK (L-06) and Oracle's provider (L-05); no LGPL, no
  commercial library.

## 5. Decisions needed

**Who:** BO = Business Owner · M = Manager · U = User / development team. "Default" = what the team does if you agree
or until you answer.

### 5.1 Phase approvals and open BO confirmations

| # | Decision | Where | Proposed default | Who |
|---|---|---|---|---|
| A-1 | Approve **Phase 01** (features v1.1, requirements v1.5: confirm the v1.1 … v1.5 changes incl. CR-01 … CR-04) | requirements.md §11 | Approve | BO |
| A-2 | Approve **Phase 02** (design v1.7, design system v1.1 incl. DC-01 … DC-03, prototype, review findings) **incl. the visual approval** after the human visual review (section 7) | design.md §9, §11 | Approve | BO |
| A-3 | Approve **Phase 03** (context, ADRs, spec v1.2, traceability v1.0, test strategy v1.3, plan v2.1, tracking) — second-reviewer technical discussion **done** (D-77) | technical-decisions.md | Approve, with the answers below | BO / M |
| A-4 | **DR-10:** asset number not shown on the Add form, read-only on Edit (requirements v1.2) | requirements.md v1.2 | Accept | BO |
| A-5 | **DR-11:** asset name has no minimum length (1 character accepted) | design.md §9 | Accept (rule BR-13 unchanged) | BO |

### 5.2 Technical questions (TQ)

| ID | Question | Proposed default | Who |
|---|---|---|---|
| TQ-02 | **Open.** Assets offshore, on piers or islands, or right on the border/coast? **Tolerance for coastal assets (piers, reclaimed land)?** T-13 found the polygon follows the land coastline (a point ≈ 70 m into the sea at Jeddah is refused). | Official boundary as is, no tolerance | BO |
| TQ-03 | Role change takes effect at the user's **next request** (not only next login) — acceptable? | Yes, next request | BO |
| TQ-04 | ~~Production base-map provider~~ | **Merged into TQ-13** | — |
| TQ-05 | Add login **brute-force protection**? Risk: locking per username lets anyone lock out a real Admin. | Not implemented until confirmed; if yes: lock per **username + IP** (5 failures / 15 min) | BO |
| TQ-06 | Remove spaces before/after usernames (create, edit, login)? | Yes | BO |
| TQ-07 | Production **hosting** and who provides **HTTPS**? (Personal data, PDPL) | Organization's own IIS server in Saudi Arabia with its HTTPS certificate | BO |
| TQ-08 | ~~ArcGIS key from the BO?~~ | **Answered** (D-44): not needed → see TQ-13 | — |
| TQ-09 | ~~Which framework, language and database?~~ | **Answered** 2026-12-10: ASP.NET Core Web API, C#, Oracle / EF Core → context.md, ADR-01 rev 4 | — |
| TQ-10 | ~~Plan length~~ | **Answered** (D-45, D-64, D-66): time box kept → plan.md v2.1 Plan A | — |
| TQ-11 | ~~Arabic search variants~~ | **Answered** (D-43): yes → BR-23 | — |
| TQ-12 | ~~.NET 10 instead of .NET 8~~ | **Decided** (D-46): .NET 10 LTS | — |
| **TQ-13** | **Production map licence:** does the organization have ArcGIS Online / Enterprise that GeoAssets may use in production? If not: buy a Location Platform plan, or use another tile service? | Free developer account for dev/demo only; **no production default** | **BO** — **Sent (D-63), default applied** |
| **TQ-14** | **Network:** must field staff reach GeoAssets from outside the office network? Is there a reverse proxy / WAF? May browsers reach Esri's cloud? | Internal network only; built to work behind a proxy | **BO / organization IT** — **Sent (D-63), default applied** |
| **TQ-15** | **Oracle:** production version and edition; a test schema for CI or Oracle Database Free; Spatial licensed? | Oracle Database Free in CI; no spatial column | **Dev team** — **Sent (D-63), default applied** |
| ~~TQ-16~~ | Time box vs scope | **Answered (D-66): keep the 2-day box → Plan A** | — |

(TQ-01 — install the .NET 10 SDK and Node.js LTS on the development machine — is an environment task for the team.)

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
| P-13 | Reviewer package basemap | **Decided (D-61):** T-20 checks ArcGIS + OSM without a key; yes → ArcGIS, no → Leaflet; never a key in a package | — |
| P-14 | Leaflet fallback | **Decided (D-61):** one engine only | — |
| P-15 | Oracle tests | **Decided (D-67):** after delivery in T-34; until then "designed for Oracle, not tested" (D-70) | — |
| P-16 | Back-end projects | **Accepted** (D-58) | — |
| P-17 | Front-end state | **Accepted** (ADR-10) | — |
| P-18 | Topology | **Decided** (D-59, D-60) | — |
| P-19 | Scalability questions | **Answered**: manager's exact 12 questions in technical-spec 11 (D-62) | — |
| L-01 | ~~LGPL-3.0 libvips in sharp~~ | **Withdrawn** (no LGPL component left) | — |
| L-02 | OpenStreetMap tiles: no SLA, attribution required | Dev/demo and reviewer package only; production provider per TQ-13 | BO |
| L-03 | Esri basemaps: Esri terms, pay-as-you-go after the free allowance | Only through the organization's own ArcGIS service (TQ-13); never a key in a package (D-61) | BO |
| L-04 | Boundary data (geoBoundaries, ODbL 1.0): attribution | Attribution shown in the app and in the data README | BO |
| L-05 | Oracle EF Core provider — **planned for production (T-34)**: Oracle Free Distribution, Hosting, and Use Terms (free, not OSI) | Confirm under the organization's Oracle agreement | M |
| L-06 | ArcGIS Maps SDK for JavaScript: Esri product terms (proprietary); "Powered by Esri" must stay visible | Accept with TQ-13 | BO |
| L-07 | Oracle Database Free for CI: terms and limits **UNVERIFIED** | Confirm at T-34 or use an organization test schema (TQ-15) | U |

### 5.4 Facts marked UNVERIFIED (must not drive a decision)

| # | Fact | Why not verified | Where it matters | Closed by |
|---|---|---|---|---|
| UV-01 | Oracle Database Free limits, terms, official container image | oracle.com returned 403; registry failed (2026-12-13) | CI Oracle job (ADR-11, ADR-08) | T-34 / TQ-15 |
| UV-02 | Whether Oracle `SDO_*` spatial functions need a separate licence on the organization's edition | Oracle page silent | Only for a later spatial column | TQ-15 |
| UV-03 | Whether the free ArcGIS developer account may be used in production | Not stated on pages read; agreement PDF only partly readable | Not used in production (user decision) | TQ-13 |
| UV-04 | ArcGIS SDK works with OSM tiles without any Esri account or key | Inferred, not stated | P-13 reviewer package | T-20 test run |
| UV-05 | `@arcgis/core` npm licence field and version | npmjs.com returned 403 | Licence table L-06 | T-01 (`npm view`) |
| UV-06 | CSP needs of ArcGIS SDK 5.x; self-hosting its assets | Install page returned empty | ADR-05 CSP, ADR-14 hosts | T-20 |
| UV-07 | Map UI / basemap label language follows AR/EN | Not checked | ADR-07 | T-20 |
| UV-08 | Oracle mapping of `double` and `DateOnly` | Not checked | technical-spec 4.3 | T-34 Oracle test run |
| UV-09 | Vite does not type-check (separate `tsc`) | Not fetched | Build script | T-01 |
| UV-10 | Built-in OpenAPI document in ASP.NET Core 10; next .NET LTS date | Not checked | Revisit triggers only | when the trigger fires |

## 6. After the review
- The team records each answer in its document (TQ table, P table, approval sections) and in `WORKLOG.md`.
- If all three phases are **Approved** (recorded explicitly in `decisions-log.md`), Phase 04 starts with T-00 (environment),
  T-01 (setup) and T-20 (map engine check); actual time is recorded from the first minute.
- If anything changes a requirement or rule, the team updates the requirements with a version note and re-runs the
  traceability check before Phase 04.

## 7. Visual review package (closing point 2 of review 3 — for the user's human review)

Automated checks do not replace this review: the design and the user experience need a **human** approval (review 3).

**How to open**
1. Prototype: double-click [`02-product-design/prototype/index.html`](02-product-design/prototype/index.html) (any
   browser, no server, no internet). Quick login with the grey bar at the top: **Admin** or **Viewer**
   (`admin` / `admin1234`, `viewer` / `viewer1234`). Switch العربية / English in the bar.
2. Component gallery: same file, add **`#/gallery`** to the address (works without logging in) — every design-system
   component in every state, in the current language and direction.
3. Mobile width: browser developer tools → device toolbar → 360 px wide; desktop: 1366 px.
   **Real phone** (camera, touch, real fonts): on this PC run `node docs/02-product-design/tools/serve-prototype.js`
   (Node.js only; allow it on **Private** networks when Windows asks), then on the phone, on the same Wi-Fi, open the
   printed `http://<PC-IP>:8080/` address. Ctrl+C stops it. Over plain http "My location" reports "not available"
   (browsers need HTTPS for location) — expected; the camera input works.
4. Screenshots (the future baselines): [`02-product-design/screens/`](02-product-design/screens/) — 23 views (SCR-01 …
   SCR-09 incl. states, DLG-01 … DLG-07, gallery) × AR / EN × 360 / 1366 px = 92 images; how they were made:
   `screens/README.md`.

**Checklist** (each item for AR and EN, at 360 and 1366 px)

| # | Check |
|---|---|
| V-01 | Every screen and dialog looks like its screenshot; nothing missing, nothing extra |
| V-02 | Arabic is right-to-left and English left-to-right everywhere (menus, icons with direction, tables, forms, dialogs) |
| V-03 | Texts are correct and natural in both languages; messages say what to do |
| V-04 | Status is shown by **colour and shape** (list, map legend, markers); readable contrast |
| V-05 | Long names and notes wrap; nothing is cut or overlaps at 360 px |
| V-06 | Empty, loading, no-results and error states look finished (list, map error, access denied, not found) |
| V-07 | Forms: required marks, errors next to the field, counters, unsaved-changes dialog |
| V-08 | Keyboard: visible focus on every control; dialogs keep focus; Esc closes |
| V-09 | Gallery: every component state is consistent with the screens (same buttons, fields, badges) |
| V-10 | F-11 controls carry the "Could" tag and can be removed without changing the screen (F-11 now Deferred, D-75) |
| V-11 | Overall look: balanced, consistent spacing and sizes, comfortable on a phone |

**Result of visual review 1 (2026-12-13):** [VR-01 … VR-04](reviews/visual-review-01-2026-12-13.md) — tracker
#55 … #58 — **all closed by the user** after the re-checks (D-76); VR-03 was not a bug (camera works on a real phone).

**Record the result:** each finding as a DR-NN row in
[`review-findings.md`](02-product-design/review-findings.md) (Enhancement / Defect, severity); then the **visual approval**
(who, when, which screenshots) in [`decisions-log.md`](decisions-log.md). Phase 04 does not start before it.

