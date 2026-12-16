# GeoAssets — Plan for all remaining phases (Phase 03, Step 3)

| Item | Value |
|---|---|
| Version | 2.1 |
| Date | 2026-12-13 |
| Inputs | `features.md` v1.0 · `requirements.md` v1.4 · `technical-spec.md` v1.2 · ADR-01 … ADR-14 · `test-strategy.md` v1.2 · `traceability-matrix.md` v1.0 · `WORKLOG.md` · decisions D-45, D-52 … D-70 |
| Replaces | `tasks.md` (pointer) and plan v1.0 (Git history) |
| Status | **Approved** — Manager (Business Owner of this assignment), 2026-12-13 (decisions-log D-80). **Plan A is the target** for the fixed 2-day box with all Must Features (buffer 50 min + ≈ 110 min of pre-ordered cuts). Actual time is measured from the first minute; quality is never lowered to meet it (D-70). |
| Time box (BO, D-45, D-64) | **Implementation + testing + bug fixing + delivery in 2 working days.** The BO keeps it (D-66). |

## Change log
| Version | Date | Change |
|---|---|---|
| **2.1** | 2026-12-13 | **Manager review 3 (D-70):** the 2-day plan is the **target**; actual time recorded from the first minute and compared at each checkpoint; never lower quality or record unverified results to meet the time (§6). **Cuts made consistent with the gates** (§7): a cut moves a test or marks it Not run, never Passed; old cut 2 (browsers) **removed** because it would leave NFR-01 unverified; total cuts 110 min. Oracle wording: designed to allow, not tested until T-34 (§3). **Measures** of the method's effect (§8): estimate vs actual per task, defects per phase, AI usage % per session. |
| **2.0** | 2026-12-13 | **Re-plan to the fixed box (D-66, D-67).** Estimation basis changed from human-paced estimates to **measured AI run times + human review / testing time** (section 2). User scope decisions applied: O1 yes (Oracle migration set + CI job → post-delivery task T-34; design stays Oracle-ready), O3 no (visual comparison kept), O4 yes (E2E on 2 projects), O5 yes (clean-machine check by hand), O6 no (ArcGIS check kept), F-11 not built. New: day-by-day schedule, checkpoints, pre-ordered cut list; D1/D2 only as a contingency note. |
| 1.0 | 2026-12-13 | First full plan: ≈ 52 h with human-paced estimates; did not fit; options O1 … O10 for the BO. |

## 1. Remaining phases and gates

| Phase | Output | Gate (who) | Tasks |
|---|---|---|---|
| 04 Implementation | `src/`, `web/`, `tests/`, CI | Task gate per task; all tests pass in CI (user) | T-00 … T-28, T-33 |
| 05 Testing & QA | `docs/05-testing/` | System acceptance gate (test-strategy 9.1) — BO accepts | T-35 … T-40, T-43 |
| 06 Release & Delivery | Release `v1.0.0`, reviewer zip, release notes, final report | Release conditions (test-strategy 9.2) | T-32, T-41, T-42 |
| After delivery | Oracle migration set + CI Oracle job | Before go-live (user / DBA) | **T-34** (≈ 2 h, v1.0 estimate) |

**Phase 04 starts only after the joint review approves Phases 01–03** (CLAUDE.md, D-38).

## 2. Estimation basis (measured, D-67)

Each task has two parts, estimated separately:

| Part | What | Basis |
|---|---|---|
| **AI time** | The AI writes code, tests and documents from the spec | **Measured run times on this project** (user, 2026-12-13): clickable prototype (9 screens, 6 dialogs, AR/EN) **≈ 10 min**; design system (tokens + 37 components) **≈ 31 min**; Phase 03 documents (14 ADRs, spec, plan) **< 2 h**. A task's code + tests is smaller than the prototype → **5–15 min per task** |
| **Human time** | The user reads the diff, runs it, fixes what the AI cannot (environment, SDK, CI), commits; manual testing | **Measured in WORKLOG (2026-12-10):** manual review of the prototype in a real browser, desktop + 400 px, AR/EN, both roles **≈ 50 min**; fixes + retest **≈ 55 min**; Phase 02 sessions 25–55 min each. → **5–20 min per task** for review / run / fix; 30–45 min per manual checklist block |
| High-risk tasks | First use of the ArcGIS SDK, CI, sessions, E2E | Human time doubled (T-01, T-20, T-05, T-27) |
| Working day | 8 productive hours → box = 960 min | **ASSUMPTION** (Q-P1) |
| Limit of the basis | AI speed is measured on documents and a prototype, not on compiled code with CI. **Plan A is therefore tight**; the checkpoints (section 6) measure the real speed on day 1 and trigger the cuts (section 7) early. |

