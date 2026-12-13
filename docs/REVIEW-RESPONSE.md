# GeoAssets — Response to the manager's reviews

| Item | Value |
|---|---|
| Date | 2026-12-13 |
| Reviews (original text) | **R1** — [review-01-2026-12-10.md](reviews/review-01-2026-12-10.md) · **R2** — [review-02-2026-12-13.md](reviews/review-02-2026-12-13.md) · **R3** — [review-03-2026-12-13.md](reviews/review-03-2026-12-13.md) |
| Status | Every comment of reviews 1–3 and the final notes answered; visual review 1 closed. Second-reviewer technical discussion done (D-77); **manager approved implementation and testing** and is informed for review (D-79); explicit approval of Phases 01–03 per decisions-log §2 |
| Tracking | [GitHub Issues](https://github.com/qaahmedgomaa/geoassets/issues) · [Project board](https://github.com/users/qaahmedgomaa/projects/1) |

**Numbering.** `R1 1.3` = Review 1, section 1 ("أولًا"), item 3 — the manager's own section order and item numbers.
Where he wrote bullets or paragraphs without numbers, they are lettered in his order (`R1 5.a`, `R2 4.p1`).

**Statuses:** **Done** = changed and committed · **Done — pending approval** = ready, waits for the BO / joint review
· **Open** = needs someone else's answer (named).

---

## Review 1 — 2026-12-10

### 1. Business Analysis

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R1 1.1 | The business is split into Features, then Features into Tasks; why functional groups instead, and how is each Feature managed on its own? | My first split followed functional areas because the AI's first skill did; it did not follow the agreed process | 11 Features (F-01 … F-11), each with its own section and status; requirements regrouped by Feature; one GitHub issue per Feature with its tasks as sub-issues | [features.md], [requirements.md] v1.4, [Issues] | Done |
| R1 1.2 | Link each Feature to its requirements, business rules and acceptance criteria | Every Feature must show its REQ / BR / AC / NFR | Each Feature section lists REQ, BR, AC, NFR and sources; traceability section 0 | [features.md], [traceability] §0 | Done |
| R1 1.3 | 50 accounts and 10,000 assets — not 50 concurrent users; why was that added? | The AI added an unsourced condition and I did not catch it | CR-01: NFR-05 corrected; the concurrent-user load test removed; volume check TC-74 instead (D-47) | [requirements.md] NFR-05, [test-strategy] TC-74 | Done |
| R1 1.4 | Camera capture and GPS are optional enhancements; make the spec and plan consistent | Optional = Could, in every artefact | CR-02: both in Feature F-11 (Could); CouldTag in the design; T-29 / TC-85 Could; not built in Plan A (D-48, D-67) | [features.md] F-11, [design] §0, [plan] §3 | Done |
| R1 1.5 | How are business changes after approval handled, and how are the affected outputs found? | A change process with impact analysis | Change management: CR process (record → impact analysis from the traceability matrix → BO approval → update → reopen Features → retest); CR issue form | [requirements.md] §12, CR form | Done |
| R1 1.6 | No asset status history does not mean no technical / security logs | Business audit trail ≠ technical and security logs | Both defined; audit trail out of scope (D-05); technical and security logs specified (what, where, never secrets) | [requirements.md], [spec] §8 | Done |

### 2. Product Design

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R1 2.1 | A complete, reusable Design System, or only UI guidelines? | Only guidelines existed | Design system: tokens, 37 components with states, keyboard, RTL; patterns; component gallery in the prototype | [design-system], prototype | Done |
| R1 2.2 | How do you make sure the built screens match the approved design and the AI does not redesign or create duplicate components? | Rules for the AI + checks | Components only from the catalog; design changes only via DC-NN; visual comparison against approved baselines (T-27) + human review (TC-81a) | [design] §10, [test-strategy] §2 | Done |
| R1 2.3 | Clear link Feature → screens → user flows | A Feature map | Feature map: Feature → screens / dialogs → flows → roles → components | [design] §0 | Done |
| R1 2.4 | How did you check the design covers all Features, use cases and edge cases? | Coverage check + edge cases | 11 / 11 Features have a screen and a flow; edge-case matrix per Feature | [design] §0, [edge-cases] | Done |
| R1 2.5 | Criteria for visual quality and UX, besides prototype functional tests | Use recognized criteria | Nielsen's 10 heuristics + WCAG 2.1 AA checklist; findings DR-20 … DR-50 | [review-findings] | Done |
| R1 2.6 | How are design problems deferred to implementation handled and linked to tasks? | Every deferred item needs an owner task | Deferred items mapped to tasks (B5) and written into those GitHub task issues (T-05, T-07, T-08, T-13, T-22, T-25, T-26, T-27, T-33) | [review-findings] B5, [Issues] | Done |
| R1 2.7 | Visual design and prototype reviewed and approved before implementation | No implementation before visual approval | Visual approval package (AR / EN, 360 / 1366 px) in `screens/`; Phase 04 waits for the joint review | [design] §11, `docs/02-product-design/screens/` | Open — BO visual approval |

### 3. Engineering Planning & Solution Design

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R1 3.1 | Why Django first, then Node.js? | Both were chosen before I knew the organization's technology | Organization context collected first; history kept in ADR-01; final choice .NET 10 LTS (D-46) | [context], [ADR-01] | Done |
| R1 3.2 | Why was .NET not compared? Which technologies does the company really use? | The comparison missed the organization's stack | Development team's answer recorded (ASP.NET Core, C#, Oracle + EF Core, ArcGIS, xUnit, Jenkins → IIS); .NET compared on the 9 criteria and chosen | [context], [ADR-01] | Done |
| R1 3.3 | Why Fastify instead of Express, NestJS, ...? | Comparison of Node frameworks | Superseded: Node.js is no longer the back end; the old comparison stays in ADR-01's history | [ADR-01] | Done (superseded) |
| R1 3.4 | Why JavaScript instead of TypeScript? | The earlier reason was wrong | React + TypeScript (strict); the wrong statement corrected in the ADR | [ADR-10] | Done |
| R1 3.5 | Why SQLite? How does it compare with other databases and the company's technology? | A real database study | SQLite for development / demo, Oracle for production, tests on both; studied by volume, concurrency, spatial, integrity, backup, licences, team skills | [ADR-11] | Done |
| R1 3.6 | Why Leaflet instead of ArcGIS Maps SDK — requirements or only cost and ease? | Compare on requirements, not only cost | ArcGIS Maps SDK, conditional: first task checks OSM tiles without a key, else Leaflet; one engine only; no key in packages (D-61) | [ADR-02] | Done |
| R1 3.7 | Architecture pattern for back end and front end; separation, maintenance, testing, development | Explain it, not only name it | Layered: Controller → Service → Repository; front-end feature folders, one API layer, one map module; with examples | [spec] §1, [ADR-01] | Done |
| R1 3.8 | Why one repository and one process? Which alternatives? | Separate decisions with alternatives | ADR-12 one repository; ADR-13 one package for this delivery, SPA / API may be split in production on one domain | [ADR-12], [ADR-13] | Done |
| R1 3.9 | How can the database or map provider change without big impact? | Isolation behind interfaces, proven by tests | Repositories behind interfaces, provider by configuration, tests on both databases; map behind the `AssetMap` interface | [spec] §11 Q5, Q7 | Done |

### 4. Implementation Plan & Project Tracking

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R1 4.1 | At any time, the status of each Feature and its tasks? | A real tracker, used | GitHub Project "GeoAssets": Feature issues with their tasks as sub-issues (progress shown); Status field | [Issues], board (README) | Done |
| R1 4.2 | What is done, what remains, what is blocked by dependencies or bugs? | Status + dependency links | "Blocked by" links between tasks; Status values incl. Blocked; bugs linked to their Feature / task | board, [Issues] | Done |
| R1 4.3 | Link a bug to the Feature, task and test case | Required fields | Bug form requires Feature and test case; task and REQ / BR fields | `.github/ISSUE_TEMPLATE/bug_report.yml` | Done |
| R1 4.4 | When is a task done? A Feature? | Definitions of done | Task gate and Feature gate | [test-strategy] §7.1, §7.2 | Done |
| R1 4.5 | All tasks done but a test fails — does the Feature stay open? | Yes | Feature stays In Test; a bug is opened; Done only after the fix and retest | [test-strategy] §7.2, §8.3 | Done |
| R1 4.6 | Bug in a closed Feature: reopen, fix, retest? | Reopening rule | Feature → Reopened; fix with regression test; retest the Feature and related Features | [test-strategy] §8.3, project-tracking skill | Done |
| R1 4.7 | Adding or changing a Feature during implementation; re-planning tasks and tests | CR + re-plan | CR with impact analysis; reopen affected Features; re-plan at the checkpoints | [requirements.md] §12, [plan] §6–8 | Done |
| R1 4.8 | Actual progress vs the approved plan | Measure it | Estimate / Actual (min) and Planned day on every task; checkpoints mid-day 1, end of day 1, mid-day 2; WORKLOG | [plan] §6, board | Done |

### 5. Plan and time (bullets lettered)

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R1 5.a | Basis of the estimates | State it | Measured AI run times + measured human review / testing time; limits stated | [plan] §2 | Done |
| R1 5.b | Time for code review and fixing problems | Include it | Human time per task = review, run, fix | [plan] §2, §4 | Done |
| R1 5.c | Time for testing, bug fixing, retest and delivery | Include all phases | Testing 165 min, bug fixing 60 min, release 55 min | [plan] §2 | Done |
| R1 5.d | Priorities and dependencies between tasks | Order from dependencies | Task order and "blocked by" links; dependency graph | [plan] §4–5, [Issues] | Done |
| R1 5.e | Critical path consistent with the real dependencies | Compute it, do not draw it | Critical path computed by script from the dependencies (485 min) | [plan] §5 | Done |
| R1 5.f | A realistic plan that fits the time without breaking the Must requirements | Fit, keep Must | Plan A: 2 days, all Must Features; checkpoints and pre-ordered cuts | [plan] §3, §6–7 | Done — pending approval |

### 6. Testing & Quality Assurance

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R1 6.1 | Link tests and bugs to Features and tasks | Traceable both ways | TCs per Feature (traceability §0, checklist in each Feature issue); tests per task in task issues; bug form fields | [traceability] §0, [Issues] | Done |
| R1 6.2 | No Critical bugs alone does not mean complete | Must requirements and key tests count | System acceptance: all Must Features Done, NFRs checked, no open Critical / High, known issues listed | [test-strategy] §9.1 | Done |
| R1 6.3 | Completion conditions per Feature and for the final system | Gates | Feature gate and system acceptance gate | [test-strategy] §7.2, §9.1 | Done |
| R1 6.4 | Methodology and skills for Implementation, Testing and Release; keeping the process | Skills per phase | implementation, qa-testing, release and project-tracking skills; lifecycle table in CLAUDE.md | `.claude/skills/`, [CLAUDE.md] | Done |

### 7. Decisions from the Business Owner (bullets lettered)

| # | What the comment said | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R1 7.a | Arabic search ignores letter variants and diacritics; stored data unchanged | New business rule | BR-23 (CR-03, D-43); search key in the spec; TC-89 | [requirements.md] BR-23 | Done |
| R1 7.b | No ArcGIS key required; explain the technical choice | Explain the map choice | ADR-02 study; no key ever shipped in a package (D-61) | [ADR-02] | Done |
| R1 7.c | Keep the time box; review the plan before approval | Fit the box | Plan A fits 2 days (D-66, D-67) | [plan] | Done — pending approval |
| R1 7.d | The other proposals are reviewed with the updated outputs | Proposals separate from scope | 18 proposals with value, problem, now / future, priority, impact | [proposals] | Open — BO review |
| R1 7.p1 | Do not start Implementation before approval of all phases, the plan and the tracking | Gate | Rule in CLAUDE.md; Phase 04 not started | [CLAUDE.md] | Done (respected) |

---

## Review 2 — 2026-12-13

### 1. Goal of the task and working with the AI

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R2 1.p1 | I lead the lifecycle: discuss, understand, study alternatives, verify, weigh pros and cons and impact, then decide myself | The AI proposes; I verify and decide | CLAUDE.md rules: verify at official sources (UNVERIFIED must not drive a decision); the AI never decides; every ADR has a "User decision" with the reason; I gave my decisions in writing (D-46, D-58 … D-61, D-67); unknown answers stay open (Q-C1) | [CLAUDE.md], [decisions-log], ADRs | Done |

### 2. Business Analysis

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R2 2.1 | Clear, independent Features | — | F-01 … F-11 | [features.md] | Done |
| R2 2.2 | Each Feature linked to REQ, BR, AC | — | Per-Feature sections | [features.md] | Done |
| R2 2.3 | Each Feature traceable through all phases | Feature → design → plan → tests → tracker | Traceability §0; design Feature map; tasks per Feature; Feature issues with TC checklists | [traceability] §0, [design] §0, [Issues] | Done |
| R2 2.4 | Correct the 50-concurrent-users assumption (initial volume) | — | CR-01 (D-47) | [requirements.md] NFR-05 | Done |
| R2 2.5 | Camera and GPS optional; core = optional photo upload and picking the location on the map | — | CR-02 (D-48); photo upload in F-05 (Must); map picking REQ-MAP-01 in F-04 (Must); camera / GPS in F-11 (Could) | [features.md] | Done |
| R2 2.6 | Business audit trail vs technical and security logs | — | Defined | [requirements.md], [spec] §8 | Done |
| R2 2.p1 | The change process must cover every affected output: REQ, BR, design, technical spec, tasks, test cases, traceability matrix | Impact analysis lists all of them | Step 2 of the CR process lists every artefact type; CR form asks for it | [requirements.md] §12.1, CR form | Done |
| R2 2.p2 | Features already implemented, tested or closed that a change affects | Reopening | Step 5: affected Features go back to In Progress / In Test, with retest and regression | [requirements.md] §12.1 | Done |

### 3. Consultative thinking and proposals

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R2 3.p1 | Propose ideas that add value: value, problem, now or future, priority, impact on time / cost / complexity; keep them apart from approved scope | Advise the client, do not build without approval | 18 proposals (PRO-NN) with these fields; rule: proposals stay out of scope until the BO accepts | [proposals], [CLAUDE.md] rule 8 | Done — BO to review |

### 4. Product Design

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R2 4.1 | Clear, reusable Design System | — | Design system v1.0 | [design-system] | Done |
| R2 4.2 | Tokens, components, patterns; how consistency is ensured | — | Tokens with contrast ratios, 37 components, patterns; catalog rule | [design-system] | Done |
| R2 4.3 | Feature → screens → flows | — | Feature map | [design] §0 | Done |
| R2 4.4 | Coverage of all functions, states and edge cases | — | Edge-case matrix per Feature | [edge-cases] | Done |
| R2 4.5 | Criteria for design quality, UX and accessibility | — | Nielsen's 10 + WCAG 2.1 AA | [review-findings] | Done |
| R2 4.6 | Deferred problems linked to the responsible tasks | — | B5 table + GitHub task issues | [review-findings] B5, [Issues] | Done |
| R2 4.7 | How the AI keeps to the design system and approved design during implementation | Rules + checks | Implementation skill: catalog components only; DC-NN for any change; visual comparison | [design] §10, `.claude/skills/implementation/` | Done |
| R2 4.8 | New components or design changes during implementation | A controlled path | DC-NN process: request, impact, approval, catalog update, baselines regenerated | [design] §10.1 | Done |
| R2 4.9 | A way to check that built screens match the approved design | — | Visual comparison in T-27 + human side-by-side review TC-81a | [test-strategy] §2, TC-81a | Done |
| R2 4.p1 | Understand visual regression with Playwright: what it can check and what needs a human | Its limits | Screenshot assertions catch unintended pixel changes after acceptance; the first comparison and anything about quality, meaning or UX is a human review | [design] §10.2, [test-strategy] §2 | Done |
| R2 4.p2 | Functional and visual tests do not replace a design / UX review and approval; see the updated design system and prototype; visual approval before implementation | — | Updated design system, prototype and screenshots ready for the joint review | `docs/02-product-design/` | Open — BO visual approval |

### 5. Engineering Planning & Solution Design

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R2 5.p1 | Choose on the 9 factors (business, company technology, team skills, development / maintenance, security / performance, scalability, cost / licences, testing / delivery, product continuity) | Every ADR uses the same criteria | Each ADR has ≥ 3 options incl. the organization's technology, scored on the 9 criteria, with verified facts | [technical-decisions], ADRs | Done |
| R2 5.1 | Back end: previous vs current choice; impact of the change on decisions, spec, APIs, tests and plan | Show the change and its effect | ADR-01 rev 4 compares; spec, API, tests and plan rewritten for .NET (plan v1.0 change table) | [ADR-01], [spec], [plan] | Done |
| R2 5.2 | JavaScript vs TypeScript: correct the wrong statement | — | ADR-10 corrected | [ADR-10] | Done |
| R2 5.3 | Database study on the listed factors | — | ADR-11 study by topic; Oracle spatial verified | [ADR-11] | Done |
| R2 5.4 | GIS: Leaflet vs ArcGIS and alternatives; company GIS experience part of the study | — | ADR-02 facts E1–E13; decision D-46 / D-61 | [ADR-02] | Done |
| R2 5.5 | Understand the back-end and front-end architecture (layers, rules, database, testing, adding Features, replacing parts; components, services, state) | — | Explained with diagrams and code shapes | [spec] §1 | Done |
| R2 5.6 | Separate repository topology, application, deployment, network | — | ADR-12, ADR-01, ADR-13, ADR-14 | [spec] §2 | Done |

### 6. Scalability, Extensibility & Maintainability (manager's questions 1–12)

| # | Question | What changed | Where | Status |
|---|---|---|---|---|
| R2 6.1 | How can users and data volume grow? | How / current limit / trigger | [spec] §11 Q1 | Done |
| R2 6.2 | How can new Features be added without rebuilding large parts? | " | [spec] §11 Q2 | Done |
| R2 6.3 | How can the permissions system evolve? | " | [spec] §11 Q3 | Done |
| R2 6.4 | How can integrations be added? | " | [spec] §11 Q4 | Done |
| R2 6.5 | How can map and geographic capabilities evolve? | " | [spec] §11 Q5 | Done |
| R2 6.6 | How can image / file storage evolve? | " | [spec] §11 Q6 | Done |
| R2 6.7 | How can the database or runtime evolve? | " | [spec] §11 Q7 | Done |
| R2 6.8 | How can performance improve as data grows? | " | [spec] §11 Q8 | Done |
| R2 6.9 | How are responsibilities separated and direct dependencies reduced? | " | [spec] §11 Q9 | Done |
| R2 6.10 | How can components and services be reused? | " | [spec] §11 Q10 | Done |
| R2 6.11 | How are maintenance, testing and fixing kept easy? | " | [spec] §11 Q11 | Done |
| R2 6.12 | Limits of the architecture and conditions to evolve it | Table of limits, conditions, next steps | [spec] §11 Q12 | Done |
| R2 6.p1 | Initial volume is not the lifetime maximum; no over-engineering; propose future engineering ideas with reasons | Stated at the top of §11; "deliberately not built now" list; each limit has a next step | [spec] §11 | Done |

### 7. Project Tracking & Feature Lifecycle (manager's questions 1–12)

| # | Question | Answer (what changed) | Where | Status |
|---|---|---|---|---|
| R2 7.1 | Status of each Feature at any time | Project board, Status field on every Feature issue | board, [Issues] | Done |
| R2 7.2 | Tasks of each Feature | Tasks are sub-issues of their Feature issue (parent shows completion) | [Issues] | Done |
| R2 7.3 | Done / remaining / blocked by dependencies or bugs | Status (Todo … Done, Blocked); "blocked by" links; linked bugs | board | Done |
| R2 7.4 | Test cases linked to Features, requirements and tasks | Traceability §0; TC checklist in each Feature issue; "Tests first" in each task issue | [traceability] §0, [Issues] | Done |
| R2 7.5 | Bug linked to Feature, task and test case | Bug form fields (Feature and TC required) | bug form | Done |
| R2 7.6 | When is a task done? | Task gate | [test-strategy] §7.1 | Done |
| R2 7.7 | When is a Feature done? | Feature gate incl. BO acceptance | [test-strategy] §7.2 | Done |
| R2 7.8 | All tasks done but a test failed | Feature stays In Test; bug; retest | [test-strategy] §7.2, §8.3 | Done |
| R2 7.9 | Bug in a closed Feature | Reopened → fix + regression test → retest → Done | [test-strategy] §8.3 | Done |
| R2 7.10 | Business change: find affected Features, tasks, tests, outputs | CR impact analysis from the traceability matrix; reopen | [requirements.md] §12 | Done |
| R2 7.11 | Actual progress vs plan | Estimate / Actual (min), Planned day, checkpoints, WORKLOG | [plan] §6, board | Done |
| R2 7.12 | History of changes, decisions and approvals | Git history; ADR revision tables; decisions-log incl. approvals; issue timelines | [decisions-log], ADRs | Done |
| R2 7.p1 | A real mechanism, not theory | Issues, sub-issues, dependencies and board created by `scripts/tracking/create-issues.ps1` (kept in the repo, re-runnable) | [Issues], board | Done |

### 8. Implementation Plan & Time Management (bullets lettered)

| # | What the comment asked | What changed | Where | Status |
|---|---|---|---|---|
| R2 8.a | Basis of the estimates | Measured AI run times + human time | [plan] §2 | Done |
| R2 8.b | Time to set up the environment | T-00: 30 min | [plan] §2, §4 | Done |
| R2 8.c | Time for implementation | 615 min incl. review | [plan] §2 | Done |
| R2 8.d | Time for code review | Part of each task's human time | [plan] §2, §4 | Done |
| R2 8.e | Time for tests | 165 min (Phase 05) + tests-first inside tasks | [plan] §2 | Done |
| R2 8.f | Time for bug fixing and retest | T-39: 60 min + cut 8 | [plan] §2, §7 | Done |
| R2 8.g | Time for packaging and delivery | T-32, T-41, T-42: 55 min | [plan] §2 | Done |
| R2 8.h | Dependencies between tasks | Graph + "blocked by" links | [plan] §5, [Issues] | Done |
| R2 8.i | Critical path consistent with real dependencies | Computed by script: 485 min | [plan] §5 | Done |
| R2 8.j | Tracking and re-planning | Checkpoints, cuts in order, triggers | [plan] §6–8 | Done |
| R2 8.p1 | The change to .NET and Oracle must be reflected in the plan; plan all remaining phases | Plan v1.0 change table; Phases 04–06 planned; Oracle CI deferred by decision (T-34) | [plan] §1, §3 | Done — pending approval |

### 9. Testing & Quality Assurance (manager's questions 1–8)

| # | What the comment asked | What changed | Where | Status |
|---|---|---|---|---|
| R2 9.p1 | Test methodology; coverage of REQ, BR, AC | Tests from ACs; positive / negative / boundary; lowest useful level; traceability | [test-strategy] §1, §4 | Done |
| R2 9.1 | Manage test cases and link them to Features | Traceability §0; Feature issue checklists | [traceability] §0 | Done |
| R2 9.2 | Record results and evidence | Evidence rules and locations | [test-strategy] §6.2 | Done |
| R2 9.3 | Log, classify and link bugs | Severity, labels, bug form | [test-strategy] §8.1–8.2 | Done |
| R2 9.4 | Follow fixes and retest | Bug lifecycle | [test-strategy] §8.3 | Done |
| R2 9.5 | Regression testing | Regression test per bug; full run before release | [test-strategy] §12 | Done |
| R2 9.6 | Feature completion conditions | Feature gate | [test-strategy] §7.2 | Done |
| R2 9.7 | Final system acceptance conditions | System acceptance gate | [test-strategy] §9.1 | Done |
| R2 9.8 | Release and delivery conditions | Release conditions | [test-strategy] §9.2 | Done |
| R2 9.p2 | No Critical bugs alone ≠ complete; clear quality gates throughout | Task, Feature, Phase 05, system and release gates | [test-strategy] §7, §9 | Done |

### 10. Skills, Instructions & Workflows

| # | What the comment asked | What changed | Where | Status |
|---|---|---|---|---|
| R2 10.p1 | Fix the skills / instructions / workflows that caused each problem, so a new project does not repeat it | Each mistake mapped to the skill rule that now prevents it | section "Lessons → skill changes" below | Done |
| R2 10.p2 | Explain the skills for Implementation, Testing & QA, Release & Delivery | implementation, qa-testing, release; project-tracking in all phases | `.claude/skills/`, [CLAUDE.md] lifecycle | Done |
| R2 10.p3 | Skills reusable in other projects; separate general method from project facts | 7 generic skills; all GeoAssets facts in CLAUDE.md and `docs/` | `.claude/skills/`, [CLAUDE.md] | Done |
| R2 10.p4 | No large number of skills; each with a clear goal and value | 7 skills, one per phase + tracking | `.claude/skills/` | Done |

### Final — requested for the next delivery (manager's items 1–11)

| # | Requested | Where | Status |
|---|---|---|---|
| R2 F.1 | Answer all points of both reviews | This document | Done |
| R2 F.2 | Address the comments and correct the affected outputs | Rows above | Done |
| R2 F.3 | Update Business Analysis | [features.md], [requirements.md] v1.4, [proposals] | Done |
| R2 F.4 | Update Product Design, Design System, Prototype | [design] v1.6, [design-system], prototype + gallery, screens | Done |
| R2 F.5 | Update Engineering Planning & Technical Specification | [context], [spec] v1.1 | Done |
| R2 F.6 | Update technical decisions, reasons and alternatives | ADR-01 … ADR-14, [technical-decisions] | Done |
| R2 F.7 | Update the plan and estimates | [plan] v2.0 | Done — pending approval |
| R2 F.8 | Complete the tracking of Features, tasks, tests and bugs | [Issues], board, issue forms | Done |
| R2 F.9 | Update skills, instructions and workflows | `.claude/skills/`, [CLAUDE.md] | Done |
| R2 F.10 | Submit the updated outputs for review | [REVIEW-GUIDE] | Done |
| R2 F.11 | Explain what was changed for each comment | This document | Done |
| R2 F.p1 | Do not start Implementation before approval | Phase 04 not started | Done (respected) |

---

## Review 3 — 2026-12-13 (closing points 1–7)

The review lists no business scope change and asks for no new function; none was added.

| # | What the comment asked | What I understood | What changed | Where | Status |
|---|---|---|---|---|---|
| R3 1 | Document consistency: REVIEW-GUIDE and every old reference match the latest versions, numbers and approval statuses | One sweep over all documents, not only the guide | REVIEW-GUIDE rewritten to current versions (requirements v1.4, design v1.6, spec v1.2, test strategy v1.2, plan v2.1, technical-decisions v0.13), counts (11 Features, 27 REQ, 23 BR, Q-01 … Q-23, DR-01 … DR-51, 83 TCs), statuses and stack; stale references fixed in ADR-08/-09/-11, ADR table revisions, traceability and test-strategy inputs, design 10.2, review-findings B5, labels, README; old stack names stay only in dated history rows | [REVIEW-GUIDE], ADRs, [technical-decisions] | Done |
| R3 2 | Final prototype for visual review and approval; automated tests do not replace human approval | The visual review is mine (human); then the BO approves | Visual-review package: how to open the prototype and the gallery (`#/gallery`), the 92 screenshots (23 views × AR / EN × 360 / 1366 px), checklist V-01 … V-11, where to record findings and the approval (D-71); real-phone route (`tools/serve-prototype.js`). **Visual review 1 done by the user → VR-01 … VR-04** (rows below) | [REVIEW-GUIDE] §7, [visual review 1] | **Done** — visual review 1 closed (D-76); BO approval in the joint review |
| R3 2 · VR-01 | (user) Bug: the from/to date filter does not open the calendar | Root cause first, then fix for click anywhere + keyboard, AR and EN | Root cause: DR-12 made the field plain text and C-07 deferred the picker. Fix in C-07: browser calendar behind the DD/MM/YYYY field (click, button, Alt+↓, F4); DC-02; 10 baselines | BUG-01 [#55]; design-system C-07, design 5.6b | **Closed** by the user (#55, D-76) |
| R3 2 · VR-02 | (user) Design change: success toast is a full-width bar | Fix the component, not each screen | C-21 compact, reading-start corner, ~5 s with pause, ✕, persistent `role="status"` live region; design 5.9; gallery | DC-01 [#56]; design-system C-21 | **Closed** by the user (#56, D-76); BO sees DC-01 … DC-03 in the joint review |
| R3 2 · VR-02 / DC-03 | (user decision) Toast at the top center of the content area, same in AR and EN, never over the title or main actions | Change the position only, in the component | C-21: top center, floats, steps below the title / action row when it would cover it; compact, wraps; ~5 s, ✕, `role="status"` kept; 4 gallery baselines | DC-03 → [#56]; design-system C-21, design 5.9 | **Closed** by the user (#56, D-76) |
| R3 2 · VR-03 | (user) Needs decision: camera opens the file picker | Confirm the input; give a phone test route; do not change F-11 | Input now `accept="image/*" capture="environment"` (was `image/jpeg,image/png`); JPG/PNG still validated; phone route via `serve-prototype.js` | [#57] (`needs-decision`) | **Closed** (not a bug: camera works on a real phone, #57); **F-11 Deferred** (D-75) |
| R3 2 · VR-04 | (user) Bug: long text without spaces in Notes overflows the edit form | Fix and check all text fields and detail views | Root cause: textarea default `resize: both`, no `max-width` (drag widened it past the card; typing alone wraps in Chromium, Firefox, WebKit). Fix in C-09 and all fields; edit, details, list, map popup, gallery checked | BUG-02 [#58]; design-system C-09 | **Closed** by the user (#58, D-76) |
| R3 3 | A bug is never closed automatically by a fix or a merged PR; link the fix, retest, verify, then close | No closing keywords for bugs; closed only by the tester after a passed retest | **Skills fixed at the cause:** project-tracking (commit rule), implementation ("Fixing a bug", "Never"), qa-testing (bugs); CLAUDE.md; bug form (closing rule + "Found in phase"); test-strategy 7.1 and 8.3; README | `.claude/skills/`, [CLAUDE.md], bug form, [test-strategy] §8.3 | Done |
| R3 4 | Time-reduction options consistent with the Feature, test and delivery gates; a mandatory test not run or failed is not passed; an unmet mandatory requirement is not complete | A cut can move work, never relax a gate | Result values Passed / Failed / Blocked / **Not run**; Feature gate and system acceptance fail on a mandatory test Not run / Failed or an unmet Must requirement; every cut in plan.md §7 rechecked — the "Edge / Firefox smoke only" cut removed (it left NFR-01 unverified); cuts now 110 min; **skills fixed:** qa-testing (result values, gates), solution-design (options never change a gate), project-tracking (rules) | [plan] §7, [test-strategy] §6.2, §7.2, §9.1 | Done |
| R3 5 | Separate "designed to allow Oracle" from "Oracle implemented and tested"; never record untested compatibility as proven | Wording everywhere + a rule for the future | Oracle status note in ADR-11 (rev 2) and CLAUDE.md; all current claims of "tests on both / tested on Oracle" changed to "SQLite now, Oracle in T-34" (ADR-03, -04, -08, -09, -11, spec v1.2, test strategy, traceability, technical-decisions, plan, REVIEW-GUIDE); release notes must say "Oracle: designed for, not yet tested"; **skill fixed:** solution-design rule 2, qa-testing (claims only for what was tested), implementation ("Never") | [ADR-11], [spec], [test-strategy] §9.2 | Done |
| R3 6 | Keep the 2-day plan as the target; measure actual time from the start and compare at the checkpoints; never lower quality or record unverified results to meet the time | Target, not promise | plan v2.1 §6: actual time from the first minute, comparison at C1 / C2 / C3, overrun reported, a "never, to meet the time" list; **skills fixed:** project-tracking (progress against plan), solution-design (plan as target) | [plan] §6 | Done |
| R3 7 | Prove real use of the GitHub tracker, method and skills during implementation, and measure their effect on quality, time and cost; no new documents without need | Measures in the tracker and the work log only | Project fields **"Found in phase"** and **"AI usage (%)"** added (with Estimate / Actual (min)); WORKLOG line format for Phases 04–06 (estimate vs actual, bugs found, Claude usage % from the usage page); summed per phase in the final report T-42; **skill fixed:** project-tracking "Measuring the effect of the method"; no new document | [plan] §8, board, [CLAUDE.md] | Done — measuring starts with Phase 04 |
| R3 p1 | Phases approved explicitly after the closing points and the visual review, before implementation | Gate | Phase 04 not started; approvals A-1 … A-3 in REVIEW-GUIDE §5.1 | [REVIEW-GUIDE] §5.1 | Open — second-reviewer technical discussion, then explicit approvals (D-74) |

---

## Manager's final notes — 2026-12-13 (no new review cycle)

| # | What the note asked | What changed | Where | Status |
|---|---|---|---|---|
| FN 1 | Record the current approvals; implementation not yet approved; technical discussion with a second reviewer pending | Approvals table rewritten to the current state; Phase 04 "Not approved — must not start" (D-74), then updated: second reviewer approved implementation (D-77); manager approved implementation and testing, to be informed for review (D-79) | [decisions-log] §2, D-74, D-77, D-79 | Done |
| FN 2 | Update remaining old references, especially decisions-log.md and tasks.md | decisions-log header, sources and approvals; tasks.md → plan v2.1, T-34 after delivery, T-29 Deferred, DR-18 → T-33; REVIEW-GUIDE | decisions-log, `03-engineering/tasks.md`, [REVIEW-GUIDE] | Done |
| FN 3 | Record the final closure of VR-01 … VR-04 (#55 … #58) everywhere | Closure with time and result in the visual review record, this response, REVIEW-GUIDE, decisions-log (D-76), design DC register, board status Closed | [visual review 1], D-76 | Done |
| FN 4 | F-11: out of approved scope, Deferred | CR-04; requirements v1.5, features v1.1, plan, traceability, tasks.md; tracker #11 and #54 labelled `deferred` | D-75 | Done |

---

## Lessons → skill changes

| Mistake (where it happened) | Lesson | Skill fixed (rule) |
|---|---|---|
| Business split into functional areas, not Features (R1 1.1) | Split into Features, then tasks | **business-analysis** — Feature register and one section per Feature |
| "50 users online at the same time" without a source (R1 1.3) | No number, limit or condition without a source | **business-analysis** — rule 1 "Every statement needs a source" |
| Camera / GPS "optional" became Must in places (R1 1.4) | Keep the owner's priority words everywhere | **business-analysis** — rule 2 "Keep the Business Owner's priority words" |
| No change process covering all outputs (R1 1.5, R2 2.p1) | CR with impact analysis and reopening | **business-analysis** (change management), **project-tracking** (rules) |
| Only UI guidelines; no coverage or quality criteria (R1 2.1–2.5) | Design system, Feature map, edge cases, heuristic + WCAG evaluation | **product-design** — design system, Feature map, edge-case matrix, evaluation steps |
| Stack chosen before knowing the organization's technology (R1 3.1–3.2) | Context before options | **solution-design** — rule 1 and Step 0 "Organization context" |
| Wrong TypeScript statement accepted (R1 3.4, R2 5.2) | Verify at official sources; mark UNVERIFIED | **solution-design** — rule 2 "Verify facts"; CLAUDE.md rule 1 |
| Repository, deployment and network mixed (R1 3.8, R2 5.6) | Four separate topology choices | **solution-design** — Step 2 "Topology, as four separate choices" |
| Scalability stated, not shown (R2 6) | Growth, extension, limits, triggers | **solution-design** — Step 2 item 4 and checklist |
| Plan covered code only and did not fit the time (R1 5, R2 8) | Estimation basis, all phases, critical path, fit or options | **solution-design** — Step 3 plan rules |
| Tracking documented, not used (R1 4, R2 7.p1) | The tracker is used, not only documented | **project-tracking** — goal and GitHub implementation; applied with `scripts/tracking/create-issues.ps1` |
| "No Critical bugs" used as the only gate (R1 6.2) | Gates for task, Feature, system, release | **qa-testing** — quality gates and acceptance |
| AI decisions taken without my study (R2 1) | The user decides after discussion and verification | CLAUDE.md "Review and decision rules for the AI" rules 1–2, 7 |
| Bug-closing keyword allowed by the tracking rule (`Closes #N`) (R3 3) | A merge must never close a bug | **project-tracking** (commit rule), **implementation** ("Fixing a bug"), **qa-testing** (bugs); CLAUDE.md; bug form |
| Time cuts that could leave a mandatory check unverified (R3 4) | Cuts move work; gates never change; Not run ≠ Passed | **qa-testing** (result values, gates), **solution-design** (Step 3 options), **project-tracking** (rules) |
| "Tests on both databases" written before any Oracle test existed (R3 5) | Designed-for ≠ tested-on | **solution-design** rule 2, **qa-testing** gates note, **implementation** "Never" |
| Plan treated as a promise; no measurement of the method (R3 6, 7) | Plan = target; measure actual time, defects, cost | **project-tracking** "Progress against plan" and "Measuring the effect of the method"; **solution-design** Step 3 |
| Summary documents left behind newer versions (R3 1) | Sweep all references when a document changes | Applied in this batch; checked by script (versions, links) |

[features.md]: 01-business-analysis/features.md
[requirements.md]: 01-business-analysis/requirements.md
[proposals]: 01-business-analysis/proposals.md
[design]: 02-product-design/design.md
[design-system]: 02-product-design/design-system.md
[edge-cases]: 02-product-design/edge-cases.md
[review-findings]: 02-product-design/review-findings.md
[context]: 03-engineering/context.md
[spec]: 03-engineering/technical-spec.md
[technical-decisions]: 03-engineering/technical-decisions.md
[traceability]: 03-engineering/traceability-matrix.md
[test-strategy]: 03-engineering/test-strategy.md
[plan]: 03-engineering/plan.md
[ADR-01]: decisions/ADR-01-architecture-and-tech-stack.md
[ADR-02]: decisions/ADR-02-map-library-and-base-map.md
[ADR-10]: decisions/ADR-10-front-end.md
[ADR-11]: decisions/ADR-11-database.md
[ADR-12]: decisions/ADR-12-repository-topology.md
[ADR-13]: decisions/ADR-13-deployment-architecture.md
[ADR-11 rev 2]: decisions/ADR-11-database.md
[visual review 1]: reviews/visual-review-01-2026-12-13.md
[#55]: https://github.com/qaahmedgomaa/geoassets/issues/55
[#56]: https://github.com/qaahmedgomaa/geoassets/issues/56
[#57]: https://github.com/qaahmedgomaa/geoassets/issues/57
[#58]: https://github.com/qaahmedgomaa/geoassets/issues/58
[decisions-log]: decisions-log.md
[REVIEW-GUIDE]: REVIEW-GUIDE.md
[CLAUDE.md]: ../CLAUDE.md
[Issues]: https://github.com/qaahmedgomaa/geoassets/issues
