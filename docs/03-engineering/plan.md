# GeoAssets — Plan for all remaining phases (Phase 03, Step 3)

| Item | Value |
|---|---|
| Version | 1.0 |
| Date | 2026-12-13 |
| Inputs | `features.md` v1.0 · `requirements.md` v1.4 · `technical-spec.md` v1.1 · ADR-01 … ADR-14 · `test-strategy.md` v1.0 · `traceability-matrix.md` v1.0 · decisions D-45, D-52 … D-64 |
| Replaces | `tasks.md` v0.6 (kept as a pointer; history in Git) |
| Status | **Complete — pending joint review.** **Does not fit the fixed time box** (section 6): scope options and a time/people decision for the **Business Owner** (section 7). |
| Time box (BO, D-45, D-64) | **Implementation + testing + bug fixing + delivery in 2 working days** |

Calculations in this document (totals, PERT, critical path, day plan) were produced by a script from one task table,
so the numbers are consistent with each other; the script is not part of the product.

## 1. Remaining phases and gates

| Phase | Output | Gate (who) | Tasks |
|---|---|---|---|
| 04 Implementation | `src/`, `web/`, `tests/`, CI | Every task done per definition of done; all tests pass in CI (user) | T-00 … T-34 (Must), T-29 (Could) |
| 05 Testing & QA | `docs/05-testing/` (results, evidence, bugs, report) | **System acceptance gate** (test-strategy 9) — BO accepts Features | T-35 … T-40, T-43 |
| 06 Release & Delivery | Release `v1.0.0`, reviewer zip, release notes, final report | Release checklist; runs from a clean environment (user / BO) | T-32, T-41, T-42 |

**Phase 04 starts only after the joint review approves Phases 01–03** (CLAUDE.md, D-38).

## 2. Estimation basis