**Totals (computed):** AI 275 min + human 635 min = **910 min = 15.2 h**; **buffer 50 min**; plus **≈ 110 min of
pre-ordered cuts** that keep every Must Feature and every quality gate (section 7) → real contingency ≈ 160 min (17 %).

| Activity | Tasks | Minutes |
|---|---|---|
| Setup | T-00 | 30 |
| Implementation incl. review (Must) | T-01 … T-28, T-33 | 615 |
| Testing (Phase 05) | T-35, T-36, T-43, T-37, T-38, T-40 | 165 |
| Bug fixing, retest, regression tests | T-39 | 60 |
| Release and delivery | T-32, T-41, T-42 | 55 |
| **Total** | | **910 (15.2 h)** |
| Buffer | | 50 |

## 3. Scope of Plan A (user decisions D-67)

| Item | Decision | Effect |
|---|---|---|
| O1 Oracle CI job | **Deferred** to post-delivery T-34. **Design allows Oracle (not tested on it):** provider chosen by configuration, no provider-specific SQL, Oracle-compatible types and lengths (technical-spec 4), repository / API tests written provider-independent so T-34 only adds the migration set and the CI job | **This delivery is "designed to allow Oracle" — not "supports Oracle".** Nothing runs or is tested on Oracle until T-34 passes; release notes say so (risk in section 9) |
| O3 Visual comparison | **Kept** (T-27, TC-81a) | — |
| O4 E2E projects | **2 projects:** 360 px AR, 1366 px EN | 360 EN and 1366 AR checked by hand (T-43) |
| O5 Clean-machine check | **By hand** on one other Windows PC (T-32, TC-90) | Not repeated automatically per release |
| O6 ArcGIS check | **Kept** (T-20, time-boxed: if OSM without a key is not proven within the task, Leaflet — D-61) | — |
| F-11 (Could) | **Not built — Deferred, out of approved scope (D-75, CR-04)**; T-29 not planned | No "My location" / camera button |
| All Must Features F-01 … F-10 | **Kept** | — |

## 4. Day-by-day schedule (one developer + AI, computed)

AI and human minutes per task; times assume an 08:00 start and 8 productive hours (breaks not shown).

