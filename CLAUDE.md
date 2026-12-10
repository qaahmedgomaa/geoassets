# GeoAssets — Project Instructions

## What this project is
GeoAssets is a simple web application for registering field assets (street lights, trees, signs, ...)
with their geographic location, and tracking their condition.
The original business input is in `docs/00-input/business-requirements.md`. It is the source of truth.

This is a training assignment. It is evaluated on the **whole lifecycle and its documentation**,
not only the final app. Every phase must leave clear, reviewable outputs in the repo.

## Lifecycle (follow in order — never skip a phase)
| Phase | Skill to use | Output folder | Gate before next phase |
|---|---|---|---|
| 01 Business Analysis | `business-analysis` | `docs/01-business-analysis/` | Business Owner approval |
| 02 Product Design | `product-design` | `docs/02-product-design/` | Business Owner approval |
| 03 Engineering Planning & Solution Design | `solution-design` | `docs/03-engineering/` | Reviewed with manager |
| 04 Implementation | `implementation` | `src/`, `tests/` | All tests pass |
| 05 Testing & QA | `qa-testing` | `docs/05-testing/` | No open critical bugs |
| 06 Release & Delivery | `release` | `docs/06-release/` | App runs from a clean setup |

Rules:
- Do not start a phase until the previous phase's output is marked **Approved** in its document.
- If you are asked to work on a later phase while an earlier one is not approved, stop and say so.
- **Joint review of Phases 01–03 (Business Owner decision, voice message 2026-12-10, 19:30):** the Business Owner
  does not approve phase by phase. Phase 02 may start or continue, and Phase 03 may start, without separate approval
  of Phase 02. After Phase 03, the Business Owner reviews Business Analysis, Product Design and the Plan together in
  the repo. **Phase 04 (Implementation) does not start until Phases 01, 02 and 03 are all marked Approved** after
  that joint review. Phase 02 and 03 documents use the status "Complete — pending joint review" until then.
- Out of scope for now: governance, hooks, automation of the process itself.

## Working rules for the AI
- Never invent business rules. If something is missing or unclear, add it as an open question
  in `docs/01-business-analysis/clarifications.md` and ask the user. Mark any assumption clearly as `ASSUMPTION`.
- Keep it simple. Prefer the simplest solution that meets the requirements (50 users, 10,000 assets).
- Use stable IDs so everything is traceable:
  - Functional requirements: `REQ-<AREA>-<NN>` (e.g. `REQ-AST-01`)
  - Non-functional requirements: `NFR-<NN>`
  - Business rules: `BR-<NN>`
  - Questions: `Q-<NN>`
  - Decisions: `ADR-<NN>` in `docs/decisions/`
- Every later artifact (screens, tasks, test cases) must reference the requirement IDs it covers.
- Write documents in English, using Markdown. Short sentences, tables where helpful.
- Show the user a summary of what you produced and what needs their review. Do not mark anything Approved yourself.

## Documentation habits
- Record every important decision in `docs/decisions/ADR-NN-title.md` (context, options, decision, reason).
- After each working session, append to `WORKLOG.md`: date, phase, what was done, time spent, problems.
- Commit after each meaningful step with a clear message, e.g. `docs(ba): add clarification questions`.

## Repo layout
```
CLAUDE.md
WORKLOG.md
.claude/skills/<skill-name>/SKILL.md
docs/00-input/          original business input (do not edit)
docs/01-business-analysis/
docs/02-product-design/
docs/03-engineering/
docs/05-testing/
docs/06-release/
docs/decisions/
src/
tests/
```