| Point | Basis |
|---|---|
| Method | **Bottom-up** per task (each ≤ 2 h; the bug-fixing line is a budget, not a task), **three-point** (Optimistic / Most likely / Pessimistic) and **PERT** expected value E = (O + 4·ML + P) / 6 |
| Range by risk class | Low: O = 0.8·ML, P = 1.3·ML · Medium: O = 0.75·ML, P = 1.6·ML · High (new or unknown technology: setup, map SDK, Oracle CI, sessions, E2E, bug fixing): O = 0.7·ML, P = 2.0·ML |
| AI-assisted factor | ML values **already assume AI-assisted work**: the AI writes code and tests from the spec, the developer reviews, runs, fixes and commits. They were set in Phase 03 Step 3 (2026-12-10) and adjusted for each later decision (below). No separate multiplier is applied a second time. |
| Past velocity | **None for code**: Phases 01–03 were documents only (WORKLOG). The first real velocity is measured at checkpoint C1 (section 9). |
| Developer | Knows ASP.NET Core and React (the organization's stack); **first use** of the ArcGIS SDK and of Oracle in CI |
| Reuse | Prototype texts (catalogs), CSS tokens, screen logic and message IDs; design-system components specified (37) |
| Working day | **ASSUMPTION: 8 productive hours per working day** → time box = **16 h**. Not stated by the BO; please confirm (Q-P1). |
| Code review by the user | 10 % of implementation hours |
| Buffer | 10 % of the planned total (minimum for a first build with new technology) |

**Changes against the previous plan (tasks.md v0.6, ≈ 25.25 h implementation):**
| Change | Effect | Source |
|---|---|---|
| Multi-project solution, TypeScript strict, 3 CI jobs | T-01 1.5 → 2.0 h | ADR-01 rev 4, ADR-10 |
| Repositories + unit of work, mocked service tests | T-02 1.0 → 1.5 h; T-07 1.0 → 1.25 h; T-11 0.5 → 0.75 h; T-15, T-16 +0.25 h each | ADR-01 rev 4, ADR-08 |
| Oracle migration set + Oracle CI job | **new T-34, 2.0 h** | ADR-11, D-46 |
| Map engine check first + module foundation; picker split out | T-20 1.0 → 1.25 h; new T-33 0.75 h; T-22 +0.25 h | ADR-02, D-61 |
| Shell with base design-system components | T-08 1.0 → 1.5 h | design-system.md |
| Login UI in TypeScript | T-09 0.75 → 1.0 h | ADR-10 |
| Asset form | T-21 1.0 → 1.25 h | DLG-07, DQ-11 defaults |
| Environment setup as a task | new T-00 0.75 h (gh not installed: labels and Project by hand) | CLAUDE.md |
| **Phase 05 and 06 planned in detail** (before: only T-32) | new T-35 … T-43 | qa-testing, release skills |

## 3. Time per activity

| Activity | Tasks | Hours (ML) |
|---|---|---|
| Environment setup | T-00 | 0.75 |
| Implementation (Must) | T-01 … T-28, T-33, T-34 | 31.50 |
| Code review by the user (10 %) | — | 3.15 |
| Testing (Phase 05 execution and report) | T-35, T-36, T-43, T-37, T-38, T-40 | 5.25 |
| Bug fixing, retest, regression tests (budget) | T-39 | 4.00 |
| Release and delivery | T-32, T-41, T-42 | 2.75 |
| **Planned total** | | **47.40** |
| Buffer (10 %) | | 4.74 |
| **Total with buffer** | | **52.14 h ≈ 6.5 working days** (one developer, 8 h/day) |
| PERT range (whole plan, incl. review, no buffer) | | optimistic **35.4 h** · expected **50.4 h** · pessimistic **78.8 h** |
| Could (not in the total) | T-29 (F-11) | 0.50 |
| Conditional (not in the total) | T-30 (only if TQ-13 gives an organization ArcGIS service), T-31 (only if TQ-05 = yes) | 0.50 / 1.00 |

## 4. Tasks (each ≤ 2 h, tests first)

How to read: **CP** = on the critical path (section 5). "Tests first" and "done when" for each task follow the task
definition of done (project-tracking) and the TC IDs in `test-strategy.md` section 10 / `traceability-matrix.md`.
Every task is a GitHub sub-issue of its Feature; dependencies are "blocked by" links.

### 4.1 Phase 04 — Implementation, by Feature

**Environment** — 0.75 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-00 **CP** | Environment setup: .NET 10 SDK, Node LTS check, Oracle access check (TQ-15), GitHub labels + Project by hand | — | M | 0.56 / 0.75 / 1.20 | 0.79 | — |

**Foundation (cross-cutting, serves all Features)** — 6.50 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-01 **CP** | Solution (Api/Application/Data/2 migration projects/3 test projects), Vite + React + TS strict, lint, build scripts, CI job 1 | T-00 | H | 1.40 / 2.00 / 4.00 | 2.23 | — |
| T-02 **CP** | Database (SQLite): DbContext, entities, configurations, SQLite migrations, IUnitOfWork, counter | T-01 | M | 1.12 / 1.50 / 2.40 | 1.59 | — |
| T-34  | Oracle: migration set, provider config, CI Oracle job (DB Free container or org schema), repository + API tests on Oracle, drift check, SQL script artefact | T-02 | H | 1.40 / 2.00 / 4.00 | 2.23 | O1 |
| T-03 **CP** | Errors and security baseline: envelope, headers/CSP, Origin check, compression, Serilog | T-02 | M | 0.75 / 1.00 / 1.60 | 1.06 | — |

**F-01 Sign-in and session** — 3.75 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-04  | Text rules (keys, code points) and password hasher | T-01 | L | 0.40 / 0.50 / 0.65 | 0.51 | — |
| T-05 **CP** | Sessions (ticket store via ISessionRepository), cookie auth, idle check, roles + start-up check, antiforgery | T-03, T-04 | H | 1.05 / 1.50 / 3.00 | 1.68 | — |
| T-06  | Auth endpoints, setup / first Admin, security-event logging | T-05 | M | 0.56 / 0.75 / 1.20 | 0.79 | — |
| T-09  | Login and session UI: api/client.ts, SessionProvider, SCR-01, guards, logout | T-06, T-08 | M | 0.75 / 1.00 / 1.60 | 1.06 | — |

**F-02 User management** — 2.00 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-07  | Users API: UserService (mocked unit tests), repository, BR-17/18 transaction | T-06 | M | 0.94 / 1.25 / 2.00 | 1.32 | — |
| T-10  | Users screen SCR-08, DLG-05, DLG-06 | T-07, T-09 | L | 0.60 / 0.75 / 0.98 | 0.76 | O8 |

**F-03 Asset categories** — 1.25 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-11 **CP** | Categories API (service, repository, MSG-18/19) | T-05 | L | 0.60 / 0.75 / 0.98 | 0.76 | — |
| T-12  | Categories screen SCR-07, DLG-03, DLG-04 | T-11, T-09 | L | 0.40 / 0.50 / 0.65 | 0.51 | O8 |

**F-04 Asset records** — 4.00 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-13  | Boundary: SAU polygon, IBoundary (NTS prepared Covers), test points | T-01 | L | 0.40 / 0.50 / 0.65 | 0.51 | — |
| T-16 **CP** | Assets API: save sequence, archive, 404 for archived, DQ-11 defaults | T-13, T-14, T-15, T-11 | M | 1.12 / 1.50 / 2.40 | 1.59 | — |
| T-33  | Location picker + small map: tap/drag, centre crosshair + keyboard (DR-18), read-only coordinates | T-20, T-08 | M | 0.56 / 0.75 / 1.20 | 0.79 | — |
| T-21  | Asset form SCR-06: fields, counters, pre-upload, DLG-01 nearby, MSG-06, DLG-07 | T-17, T-33, T-12 | M | 0.94 / 1.25 / 2.00 | 1.32 | — |

**F-05 Asset photo** — 1.25 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-17  | Images: upload limits, SkiaSharp pipeline, attach/replace/remove, image routes, fixtures | T-16 | M | 0.94 / 1.25 / 2.00 | 1.32 | — |

**F-06 Nearby-asset warning** — 0.75 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-14  | Nearby: repository box query + haversine in NearbyService, change detection | T-02 | M | 0.56 / 0.75 / 1.20 | 0.79 | — |

**F-07 List, details, search, filters** — 2.25 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-15  | Riyadh dates, filters and search incl. Arabic search key (BR-23), front-end dates.ts | T-02 | M | 0.56 / 0.75 / 1.20 | 0.79 | — |
| T-18 **CP** | Asset list: GET /assets, SCR-03, FilterBar, Pager, URL filters | T-15, T-16, T-09 | M | 0.75 / 1.00 / 1.60 | 1.06 | — |
| T-19  | Asset details and delete: SCR-05, DLG-02 | T-16, T-17, T-33 | L | 0.40 / 0.50 / 0.65 | 0.51 | — |

**F-08 Interactive map** — 3.00 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-20  | Map engine check (ArcGIS SDK + OSM without key, D-61) + map module foundation (interface, chosen engine, basemap config, attribution, lazy load, CSP hosts, WebGL in headless CI) | T-01 | H | 0.88 / 1.25 / 2.50 | 1.40 | — |
| T-22 **CP** | Map data and markers: GET /map/assets, clustering, colour + shape per status | T-18, T-20 | M | 0.75 / 1.00 / 1.60 | 1.06 | — |
| T-23 **CP** | Map popup, legend, shared filters, empty/error states | T-22 | M | 0.56 / 0.75 / 1.20 | 0.79 | — |

**F-09 Dashboard** — 0.75 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-24  | Dashboard API + SCR-02 | T-16, T-09 | L | 0.60 / 0.75 / 0.98 | 0.76 | — |

**F-10 Bilingual and Saudi context** — 2.25 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-08  | Front-end shell, i18n catalogs (typed keys), tokens, base design-system components, SCR-09 pages | T-01 | M | 1.12 / 1.50 / 2.40 | 1.59 | — |
| T-25 **CP** | RTL / responsive pass on all screens (360/768/1366/1920, AR/EN) | T-10, T-12, T-21, T-23, T-24, T-19 | M | 0.56 / 0.75 / 1.20 | 0.79 | O7 |

**Cross-Feature hardening and delivery preparation** — 3.75 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-26  | Security completion: full permission matrix, secrets never logged, vulnerability gates | T-07, T-11, T-16, T-17, T-22, T-24 | M | 0.56 / 0.75 / 1.20 | 0.79 | — |
| T-27 **CP** | E2E smoke TC-60..65 on 4 projects + visual comparison vs baselines (D-52) | T-25, T-26 | H | 1.05 / 1.50 / 3.00 | 1.68 | O3,O4 |
| T-28  | Seeds (demo, 10k), backup, publish, Hosting:ServeSpa, run notes, first 10k timing | T-24, T-22 | M | 1.12 / 1.50 / 2.40 | 1.59 | — |

**F-11 Field-capture helpers (Could — not in the Must total)** — 0.50 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-29  | Field-capture helpers: My location + camera capture (Could) | T-21 | L | 0.40 / 0.50 / 0.65 | 0.51 | O2 |

### 4.2 Phase 05 — Testing & QA — 9.25 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-35 **CP** | Phase 05 start: release-candidate build, results folder, evidence template, Feature checklists | T-27, T-28 | L | 0.20 / 0.25 / 0.33 | 0.25 | — |
| T-36 **CP** | Manual checks TC-70, TC-71: four browsers, widths 360-1920; evidence | T-35 | M | 0.94 / 1.25 / 2.00 | 1.32 | O9 |
| T-43 **CP** | Manual checks TC-72, TC-73, TC-75..83: AR/EN, keyboard, map, screens, data protection; visual human review; evidence | T-35 | M | 0.94 / 1.25 / 2.00 | 1.32 | O3 |
| T-37  | Volume + performance TC-74 with seed-10k (SQLite; Oracle once) | T-35 | M | 0.56 / 0.75 / 1.20 | 0.79 | — |
| T-38  | Exploratory sessions per Feature (time-boxed, notes) | T-35 | M | 0.75 / 1.00 / 1.60 | 1.06 | — |
| T-39 **CP** | Bug fixing + retest + regression tests (budget) | T-36, T-43, T-37, T-38 | H | 2.80 / 4.00 / 8.00 | 4.47 | budget, not a task |
| T-40 **CP** | Test report, Feature acceptance evidence, system acceptance gate | T-39 | L | 0.60 / 0.75 / 0.98 | 0.76 | — |

### 4.3 Phase 06 — Release & Delivery — 2.75 h

| ID | Task | Depends on | Risk | O / ML / P (h) | PERT (h) | Scope option |
|---|---|---|---|---|---|---|
| T-32 **CP** | Reviewer package (no key), release workflow, clean-machine check | T-40 | M | 0.94 / 1.25 / 2.00 | 1.32 | O5 |
| T-41  | Release notes: setup, IIS, SPA/API split, Oracle script, backup/restore, licences, known issues | T-40 | L | 0.60 / 0.75 / 0.98 | 0.76 | — |
| T-42 **CP** | Final project report (time per phase vs plan, lessons) | T-32, T-41 | L | 0.60 / 0.75 / 0.98 | 0.76 | — |

## 5. Dependency graph and critical path

Critical-path tasks are highlighted (red border). Only Must tasks are shown.

```mermaid
flowchart LR
    T00[T-00] --> T01[T-01]
    T01[T-01] --> T20[T-20]
    T01[T-01] --> T02[T-02]
    T02[T-02] --> T34[T-34]
    T02[T-02] --> T03[T-03]
    T01[T-01] --> T08[T-08]
    T01[T-01] --> T04[T-04]
    T03[T-03] --> T05[T-05]
    T04[T-04] --> T05[T-05]
    T05[T-05] --> T06[T-06]
    T06[T-06] --> T09[T-09]
    T08[T-08] --> T09[T-09]
    T06[T-06] --> T07[T-07]
    T07[T-07] --> T10[T-10]
    T09[T-09] --> T10[T-10]
    T05[T-05] --> T11[T-11]
    T11[T-11] --> T12[T-12]
    T09[T-09] --> T12[T-12]
    T01[T-01] --> T13[T-13]
    T02[T-02] --> T14[T-14]
    T02[T-02] --> T15[T-15]
    T13[T-13] --> T16[T-16]
    T14[T-14] --> T16[T-16]
    T15[T-15] --> T16[T-16]
    T11[T-11] --> T16[T-16]
    T16[T-16] --> T17[T-17]
    T20[T-20] --> T33[T-33]
    T08[T-08] --> T33[T-33]
    T15[T-15] --> T18[T-18]
    T16[T-16] --> T18[T-18]
    T09[T-09] --> T18[T-18]
    T16[T-16] --> T19[T-19]
    T17[T-17] --> T19[T-19]
    T33[T-33] --> T19[T-19]
    T17[T-17] --> T21[T-21]
    T33[T-33] --> T21[T-21]
    T12[T-12] --> T21[T-21]
    T18[T-18] --> T22[T-22]
    T20[T-20] --> T22[T-22]
    T22[T-22] --> T23[T-23]
    T16[T-16] --> T24[T-24]
    T09[T-09] --> T24[T-24]
    T10[T-10] --> T25[T-25]
    T12[T-12] --> T25[T-25]
    T21[T-21] --> T25[T-25]
    T23[T-23] --> T25[T-25]
    T24[T-24] --> T25[T-25]
    T19[T-19] --> T25[T-25]
    T07[T-07] --> T26[T-26]
    T11[T-11] --> T26[T-26]
    T16[T-16] --> T26[T-26]
    T17[T-17] --> T26[T-26]
    T22[T-22] --> T26[T-26]
    T24[T-24] --> T26[T-26]
    T25[T-25] --> T27[T-27]
    T26[T-26] --> T27[T-27]
    T24[T-24] --> T28[T-28]
    T22[T-22] --> T28[T-28]
    T27[T-27] --> T35[T-35]
    T28[T-28] --> T35[T-35]
    T35[T-35] --> T36[T-36]
    T35[T-35] --> T43[T-43]
    T35[T-35] --> T37[T-37]
    T35[T-35] --> T38[T-38]
    T36[T-36] --> T39[T-39]
    T43[T-43] --> T39[T-39]
    T37[T-37] --> T39[T-39]
    T38[T-38] --> T39[T-39]
    T39[T-39] --> T40[T-40]
    T40[T-40] --> T32[T-32]
    T40[T-40] --> T41[T-41]
    T32[T-32] --> T42[T-42]
    T41[T-41] --> T42[T-42]
    classDef crit fill:#fde2e1,stroke:#b42318,stroke-width:2px
    class T00,T01,T02,T03,T05,T11,T16,T18,T22,T23,T25,T27,T32,T35,T36,T39,T40,T42,T43 crit
```

**Critical path (computed from the dependencies, ML hours, without review and buffer): 22.25 h**

`T-00 → T-01 → T-02 → T-03 → T-05 → T-11 → T-16 → T-18 → T-22 → T-23 → T-25 → T-27 → T-35 → T-36 / T-43 → T-39 → T-40 → T-32 → T-42`

What it means:
- **22.25 h is the shortest possible calendar time even with unlimited people working in parallel** — already more than
  the 16 h time box. The longest chains run through sessions (T-05), the assets API (T-16), the list and the map
  (T-18 → T-23), the responsive pass and E2E (T-25, T-27), then Phase 05 testing, bug fixing and the release.
- With **one developer** the calendar time is the **sum of all tasks** (section 3), not the critical path.
- Tasks with slack (e.g. T-34 Oracle, 16 h slack; T-20 map check, 5.75 h; T-08 shell, 3.75 h) can move without
  delaying the end — but T-20 is scheduled early on purpose (D-61: the engine decision must come first).

Early/late start (ES, EF, LS in hours from the start, ML durations):

| Task | ES (h) | EF (h) | LS (h) | Slack (h) |
|---|---|---|---|---|
| T-00 **CP** | 0.00 | 0.75 | 0.00 | 0.00 |
| T-01 **CP** | 0.75 | 2.75 | 0.75 | 0.00 |
| T-02 **CP** | 2.75 | 4.25 | 2.75 | 0.00 |
| T-04 | 2.75 | 3.25 | 4.75 | 2.00 |
| T-08 | 2.75 | 4.25 | 6.50 | 3.75 |
| T-13 | 2.75 | 3.25 | 7.00 | 4.25 |
| T-20 | 2.75 | 4.00 | 8.50 | 5.75 |
| T-03 **CP** | 4.25 | 5.25 | 4.25 | 0.00 |
| T-14 | 4.25 | 5.00 | 6.75 | 2.50 |
| T-15 | 4.25 | 5.00 | 6.75 | 2.50 |
| T-33 | 4.25 | 5.00 | 9.75 | 5.50 |
| T-34 | 4.25 | 6.25 | 20.25 | 16.00 |
| T-05 **CP** | 5.25 | 6.75 | 5.25 | 0.00 |
| T-06 | 6.75 | 7.50 | 7.25 | 0.50 |
| T-11 **CP** | 6.75 | 7.50 | 6.75 | 0.00 |
| T-07 | 7.50 | 8.75 | 9.75 | 2.25 |
| T-09 | 7.50 | 8.50 | 8.00 | 0.50 |
| T-16 **CP** | 7.50 | 9.00 | 7.50 | 0.00 |
| T-12 | 8.50 | 9.00 | 10.00 | 1.50 |
| T-10 | 8.75 | 9.50 | 11.00 | 2.25 |
| T-17 | 9.00 | 10.25 | 9.25 | 0.25 |
| T-18 **CP** | 9.00 | 10.00 | 9.00 | 0.00 |
| T-24 | 9.00 | 9.75 | 11.00 | 2.00 |
| T-22 **CP** | 10.00 | 11.00 | 10.00 | 0.00 |
| T-19 | 10.25 | 10.75 | 11.25 | 1.00 |
| T-21 | 10.25 | 11.50 | 10.50 | 0.25 |
| T-23 **CP** | 11.00 | 11.75 | 11.00 | 0.00 |
| T-26 | 11.00 | 11.75 | 11.75 | 0.75 |
| T-28 | 11.00 | 12.50 | 12.50 | 1.50 |
| T-25 **CP** | 11.75 | 12.50 | 11.75 | 0.00 |
| T-27 **CP** | 12.50 | 14.00 | 12.50 | 0.00 |
| T-35 **CP** | 14.00 | 14.25 | 14.00 | 0.00 |
| T-36 **CP** | 14.25 | 15.50 | 14.25 | 0.00 |
| T-37 | 14.25 | 15.00 | 14.75 | 0.50 |
| T-38 | 14.25 | 15.25 | 14.50 | 0.25 |
| T-43 **CP** | 14.25 | 15.50 | 14.25 | 0.00 |
| T-39 **CP** | 15.50 | 19.50 | 15.50 | 0.00 |
| T-40 **CP** | 19.50 | 20.25 | 19.50 | 0.00 |
| T-32 **CP** | 20.25 | 21.50 | 20.25 | 0.00 |
| T-41 | 20.25 | 21.00 | 20.75 | 0.50 |
| T-42 **CP** | 21.50 | 22.25 | 21.50 | 0.00 |

## 6. Fit to the time box — it does not fit

| | Hours | Working days (8 h) | Time box |
|---|---|---|---|
| Full plan, one developer (S1) | **52.1 h** | **6.5** | 2 days = 16 h → **gap ≈ 36 h ≈ 4.5 days** |
| Critical path (lower bound for any number of people) | 22.25 h (+ 10 % → 24.5 h) | 3.1 | **exceeds 16 h even with unlimited people** |

**What one developer has finished at the end of Day 2 (16 h) in the planned order** (day plan below): setup, map engine
check, database, security baseline, sessions and login API, categories API, boundary, nearby, search rules, assets API,
front-end shell — **no Feature is complete with its screens and tests**, and Phase 05 and 06 have not started. Stopping
there would deliver nothing the BO can accept.

Day plan, one developer, full plan (implementation hours include 10 % review; buffer not spread):

| Order | Task | Feature | ML (h) incl. review | Cumulative (h) | Planned day (8 h/day, before buffer) |
|---|---|---|---|---|---|
| 1 | T-00 | — | 0.75 | 0.75 | D1 |
| 2 | T-01 | Foundation | 2.20 | 2.95 | D1 |
| 3 | T-20 | F-08 | 1.38 | 4.33 | D1 |
| 4 | T-02 | Foundation | 1.65 | 5.98 | D1 |
| 5 | T-03 | Foundation | 1.10 | 7.08 | D1 |
| 6 | T-04 | F-01 | 0.55 | 7.63 | D1 |
| 7 | T-05 | F-01 | 1.65 | 9.28 | D1 |
| 8 | T-06 | F-01 | 0.82 | 10.10 | D2 |
| 9 | T-11 | F-03 | 0.82 | 10.92 | D2 |
| 10 | T-13 | F-04 | 0.55 | 11.47 | D2 |
| 11 | T-14 | F-06 | 0.82 | 12.30 | D2 |
| 12 | T-15 | F-07 | 0.82 | 13.12 | D2 |
| 13 | T-16 | F-04 | 1.65 | 14.77 | D2 |
| 14 | T-08 | F-10 | 1.65 | 16.42 | D2 |
| 15 | T-09 | F-01 | 1.10 | 17.52 | D3 |
| 16 | T-07 | F-02 | 1.38 | 18.90 | D3 |
| 17 | T-17 | F-05 | 1.38 | 20.27 | D3 |
| 18 | T-18 | F-07 | 1.10 | 21.38 | D3 |
| 19 | T-33 | F-04 | 0.82 | 22.20 | D3 |
| 20 | T-12 | F-03 | 0.55 | 22.75 | D3 |
| 21 | T-21 | F-04 | 1.38 | 24.12 | D3 |
| 22 | T-10 | F-02 | 0.82 | 24.95 | D4 |
| 23 | T-19 | F-07 | 0.55 | 25.50 | D4 |
| 24 | T-22 | F-08 | 1.10 | 26.60 | D4 |
| 25 | T-23 | F-08 | 0.82 | 27.43 | D4 |
| 26 | T-24 | F-09 | 0.82 | 28.25 | D4 |
| 27 | T-34 | Foundation | 2.20 | 30.45 | D4 |
| 28 | T-26 | Cross | 0.82 | 31.27 | D4 |
| 29 | T-28 | Cross | 1.65 | 32.92 | D4 |
| 30 | T-25 | F-10 | 0.83 | 33.75 | D5 |
| 31 | T-27 | Cross | 1.65 | 35.40 | D5 |
| 32 | T-35 | Cross | 0.25 | 35.65 | D5 |
| 33 | T-36 | Cross | 1.25 | 36.90 | D5 |
| 34 | T-43 | Cross | 1.25 | 38.15 | D5 |
| 35 | T-37 | Cross | 0.75 | 38.90 | D5 |
| 36 | T-38 | Cross | 1.00 | 39.90 | D5 |
| 37 | T-39 | Cross | 4.00 | 43.90 | D5 |
| 38 | T-40 | Cross | 0.75 | 44.65 | D6 |
| 39 | T-32 | Cross | 1.25 | 45.90 | D6 |
| 40 | T-41 | Cross | 0.75 | 46.65 | D6 |
| 41 | T-42 | Cross | 0.75 | 47.40 | D6 |

## 7. Options for the Business Owner (all Must Features kept)

No option removes a Must Feature or a business rule. Each removes or reduces **non-functional work**. Savings are ML
hours (review and buffer come on top, about +20 %).

| # | Option | Saves | Impact | Must also agree |
|---|---|---|---|---|
| O1 | **Oracle CI job and Oracle migration set moved to a pre-go-live task** (T-34 out of this delivery; SQLite only) | **2.0 h** | Production database not tested before go-live; Oracle differences (ADR-11 4.3) found later; ~2 h + DBA before go-live. Variant **O1b**: keep the Oracle migration set and run the suite on Oracle **once** by hand in Phase 05 → saves 0.75 h | **User** (changes D-46 "tests on both") |
| O2 | F-11 (Could) not built | 0.5 h (already outside the Must total) | No "My location" / camera button; F-04, F-05 complete | — |
| O3 | Visual comparison against the baselines dropped (T-27, T-43) | 0.5 h | Visual regressions found only by the human check; the BO still sees the screens | **User** (changes D-52) |
| O4 | E2E smoke on **2** projects (360 px AR, 1366 px EN) instead of 4 | 0.5 h | 360 EN and 1366 AR checked by hand in T-43 | — |
| O5 | Clean-machine check by hand on one other PC instead of a CI job | 0.5 h | Gate "runs from a clean environment" proved once, not on every release | — |
| O6 | Skip the ArcGIS check and build **Leaflet** directly | 0.5 h (+ lower risk) | Not the organization's GIS SDK; simpler and lighter | **User** (changes D-46, D-61) |
| O7 | Responsive pass at 360 and 1366 px only; 768 / 1920 px by hand in Phase 05 | 0.25 h | Findings at 768 / 1920 come later | — |
| O8 | Users and Categories screens as one simple responsive list (no separate desktop table and mobile cards) | 0.5 h | Simpler look on two Admin screens; still usable at 360 px | design change DC (BO) |
| O9 | Browsers: full manual run on Chrome and Safari (iOS); Edge and Firefox smoke only | 0.5 h | NFR-01 partly verified (Edge, Firefox) | — |
| O10 | Exploratory sessions on the 4 riskiest Features (F-02, F-04, F-06, F-08) instead of all | 0.5 h | Fewer unplanned findings in the other Features | — |

**Scenarios (computed):**

| Scenario | Effort incl. review + buffer | One developer | Two developers in parallel* |
|---|---|---|---|
| S1 Full plan | 52.1 h | 6.5 days | ≈ 3.3 days |
| S2 All options except O6 | 46.0 h | 5.75 days | ≈ 2.9 days |
| S2b All options incl. O6 | 45.4 h | 5.7 days | ≈ 2.8 days |

\* max(critical path + 10 %, effort ÷ 2); assumes a second developer with the same skills who can start on day 1.

**Conclusion:** even with every option, the Must scope needs **about 5.7 working days for one developer** or **about
3 days for two**. The scope options alone cannot close the gap. The BO must decide **one** of:

| Decision | Result | Recommendation |
|---|---|---|
| **D1 — More time:** keep one developer, approve the low-impact options (O3 … O5, O7, O9, O10) and decide O1 | ≈ 5.7–6.2 working days | **Recommended**, with checkpoint C1 to re-plan on real velocity |
| **D2 — More people:** a second developer from day 1 (front end ↔ back end split along the graph) | ≈ 2.9–3.3 days | Possible; adds coordination |
| **D3 — Keep 2 days and fewer Must Features** | Only a part of the Must Features can be Done | **Not proposed** — Must Features are kept (user's instruction); this would need a Change Request from the BO |

Until the BO answers (**TQ-16**, to be sent with this plan): the plan is S1 order; options are not applied; checkpoint C1
decides early whether real velocity changes the picture.

## 8. Phase 05 and Phase 06 in this plan
- **Phase 05** (T-35 … T-40, T-43): entry, execution, evidence, bug flow and gates as in `test-strategy.md` (sections
  6–9). Bug fixing is a budget of 4 h (≈ 13 % of implementation); if it runs out, open bugs are triaged with the BO
  (Critical/High must be fixed before the system acceptance gate).
- **Phase 06** (T-32, T-41, T-42): release checklist of the release skill; reviewer package without any API key
  (D-61); release notes include the SPA/API split for production (ADR-13), the Oracle migration script (ADR-11), IIS
  and proxy settings (ADR-13, ADR-14), backup/restore, licences and attributions; final report with planned vs actual
  per phase.

## 9. Progress tracking and re-planning

| Item | How |
|---|---|
| Tracker | GitHub Issues: one Feature issue per F-NN, tasks as sub-issues, "blocked by" links from section 4; Project fields Status, Type, Feature, Priority, Severity, Estimate (h), Actual (h), Planned day (= day plan, section 6). `gh` is not installed: issues are created by hand from this table in T-00 |
| Daily | Actual hours per task in the issue and one line in `WORKLOG.md`; planned vs actual per day and per Feature |
| **Checkpoint C1** | After **T-05** (planned cumulative ≈ 9.3 h incl. review). Velocity = planned ÷ actual. ≥ 1.5 → re-plan may shorten the total by a third; 0.8 … 1.5 → plan holds; < 0.8 → apply the options the BO approved |
| Checkpoint C2 | After T-24 (end of the Must Features' main slices): Phase 05 start date confirmed |
| Re-plan triggers (project-tracking) | A milestone late by > 20 %; the critical path slips; a task > 1.5 × its estimate (stop and ask, CLAUDE.md); a new library or a business rule question |
| Actions | Apply BO-approved options in the order O4, O5, O7, O9, O10, O3, O1; otherwise ask the BO |

## 10. Risks to the plan

| Risk | Effect | Mitigation |
|---|---|---|
| ArcGIS SDK cannot show OSM without a key, or needs unsafe CSP | T-20 decides Leaflet (D-61) | Decided in the first hours; only one engine is built |
| No Oracle database reachable from CI (TQ-15) | T-34 blocked | Raised at T-34 start; O1b as fallback with the user's agreement |
| Developer not fluent in ArcGIS SDK / Oracle | Higher actuals | High-risk ranges (P = 2 × ML); checkpoint C1 |
| Time box not changed by the BO | Delivery incomplete | Section 7 decision before Phase 04 starts |
| Bug budget too small | Gate missed | Triage with the BO; Critical/High first |

## 11. Questions raised by this plan

| ID | To | Question | Default until answered | Status |
|---|---|---|---|---|
| **TQ-16** | **BO** | The Must scope needs about 5.7–6.5 working days for one developer (≈ 3 for two). Choose D1 (more time), D2 (second developer) or D3 (fewer Must Features by Change Request), and which options O1 … O10 to apply | S1 order, no options applied; checkpoint C1 | **New — to send to the BO with this plan** |
| Q-P1 | BO / user | Productive hours per working day (assumed 8) | 8 h | Open |

## 12. Quality checklist (solution-design Step 3)

| Check | Result |
|---|---|
| Estimation basis stated (method, assumptions, AI factor, ranges, velocity) | ✅ section 2 |
| Time for environment, implementation, review, testing, bug fixing, release, buffer | ✅ section 3 |
| Tasks grouped by Feature, each ≤ 2 h, with dependencies | ✅ section 4 (bug fixing is a budget) |
| Dependency graph and computed critical path | ✅ section 5 |
| Fits the time box, or options for the BO without silent cuts | ⚠️ does not fit → options + decision D1/D2/D3 (section 7), TQ-16 |
| Progress tracking and re-plan triggers | ✅ section 9 |
| Every Feature traced to tasks and tests | ✅ `traceability-matrix.md` v1.0 |
