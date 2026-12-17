# GeoAssets — Final Experience & Efficiency Report (T-42, D-105)

| Item | Value |
|---|---|
| Version | 0.1 — **draft of the factual parts** by the AI (2026-12-17). Sections 8 and 9 are written by the user |
| Author | User (Ahmed), with the AI (Claude) drafting sections 1–7 from the records |
| Sources | `WORKLOG.md` (112 log rows), GitHub Project "GeoAssets" (Estimate / Actual per task), `docs/decisions-log.md` (D-01 … D-106), GitHub Issues (bugs, CRs), `docs/05-testing/test-report.md` |
| Rule | Only the actual experience (D-105). Where the records have no number, the report says so — no estimate is presented as a measurement |

## 1. Result in one table

| Item | Result |
|---|---|
| Lifecycle | Phases 01–05 approved / closed by the BO (D-80, D-98); Phase 06 in progress; final acceptance after the BO's trial and discussion (D-106) |
| Scope delivered | F-01 … F-10 (all Must) accepted (D-98); F-11 (Could) deferred (D-75) |
| Quality | 16 bugs found in Phases 04–05 (2 High, 4 Medium, 10 Low), all fixed test-first, retested and closed by the user; 0 open |
| Tests | .NET 217, web unit 156, E2E 37 (CI); manual TC-70 … TC-83 Passed; visual review 92 pairs; volume 10,000 assets |
| Delivery | Self-contained Windows package (no tools to install), GitHub Release, release notes with known limitations |

## 2. Planned vs actual per phase

Phases 01–03 were not planned in minutes and were logged per working session (often "AI-assisted", user and AI
together); 20 of their rows have no time. Phases 04–06 were planned in minutes (`plan.md` section 2, Plan A, total
910 min + 50 buffer for the 2-day time box, BO decision 2026-12-13) and measured from the first minute (manager
review 3).

| Phase | Plan | Actual logged | Notes |
|---|---|---|---|
| 00 Setup (repo, skills) | — | 35 min + 1 untimed row | |
| 01 Business Analysis | — | 150 min + 3 untimed rows; plus waiting for BO answers | Batch 1 rework after manager review (90 min) |
| 02 Product Design | — | 400 min + 6 untimed rows | Incl. user's visual review 1 (90 min) and DC-03 |
| 03 Engineering & planning | — | 625 min + 10 untimed rows | Incl. technology re-study (second reviewer, D-77), re-plan to the time box, tracking set-up |
| 01–03 joint review / approvals | — | 40 min | |
| **04 Implementation** (T-00 … T-28, T-33) | **645 min** (task estimates, AI + review) | **580 min** logged in WORKLOG (all Phase 04 work); **414 min** = sum of the task Actuals on the board | Under the plan in total; 5 tasks over their estimate (section 6) |
| **05 Testing & QA** (T-35 … T-40, T-43) | **225 min** (165 testing + 60 bug fixing) | **≈ 235 min AI + ≥ 164 min user** (150 visual review + 14 exploratory; other manual runs not timed) | ≈ 1.8× the plan (section 6) |
| **06 Release & Delivery** (T-32, T-41, T-42) | **55 min** | In progress — filled at the end of the phase | |

Calendar: business input 2026-12-09 → Phases 01–03 on 2026-12-10 and 2026-12-13 → implementation 2026-12-13 18:34 →
Phase 05 2026-12-15 20:02 … 2026-12-16 → BO decisions 2026-12-17.

## 3. Human, AI, tools and testing time (as far as the data allows)

| Kind | Data available | Value |
|---|---|---|
| AI working time (Phases 04–05) | WORKLOG rows (AI clock) | ≈ 580 + 235 = **≈ 815 min** |
| Human time, Phases 04–05 | Partly logged | Visual review 150 min, exploratory 14 min; the user's browser checklist (Phase 04), retests, reviews and manual TC runs **were not timed** |
| Phases 01–03 (human + AI together) | WORKLOG sessions | ≈ **1,250 min** logged, plus 20 untimed rows |
| Tool / CI time | GitHub Actions | ≈ 10–11 min per CI run (build + tests + E2E; last 5 runs, 2026-12-16 / 17); about 120 runs — **not counted in the working time** (they run while work continues) |
| AI usage % | Claude usage page, per session, in the WORKLOG "Usage" line | Recorded at start / pause / resume of each session; the Project field "AI usage (%)" was **not filled per task** |
| Plan basis | `plan.md`: AI 275 + human 635 = 910 min | The plan assumed most time is human review; in practice AI time dominated the records and human time was mostly not timed |

## 4. Skills and workflows used

| Skill / workflow | Used in | What it gave |
|---|---|---|
| `business-analysis` | Phase 01 | Question lists for the BO (Q-01 … Q-23), features, requirements with ACs, proposals kept apart |
| `product-design` | Phase 02 | Design system (C-01 … C-37), screens, clickable prototype, design-change control (DC-01 … DC-09) |
| `solution-design` | Phase 03 | Context questions, ADR-01 … ADR-14 with options and verified facts, plan with critical path and cuts |
| `implementation` | Phase 04 | One task at a time, tests first, definition of done |
| `qa-testing` | Phases 04–05 | TC catalogue, evidence rules, Feature gate, visual review, system gate |
| `project-tracking` | All | Issues, sub-issues, Project fields, statuses (Fixed → Retest → closed by the tester) |
| `release` | Phase 06 | Readiness, package, clean-machine check, release notes |
| `ci.yml`, `live-osm.yml`, `release.yml` | 04–06 | CI on every push; nightly live-tile check; release package with checks |
| Scripts | 04–06 | `create-issues.ps1` (tracker), C1 / C2 review scripts, visual-review page, `capture-screens.js`, `check-package.ps1` |

