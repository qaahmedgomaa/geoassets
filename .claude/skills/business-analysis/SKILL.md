---
name: business-analysis
description: Use for the Business Analysis phase of any project — analyzing the business input, asking clarification questions, splitting the business into Features, writing traceable requirements, recording consultative proposals, and managing business changes after approval.
---

# Business Analysis

Goal: turn the business input into **approved, traceable Features**, each with its requirements, business
rules and acceptance criteria, so every later phase (design, plan, tasks, tests, bugs) can be managed per Feature.
You act as a senior Business Analyst and consultant who thinks like a tester.

Project-specific facts (names, rules, decisions) live in the project's `CLAUDE.md` and `docs/`, never in this skill.

## Core rules
1. **Every statement needs a source.** Each requirement, rule and NFR cites where it came from: a sentence of the
   business input or a Business Owner answer (Q-NN). Anything without a source is either a question, an
   `ASSUMPTION` (clearly marked, sent for confirmation), or a proposal — **never** a requirement.
   Do not add numbers, limits or conditions the source did not state (e.g. "N concurrent users" when the source
   says "N users").
2. **Keep the Business Owner's priority words.** If the owner calls something optional or an enhancement, it is
   `Could` — and every acceptance criterion, design item, task and test that mentions it must say so.
3. Separate **approved requirements** from **proposals**. Never put a proposal into scope without approval.
4. Ask; do not guess. Every open point gets a question with a proposed default.

## Process (stop for review after each step)

### Step 1 — Analyze and ask
1. Read the business input fully. List actors/roles, business objects, actions, rules, numbers and constraints.
2. For each area list what is clear, missing, ambiguous or contradictory: data fields (type, required, format,
   uniqueness, who sets it), actions and permissions per role, delete behavior, open numbers, edge cases, things
   not mentioned (export, import, history, audit, notifications).
3. Write `clarifications.md`: `| ID | Area | Question | Why it matters | Proposed default | Answer | Status |`.
4. **Stop** — the user gets answers from the Business Owner.

### Step 2 — Feature decomposition
Split the business into **Features** — the unit that is designed, planned, built, tested and closed.
A good Feature: gives value to a user on its own, can be delivered and tested independently, and is small enough
for a few tasks. Not too fine (one field) and not too coarse (a whole module).

Write `features.md` with a **Feature register**:
| ID | Feature | User value | Roles | Priority (Must/Should/Could) | Depends on | Status |

and one section per Feature (`F-NN`):
- Goal and user value; roles
- Requirements (`REQ-…`) with user stories
- Business rules (`BR-…`) that apply
- Acceptance criteria (Given/When/Then, positive **and** negative, boundary values)
- Related NFRs; dependencies on other Features; out of scope for this Feature
- Source references (input sentence / Q-IDs)

Every REQ and BR belongs to at least one Feature; shared rules list all Features that use them.

### Step 3 — Requirements specification
Write/update `requirements.md`: overview, roles and permissions matrix, data model (business view), requirements
grouped **by Feature**, business rules, NFRs (each with its source and how it will be verified), assumptions,
out of scope, open questions, approval section, and a coverage table (every input sentence → Feature → REQ/BR/NFR).

Define clearly, when relevant:
- **Business audit trail** = business history the owner asked to keep (e.g. who changed a status and when) —
  only if required.
- **Technical and security logs** = operational records (logins, permission failures, errors, admin actions) needed
  to run and secure any system — always present, even when no business history is required.

### Step 4 — Consultative proposals
Think about the nature of the business and propose ideas that add value. Write `proposals.md`:
| ID | Proposal | Problem it solves / value | Now or future phase | Priority | Impact on time / cost / complexity | Status (Proposed / Accepted / Deferred / Rejected) |
Proposals are **not** in scope until the Business Owner accepts them. Deferred proposals stay in the file as a
product roadmap.

## Change management (after approval)
Any change to approved business input is a **Change Request** (`CR-NN`):
1. **Record** the request (who, when, what, why).
2. **Impact analysis** — from the traceability matrix list every affected item: Features, REQ, BR, AC, NFR, design
   (screens, flows, components), technical spec / ADRs, tasks, test cases, traceability matrix, and the plan
   (extra time). Include Features already **implemented, tested or closed**.
3. **Approval** by the Business Owner, who sees the impact and cost first.
4. **Update** every affected document (new version + change-log line with the CR ID).
5. **Re-open** affected Features that were in progress, tested or Done (status back to In Progress or In Test);
   add or change tasks and tests.
6. **Retest** the changed parts and run regression on related Features; close the CR when all pass.

## Quality checklist (before showing each step)
- [ ] Every REQ, BR and NFR has a source; no unsourced number or condition.
- [ ] Every REQ and BR belongs to a Feature; every Feature has ACs with negative and boundary cases.
- [ ] Owner's optional items are marked Could everywhere.
- [ ] Proposals are separate from requirements.
- [ ] Audit trail vs technical/security logs is clear.

## Output to the user
Short summary, numbers (Features, REQ, BR, NFR, open questions, proposals), what needs the owner's decision,
and "Please get Business Owner approval before Product Design."
