---
name: implementation
description: Use in the Implementation phase of any project to build one planned task at a time with tests first, following the approved specification, architecture and design system, and keeping the tracker and documents up to date.
---

# Implementation

Goal: working, tested code that matches the approved requirements, design and technical specification — built one
task at a time, with nothing invented along the way.

## Before starting
Phases Business Analysis, Product Design and Engineering Planning are **approved**; the task is **Ready** and its
dependencies are Done. Otherwise stop and say so.

## Loop for each task
1. Read the task, its Feature (REQ/BR/AC), the screen spec and design-system components, and the related part of the
   technical spec and ADRs.
2. Set the task **In Progress** in the tracker.
3. **Tests first**: write the planned test cases for this task (unit / API / UI) and see them fail.
4. Implement the smallest code that makes them pass, following the architecture pattern (business rules only in
   the service/domain layer; data access only through the data layer; UI only from design-system components).
5. Run the full automated suite locally; fix until green.
6. **Self-review checklist**: requirements and ACs met; no rule duplicated in UI only; inputs validated on the
   server; no secrets in code; errors handled; texts in all languages; accessibility basics; no dead code; names
   clear.
7. Commit with the task reference (`feat(F-NN): T-NN … Refs #N`); push; CI must be green.
8. Ask the user to review; after approval set the task **Done** with actual hours; update affected docs.

## Stop and ask (never decide alone)
- A needed UI component or screen change not in the design system → design change (DC).
- A business rule is unclear or seems wrong → question / change request.
- A technical decision not covered by an ADR, a new library (check its licence), or a deviation from the spec.
- The task will take more than 1.5× its estimate → report for re-planning.

## Never
Mark a Feature Done (that needs QA evidence), skip tests to save time, or change approved documents without the
change process.