| # | Task | AI (min) | Human (min) | Day | Start | End |
|---|---|---|---|---|---|---|
| 1 | **T-00** Environment setup (SDKs, Node, labels/Project by hand) | 0 | 30 | D1 | 08:00 | 08:30 |
| 2 | **T-01** Solution, projects, Vite+TS, lint, build scripts, CI (SQLite + E2E jobs) | 15 | 30 | D1 | 08:30 | 09:15 |
| 3 | **T-20** ArcGIS + OSM without key check (time-boxed) + map module foundation | 10 | 25 | D1 | 09:15 | 09:50 |
| 4 | **T-02** Database (SQLite), entities, migrations, unit of work; Oracle-compatible mapping (not tested on Oracle) | 10 | 15 | D1 | 09:50 | 10:15 |
| 5 | **T-03** Errors, security headers/CSP, logging | 5 | 10 | D1 | 10:15 | 10:30 |
| 6 | **T-04** Text rules, password hasher | 5 | 5 | D1 | 10:30 | 10:40 |
| 7 | **T-05** Sessions, cookie auth, idle timeout, roles, antiforgery | 10 | 20 | D1 | 10:40 | 11:10 |
| 8 | **T-06** Auth endpoints, first Admin, security log | 5 | 10 | D1 | 11:10 | 11:25 |
| 9 | **T-07** Users API + BR-17/18 | 5 | 10 | D1 | 11:25 | 11:40 |
| 10 | **T-11** Categories API | 5 | 5 | D1 | 11:40 | 11:50 |
| 11 | **T-13** Boundary | 5 | 5 | D1 | 11:50 | 12:00 |
| 12 | **T-14** Nearby | 5 | 10 | D1 | 12:00 | 12:15 |
| 13 | **T-15** Dates, filters, Arabic search key | 5 | 10 | D1 | 12:15 | 12:30 |
| 14 | **T-16** Assets API (save sequence, archive, DQ-11) | 10 | 15 | D1 | 12:30 | 12:55 |
| 15 | **T-17** Images (SkiaSharp pipeline, routes) | 10 | 15 | D1 | 12:55 | 13:20 |
| 16 | **T-08** Front-end shell, i18n, tokens, base components | 10 | 20 | D1 | 13:20 | 13:50 |
| 17 | **T-09** Login and session UI | 5 | 10 | D1 | 13:50 | 14:05 |
| 18 | **T-24** Dashboard API + SCR-02 | 5 | 10 | D1 | 14:05 | 14:20 |
| 19 | **T-10** Users screen | 5 | 10 | D1 | 14:20 | 14:35 |
| 20 | **T-12** Categories screen | 5 | 10 | D1 | 14:35 | 14:50 |
| 21 | **T-18** Asset list, filters, pager | 5 | 15 | D1 | 14:50 | 15:10 |
| 22 | **T-33** Location picker + small map | 5 | 15 | D1 | 15:10 | 15:30 |
| 23 | **T-19** Details and delete | 5 | 10 | D1 | 15:30 | 15:45 |
| 24 | **T-21** Asset form, nearby dialog, unsaved changes | 10 | 20 | D1→D2 | 15:45 | D2 08:15 |
| 25 | **T-22** Map data, markers, clustering | 10 | 20 | D2 | 08:15 | 08:45 |
| 26 | **T-23** Popup, legend, shared filters | 5 | 10 | D2 | 08:45 | 09:00 |
| 27 | **T-25** RTL / responsive pass (360/768/1366/1920) | 10 | 20 | D2 | 09:00 | 09:30 |
| 28 | **T-26** Security completion, permission matrix | 5 | 10 | D2 | 09:30 | 09:45 |
| 29 | **T-27** E2E smoke on 2 projects (O4) + visual comparison | 10 | 25 | D2 | 09:45 | 10:20 |
| 30 | **T-28** Seeds (demo, 10k), publish, run notes, first 10k timing | 10 | 15 | D2 | 10:20 | 10:45 |
| 31 | **T-35** Phase 05 start: RC build, results folder, templates | 5 | 5 | D2 | 10:45 | 10:55 |
| 32 | **T-36** Manual TC-70, TC-71: browsers, widths | 0 | 35 | D2 | 10:55 | 11:30 |
| 33 | **T-43** Manual TC-72, 73, 75–81, 83 + visual human review (TC-81a) — TC-82 moved to T-32 (D-97) | 0 | 45 | D2 | 11:30 | 12:15 |
| 34 | **T-37** Volume / performance TC-74 (SQLite) | 5 | 15 | D2 | 12:15 | 12:35 |
| 35 | **T-38** Exploratory sessions F-02, F-04, F-06, F-08 | 0 | 20 | D2 | 12:35 | 12:55 |
| 36 | **T-39** Bug fixing + retest + regression tests (budget) | 20 | 40 | D2 | 12:55 | 13:55 |
| 37 | **T-40** Test report, Feature evidence, acceptance gate | 10 | 10 | D2 | 13:55 | 14:15 |
| 38 | **T-32** Reviewer package (no key) + clean-machine check by hand (O5) + **TC-82** map licence on the package (D-97) | 5 | 20 | D2 | 14:15 | 14:40 |
| 39 | **T-41** Release notes | 10 | 5 | D2 | 14:40 | 14:55 |
| 40 | **T-42** Final report | 10 | 5 | D2 | 14:55 | 15:10 |

Day 1 ends with the whole API, the shell, login, users, categories, list, details and the picker; Day 2 morning
finishes the form, map, dashboard, responsive pass, security, E2E + visual and seeds; Day 2 afternoon is testing, bug
fixing and delivery. **Buffer: 15:10 → 16:00 on day 2.**

## 5. Dependency graph and critical path

Critical path (computed, red): **485 min** —
`T-00 → T-01 → T-02 → T-03 → T-05 → T-11 → T-16 → T-18 → T-22 → T-23 → T-25 → T-27 → T-35 → T-43 → T-39 → T-40 → T-32 → T-42`.
With one developer the schedule is the sum of all tasks (910 min); the critical path shows which delays move the end
date directly.

