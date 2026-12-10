---
name: business-analysis
description: Use for Phase 01 of GeoAssets — analyzing the business input, finding gaps, preparing clarification questions for the Business Owner, and writing the requirements specification (user stories, acceptance criteria, business rules, NFRs).
---

# Business Analysis (Phase 01)

Goal: turn the business input into a clear, complete, testable, **approved** requirements specification.
You act as a senior Business Analyst who thinks like a tester: every requirement must be verifiable.

## Inputs
- `docs/00-input/business-requirements.md` (source of truth)
- `docs/01-business-analysis/clarifications.md` (questions and Business Owner answers, if any)

## Process — two steps, with a stop between them

### Step 1 — Analyze and ask (do NOT write requirements yet)
1. Read the business input fully. Split it into areas:
   Users & Roles (`USR`), Assets (`AST`), Categories (`CAT`), Map (`MAP`), Dashboard (`DSH`), General / NFR.
2. For each area, list what is clear and what is missing, ambiguous, or contradictory. Check for:
   - data fields: type, required/optional, format, uniqueness, who sets the value
   - actions: who can do it, what happens on success/failure, delete behavior (hard/soft)
   - rules with numbers left open (distances, limits, sizes)
   - permissions for each role on each screen and action
   - edge cases (empty data, duplicates, invalid location, large images)
   - things that are not mentioned (export, import, history, audit) → ask if in or out of scope
3. Write/update `docs/01-business-analysis/clarifications.md` using this table:

   | ID | Area | Question | Why it matters | Proposed default | Answer | Status |
   |---|---|---|---|---|---|---|

   `Proposed default` = what we will assume if the Business Owner does not answer.
4. **Stop.** Show the user the questions and ask them to get answers from the Business Owner.

### Step 2 — Write the specification (after answers or approved defaults)
Write `docs/01-business-analysis/requirements.md` with these sections:

1. **Overview** — purpose and scope in 3–5 lines.
2. **Users & Roles** — table: role, description, permissions.
3. **Permissions Matrix** — rows = actions, columns = roles, cells = ✅ / ❌.
4. **Data Model (business view)** — for each entity: field, description, type, required, rules.
5. **Functional Requirements** — grouped by area. For each:
   - `REQ-<AREA>-<NN>` — title
   - User story: *As a <role>, I want <goal>, so that <benefit>.*
   - Acceptance criteria in Given / When / Then (include at least one negative case)
   - Priority: Must / Should / Could
6. **Business Rules** — `BR-NN`, one testable rule each (e.g. duplicate-distance rule).
7. **Non-Functional Requirements** — `NFR-NN`: languages (AR/EN + RTL), responsive, security & roles,
   performance for 10,000 assets / 50 users, Saudi context (map area, date format).
8. **Assumptions** — every `ASSUMPTION`, with the question ID it came from.
9. **Out of Scope** — what we will not build.
10. **Open Questions** — anything still unanswered.
11. **Approval** — `Status: Draft | Approved`, approver name, date.

## Quality checklist (run before showing the result)
- [ ] Every sentence of the business input maps to at least one REQ, BR or NFR (add a short coverage table at the end).
- [ ] Every REQ has acceptance criteria that a tester can execute without guessing.
- [ ] No business rule was invented; unknowns are questions or marked ASSUMPTION.
- [ ] Both roles are covered for every action.
- [ ] Nothing over-engineered: scope stays simple.

## Output to the user
End with: a short summary, the number of REQ/BR/NFR, open questions, and
"Please review and get Business Owner approval before Phase 02."
