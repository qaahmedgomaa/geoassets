# GeoAssets — Project Instructions

The skills in `.claude/skills/` are **generic and reusable**. Everything specific to GeoAssets (names, rules, people,
decisions, dates, stack) lives **here** and in `docs/` — never in a skill.

## What this project is
GeoAssets is a simple web application for an organization that manages **public utilities / public facilities**. It
registers field assets (street lights, trees, signs, ...) with their geographic location, photo and condition.
The original business input is `docs/00-input/business-requirements.md` (Arabic). It is the source of truth.

This is a training assignment. It is evaluated on the **whole lifecycle and its documentation**, not only the final
app. Every phase must leave clear, reviewable outputs in the repo.

## People and roles (project-specific)
| Role | Who | Decides |
|---|---|---|
| Business Owner (BO) | The organization's business owner | Business rules, scope, priorities, approvals of Phases 01 and 02, change requests, time box |
| Manager | Assignment manager / reviewer | Review of the lifecycle and the plan; Phase 03 review |
| User (developer) | The person working with the AI in this repo | Technical decisions (ADRs), tool choices; relays BO answers |
| Organization's development team | Back-end developers of the organization | Facts about the organization's technology (e.g. TQ-09) |

## Lifecycle (follow in order — never skip a phase)
| Phase | Skill | Output folder | Gate before next phase |
|---|---|---|---|
| 01 Business Analysis | `business-analysis` | `docs/01-business-analysis/` | Business Owner approval |
| 02 Product Design | `product-design` | `docs/02-product-design/` | Business Owner approval (incl. visual approval) |
| 03 Engineering Planning & Solution Design | `solution-design` | `docs/03-engineering/`, `docs/decisions/` | Reviewed with the manager; user decisions recorded in ADRs |
| 04 Implementation | `implementation` | `src/`, `tests/` | Tasks done per definition of done; all tests pass in CI |
| 05 Testing & QA | `qa-testing` | `docs/05-testing/` | System acceptance gate (all Must Features Done, no open Critical/High bug) |
| 06 Release & Delivery | `release` | `docs/06-release/` | Release checklist; app runs from a clean environment |
| All phases | `project-tracking` | GitHub Issues + GitHub Project; `docs/decisions-log.md`; `WORKLOG.md` | — |

Rules:
- Do not start a phase until the previous phase's output is marked **Approved** in its document.
- If asked to work on a later phase while an earlier one is not approved, stop and say so.
- **Joint review of Phases 01–03** (BO decision, voice message 2026-12-10, 19:30): the BO reviews Business Analysis,
  Product Design and the Plan together. **Phase 04 does not start until Phases 01, 02 and 03 are all Approved**
  after that review. Phase 02 and 03 documents use "Complete — pending joint review" until then.
- **Time box (BO decision, 2026-12-13): implementation + testing + delivery in 2 working days.** The plan must fit it
  or offer scope options for the BO.
- Out of scope for now: governance, hooks, automation of the process itself.

## Review and decision rules for the AI
1. **Verify facts at official sources.** Versions, support dates, licences, prices and capabilities are checked at the
   official source; write the link and the date checked. Anything not verified is marked `UNVERIFIED` and must not
   drive a decision.
2. **Decisions are the user's (technical) or the BO's (business).** The AI studies, explains, compares and recommends;
   it never decides alone. Record the decision, who made it, when and why (ADR or `docs/decisions-log.md`).
3. **Every statement needs a source** (input sentence, Q/DQ/TQ answer, decision-log entry). No unsourced number,
   limit or condition. Unsourced → question with a proposed default, `ASSUMPTION`, or proposal.
4. **Keep the BO's priority words.** Optional / enhancement = `Could`, everywhere (ACs, design, tasks, tests).
5. **Stop and ask** when: a business rule is missing, unclear or seems wrong; a decision is not covered by an ADR or
   the decisions log; a new library or service is needed (check its licence first); a document change would alter
   approved scope (→ Change Request); a task will take more than 1.5× its estimate; facts cannot be verified.
6. **Stop after each step** a skill defines and show: what was produced, what changed, what needs a decision.
7. Never mark anything Approved or Done yourself; approvals come from the BO / user and are recorded in
   `docs/decisions-log.md`.
8. Proposals stay in `proposals.md` until the BO accepts them; never add them to scope silently.

## Project tracking (GitHub)
- Repository: `qaahmedgomaa/geoassets`. Work items as **GitHub Issues** with issue forms for Feature, Task, Bug and
  Change Request; labels `type:*`, `severity:*`, `priority:*` (`.github/labels.md`).
- Each Feature (`F-NN`, `docs/01-business-analysis/features.md`) is one issue; its tasks (`T-NN`) are **sub-issues**;
  dependencies as "blocked by". Bugs link Feature, task, test case and REQ/BR.
- One **GitHub Project** (board + table) with fields Status, Item type ("Type" is reserved by GitHub), Feature,
  Priority, Severity, Estimate (min), Actual (min), Planned day, Found in phase, AI usage (%).