```mermaid
flowchart LR
    T00[T-00] --> T01[T-01]
    T01[T-01] --> T20[T-20]
    T01[T-01] --> T02[T-02]
    T02[T-02] --> T03[T-03]
    T01[T-01] --> T04[T-04]
    T03[T-03] --> T05[T-05]
    T04[T-04] --> T05[T-05]
    T05[T-05] --> T06[T-06]
    T06[T-06] --> T07[T-07]
    T05[T-05] --> T11[T-11]
    T01[T-01] --> T13[T-13]
    T02[T-02] --> T14[T-14]
    T02[T-02] --> T15[T-15]
    T13[T-13] --> T16[T-16]
    T14[T-14] --> T16[T-16]
    T15[T-15] --> T16[T-16]
    T11[T-11] --> T16[T-16]
    T16[T-16] --> T17[T-17]
    T01[T-01] --> T08[T-08]
    T06[T-06] --> T09[T-09]
    T08[T-08] --> T09[T-09]
    T16[T-16] --> T24[T-24]
    T09[T-09] --> T24[T-24]
    T07[T-07] --> T10[T-10]
    T09[T-09] --> T10[T-10]
    T11[T-11] --> T12[T-12]
    T09[T-09] --> T12[T-12]
    T15[T-15] --> T18[T-18]
    T16[T-16] --> T18[T-18]
    T09[T-09] --> T18[T-18]
    T20[T-20] --> T33[T-33]
    T08[T-08] --> T33[T-33]
    T16[T-16] --> T19[T-19]
    T17[T-17] --> T19[T-19]
    T33[T-33] --> T19[T-19]
    T17[T-17] --> T21[T-21]
    T33[T-33] --> T21[T-21]
    T12[T-12] --> T21[T-21]
    T18[T-18] --> T22[T-22]
    T20[T-20] --> T22[T-22]
    T22[T-22] --> T23[T-23]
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
    class T00,T01,T02,T03,T05,T11,T16,T18,T22,T23,T25,T27,T32,T35,T39,T40,T42,T43 crit
```

Task details (covers, tests first, done when) are unchanged from plan v1.0 section 4 (Git history, commit 3c299be) and the traceability matrix
section 0; each task is a GitHub sub-issue of its Feature with "blocked by" links.

## 6. Checkpoints — actual vs plan

| Checkpoint | When | Planned state (must be done, CI green) | Planned cumulative | Missed if |
|---|---|---|---|---|
| **C1 — mid-day 1** | Day 1, 12:00 | T-00, T-01, T-20 (**engine decided**), T-02 … T-07, T-11, T-13 | 240 min | Actual > 270 min, or the map engine not decided |
| **C2 — end of day 1** | Day 1, 16:00 | + T-14 … T-17, T-08, T-09, T-24, T-10, T-12, T-18, T-33, T-19; T-21 started | 465 min | Any task of this list not done |
| C3 — mid-day 2 (feature freeze) | Day 2, 12:00 | + T-21 … T-28 done; Phase 05 started (T-35, T-36) | 690 min | T-28 not done |