## 5. Method changes made from the real experience (recorded decisions)

| Change | Why | Record |
|---|---|---|
| Skills fixed at the cause (generic skills, project facts only in CLAUDE.md / docs) | Manager review 3 | WORKLOG 2026-12-13 |
| Bug evidence with screenshots in the repo, embedded by permalink | Reviewable bugs | D-78 |
| `Refs #N` only; bugs closed by the tester after retest | Manager review 3 | CLAUDE.md |
| A check that found a bug stays Failed until the bug's retest passes | Honest test status | D-94 |
| Review of Phase 04 tasks = the user's own checks (browser checklist, C1 / C2 scripts, closed retests) | One clear review rule | D-95 |
| Live map tiles blocked in the CI gate; separate nightly live-tile job | Flaky E2E from an external service | D-90, D-92 |
| Impact analysis (screenshots, files, cost, risk, WCAG) before each design-change decision | Decide DCs on evidence | DC-06 … DC-09 issues |
| Reproduce a bug on the reporter's browser version before fixing | BUG-12 did not reproduce on a newer Chromium | BUG-12 #74 |
| Commit and push after every task; resume point in the WORKLOG | Safe pause / resume across sessions | WORKLOG "Resume point" |
| Package check script for secrets, personal data and test data | BO requirement D-104; found the local `data` folder being published | T-32 |

## 6. Rework causes and estimate overruns

| Item | Plan | Actual | Cause |
|---|---|---|---|
| T-22 | 30 | 45 | Map cluster-count problem; the user was asked at 1.5× before the extra work (D-88) |
| T-23 | 15 | 31 | Popup placement problems found in the real-browser check (page scroll, popup past the map); **went over 1.5× without stopping to ask** (recorded in the WORKLOG) |
| T-27 | 35 | 45 | CI gate for live map tiles (D-92) added work; AI part re-estimated to ≈ 30 with the user |
| T-39 bug fixing | 60 | 141 | BUG-12 needed a second fix after it was reproduced on Chrome 138; five bugs from the visual review |
| T-43 manual + visual review | 45 | 150 (user) | 92 screen pairs reviewed by a person |
| T-40 report | 20 | 50 | Evidence per AC (139 ACs) and gate per Feature |
| Phases 01–03 | — | — | Rework after three manager reviews and a second reviewer (stack re-studied from business questions, D-77) |

The rule "stop and ask when a task takes more than 1.5× its estimate" (CLAUDE.md rule 5) was applied for T-22 (D-88),
but **not** for T-23 (recorded at the time) and not for T-39 / T-40 in Phase 05, where the overrun was reported
afterwards, not before.

## 7. AI mistakes and how they were found

| # | Mistake | Found by | Fixed |
|---|---|---|---|
| 1 | Technology options first studied without asking the business questions behind them (users, deployment, database and map licences) | Second reviewer | Lesson D-77: open assumptions listed for the BO (`context.md` 10) |
| 2 | Scrypt parameters that would have failed at run time | Review (Phase 03) | Corrected before code |
| 3 | Own test expectations wrong a few times (fake clock moved after login; wrong upload field; "w_o" in "new_one") | Failing tests | Tests fixed (no product defect) |
| 4 | Advice "run npm.cmd by full path" — child tools still used Node 16 | The user | Corrected |
| 5 | BUG-12 first "fixed" with cache-busting; the fix did not work on the user's Chrome 138 | User retest with Network evidence | Reproduced on Chromium 138; guarded page reload; test asserts a new request |
| 6 | BUG-12 not reproduced at first (tested on a newer browser) | User | Rule: reproduce on the reporter's version |
| 7 | Visual-review summary counts wrong (60 / 24 / 8 instead of 58 / 28 / 6) | AI re-check against the user's table | Corrected |
| 8 | Wrong WORKLOG times (once a range, once a duration of 25 min instead of 8) | AI re-check against commit times | Corrected, marked "corrected" |
| 9 | Over-claims in drafts (known-issues note, an unchecked statement in a DC analysis, a distance, the skipped-test reason, "5 of 36" map runs) | AI self-check before or right after posting | Corrected in place |
| 10 | A stray tracker command on an issue (no effect: it was already Done) | AI | Noted in the WORKLOG |
| 11 | Running the package check while the zip was written (zip failed) | Build error | Re-run in order |
| 12 | Wrong "Found in phase" value and a wrong AI-usage field once | AI | Corrected |

How mistakes were caught: the user's own testing on their browser (most important: BUG-12, the visual review),
failing tests, the reviewers, and the AI re-checking its claims against the source (code, commit times, files).

## 8. What I learned (user)

## 9. What I would do differently next time (user)