- Commits and PRs reference issues with **`Refs #N`**. **Never `Closes` / `Fixes` / `Resolves` for a bug or a
  Feature** (manager review 3): a bug goes Fixed → Retest and is closed by the tester only after the retest passes
  with evidence. A task may be closed by its reviewed PR when its definition of done is met.
- **Bug evidence (user's requirement, D-78):** the Bug form has an optional "Screenshots / evidence" field. When the
  AI files a bug with `gh`, it saves the screenshots (PNG, clear names) to `docs/evidence/bugs/BUG-NN/`, commits them
  and embeds them in the issue body with a repository permalink (commit SHA) so they render; API bugs carry the
  request and response (no secrets). Evidence is attached **whenever it exists**. Playwright keeps
  `screenshot: 'only-on-failure'` and `trace: 'retain-on-failure'`. Retest comments include evidence (screenshot or
  test output) whenever it exists.
- **Measure during Phases 04–06** (manager review 3): actual vs estimate per task (minutes, from the first minute),
  defects found per phase, and AI usage % per session (from the Claude usage page) — in `WORKLOG.md` and the
  Project fields. No new documents for this.
- Statuses and definitions of done: see the `project-tracking` skill.
- The GitHub CLI `gh` is installed and authenticated (2026-12-13). Issues, sub-issues, dependencies and the Project
  "GeoAssets" (https://github.com/users/qaahmedgomaa/projects/1) are created by `scripts/tracking/create-issues.ps1`.

## Project facts and decisions (summary — details in `docs/`)
- Scale (input): 50 user accounts and 10,000 assets as **initial volume** (NFR-05). No concurrent-users figure exists
  in the input.
- Saudi Arabia only; Arabic default, English available; Gregorian dates DD/MM/YYYY, Asia/Riyadh.
- Business decisions and approvals: `docs/decisions-log.md` (Q-01 … Q-22, DQ-01 … DQ-10, TQ answers, approvals).
- **User's technical decisions (D-46, recorded in ADR-01, -02, -10, -11; later D-58 … D-61, D-67):** back end **.NET 10
  LTS**; front end **React + TypeScript**; database **SQLite for development/demo; Oracle is the production target**;
  maps **ArcGIS Maps SDK for JavaScript**, confirmed by the first map task (T-20) or else Leaflet — one engine only,
  never an API key in a distributed package.
- **Oracle status: "designed to allow Oracle", not "supported".** The design avoids SQLite-only features, but nothing
  runs or is tested on Oracle until **T-34** (Oracle migration set + CI job, after delivery, D-67) passes. Never write
  that GeoAssets supports or was tested on Oracle before that.
- **Technology choices come from business questions, not a previous project** (second reviewer, D-77). Open business
  assumptions behind the stack (users, deployment, database licence, map licence, public front end / SEO) are in
  `docs/03-engineering/context.md` section 10 — ask the BO before they become hard to change.
- BO decisions of 2026-12-13: Arabic search ignores letter variants and diacritics, stored data unchanged (TQ-11 =
  yes → BR-23); no ArcGIS key has to be provided by the BO (TQ-08); time box kept (TQ-10).

## Working rules
- Use stable IDs: Features `F-NN`; requirements `REQ-<AREA>-<NN>`; `NFR-<NN>`; `BR-<NN>`; questions `Q-NN`
  (business), `DQ-NN` (design), `TQ-NN` (technical); decisions `ADR-NN` (`docs/decisions/`); business decisions
  `D-NN` (`docs/decisions-log.md`); proposals `PRO-NN` (P-NN is already used for technical review points); change requests `CR-NN`; design changes `DC-NN`; tasks `T-NN`;
  test cases `TC-NN`; bugs `BUG-NN`.
- Every later artifact (screens, tasks, tests, bugs) references the Feature and requirement IDs it covers.
- Keep it simple: the simplest solution that meets the requirements; build a foundation that allows growth, do not
  build future features now.
- Write documents in English, Markdown, short sentences, tables where helpful.

## Documentation habits
- Technical decisions → `docs/decisions/ADR-NN-title.md`. Business / design decisions and approvals →
  `docs/decisions-log.md`. Changes to approved scope → Change Request (`requirements.md` section 12).
- After each working session, append to `WORKLOG.md`: date, phase, what was done, time spent, problems.
- Commit after each meaningful step with a clear message, e.g. `docs(ba): add feature register`.

## Repo layout
```
CLAUDE.md, WORKLOG.md, README.md
.claude/skills/<skill-name>/SKILL.md     generic skills (7)
.github/ISSUE_TEMPLATE/, .github/labels.md
docs/00-input/                original business input (do not edit)
docs/01-business-analysis/    clarifications.md, features.md, requirements.md, proposals.md
docs/02-product-design/
docs/03-engineering/
docs/05-testing/
docs/06-release/
docs/decisions/               ADRs
docs/decisions-log.md         business / design decisions and approvals
docs/REVIEW-GUIDE.md
src/, tests/
```