**The 2-day plan is the target, not a promise** (manager review 3). Actual time is recorded **from the first minute of
Phase 04** (start and end of every task, in the task issue's Actual (min) field and in `WORKLOG.md`).

At each checkpoint: compare actual vs planned minutes per task; compute **velocity = planned ÷ actual**; project the
end = now + remaining planned ÷ velocity. If the projected end is after day 2, 16:00, apply the next cuts of section 7
**in order** until it fits, and record which ones (decisions-log). If the cuts are not enough, **report the overrun**
(contingency below) — never shorten a gate.

**Never, to meet the time:** lower the quality of an output, skip or weaken a mandatory test, record a result that was
not verified, mark a test Passed that was not run, or claim a capability that was not tested (e.g. Oracle).

## 7. Pre-ordered cuts if a checkpoint is missed (Must Features always kept)

**Every cut keeps the quality gates** (test-strategy 7, 9; manager review 3): a cut may only **move** a test (automated
→ manual, or to another task) or reduce work that is **not** a gate item. A moved test must still be run and pass with
evidence. A test that is not run is recorded **Not run**, never Passed, and a Feature with a mandatory test Not run or
Failed, or a Must requirement not met, is **not Done**. Cuts that would leave a Must requirement or NFR unverified are
not allowed.

| Order | Cut | Saves (min) | Impact | Agreement |
|---|---|---|---|---|
| 1 | Exploratory sessions (T-38) folded into the manual checks | 20 | Fewer unplanned findings | — |
| 2 | Responsive pass at 360 and 1366 px; 768 / 1920 px **moved** into the manual check T-36 (still run, TC-71) | 10 | Findings at 768 / 1920 later | — |
| 3 | 10k timing measured once in T-28 (TC-74 run once, with evidence); T-37 only records it | 10 | One measurement, not two | — |
| 4 | E2E on 1 project (360 px AR); 1366 EN **moved** to the manual check T-43 (still run) | 5 | One less automated guard | User |
| 5 | Users and Categories screens as one simple responsive list (all REQ / AC unchanged) | 10 | Simpler look on two Admin screens | BO (design change DC) |
| 6 | Visual comparison: human side-by-side review TC-81a only (still run), no screenshot assertions | 15 | No automatic visual regression guard | User (changes D-67 O3) |
| 7 | Bug fixing limited to Critical / High; Medium / Low that leave **no Must requirement unmet** become known issues | 30 | Known-issues list longer | BO (test-strategy 9.1) |
| 8 | Short final report | 10 | Less detail on lessons | — |
| | **Total** | **110** | | |

Removed in v2.1: "Edge and Firefox smoke only" — it would leave NFR-01 (browsers) unverified.
Cuts 1–3 are applied by the user at the checkpoint; cuts 4–8 need the agreement shown before they are applied.

**Contingency (only if all cuts are applied and the projection is still after day 2) — the overrun is reported, not hidden:** D1 — extend by the projected
overrun, or D2 — add a second developer for the front-end tasks (plan v1.0 section 7). Not the main plan.

## 8. Progress tracking

| Item | How |
|---|---|
| Tracker | [Project board](https://github.com/users/qaahmedgomaa/projects/1): Feature issues F-01 … F-11, tasks as sub-issues, "blocked by" links (section 5); fields Status, Item type, Feature, Priority, Severity, Estimate (min), Actual (min), Planned day, Found in phase, AI usage (%). Created by `scripts/tracking/create-issues.ps1` |
| Timing | From the first minute: start and end time per task in the issue; Actual (min) set when the task is Done; checkpoint lines in `WORKLOG.md` |
| **Measures of the method's effect** (manager review 3) | (1) **Estimate vs actual per task** — Estimate / Actual (min) fields; (2) **defects found per phase** — bug field "Found in phase" (and the gate that found it); (3) **cost** — Claude usage % per session, read from the Claude usage page at session start and end, in `WORKLOG.md` and the AI usage (%) field of the task that used the session. Summed per phase in the final report (T-42). No new documents |
| WORKLOG line in Phases 04–06 | `T-NN · est X / act Y min · bugs found: n (phase) · Claude usage: a % → b %` |
| Re-plan triggers (project-tracking) | A checkpoint missed (section 6); the critical path slips; a task > 1.5 × its estimate (stop and ask, CLAUDE.md); a new library or business-rule question |

## 9. Risks to Plan A

| Risk | Effect | Mitigation |
|---|---|---|
| AI speed on compiled code + CI lower than on documents | Day 1 overrun | C1 at mid-day 1 measures it; cuts in order |
| ArcGIS SDK needs a key for OSM, or unsafe CSP | T-20 decides Leaflet | Time-boxed in T-20 (D-61); no second engine |
| CI set-up problems (runners, Playwright, SkiaSharp native assets) | T-01 overrun | Human time doubled; same commands locally |
| Oracle differences found only at T-34 | Fixes before go-live | Provider-independent design rules (section 3); T-34 before go-live; until then "designed for Oracle, not tested" |
| Bug budget (60 min) too small | Gate missed | Cut 7 with the BO; Critical / High first; never close a bug without a passed retest |
| Breaks and interruptions not in the 8 h | Overrun | Q-P1; checkpoints |

## 10. Questions

| ID | To | Question | Default | Status |
|---|---|---|---|---|
| TQ-16 | BO | Time box vs scope (plan v1.0) | **Answered: keep the box (D-66); Plan A** | Closed |
| Q-P1 | BO / user | Productive hours per working day | 8 h | Open |

## 11. Quality checklist (solution-design Step 3)

| Check | Result |
|---|---|
| Estimation basis stated (measured AI time, human time, assumptions, limits) | ✅ section 2 |
| Time for setup, implementation, review, testing, bug fixing, release, buffer | ✅ section 2 |
| Tasks with dependencies, each ≤ 2 h | ✅ sections 4–5 |
| Dependency graph and computed critical path | ✅ section 5 |
| Fits the time box with all Must Features | ✅ 910 + 50 = 960 min; cuts pre-ordered |
| Checkpoints and re-plan triggers | ✅ sections 6–8 |
