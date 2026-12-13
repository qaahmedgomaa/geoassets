---
name: qa-testing
description: Use for test strategy, test design and the Testing & Quality Assurance phase of any project — test cases from acceptance criteria, execution with evidence, bug reporting and retest, regression, visual checks with human review, quality gates, and Feature and system acceptance.
---

# Testing & Quality Assurance

Goal: evidence that every Feature meets its requirements, rules and acceptance criteria, and that the system is
ready to release. "No critical bugs" alone never means "complete".

## Test design
- From each acceptance criterion derive cases: positive, negative, **boundary pairs** (limit and limit+1),
  edge cases from the design edge-case matrix, permissions per role, security negatives (injection, XSS, access
  without login, wrong role), and non-functional checks where stated.
- Test case fields: ID, Feature, REQ/BR/AC, type (unit/API/E2E/manual), preconditions, data, steps, expected result,
  automation status.
- Choose the lowest level that proves the rule (unit → API → E2E → manual).

## Execution and evidence
- Execute per Feature; record results in `docs/05-testing/results/` (or the tracker): TC, build/commit, environment,
  date, result, evidence (CI run link, screenshot, response), tester.
- Visual checks: automated visual regression against approved baselines catches unintended changes in layout,
  spacing, colors and missing elements; a **human** reviews every difference and also checks what tools cannot judge:
  overall look and balance, readability, meaning of texts, real data, RTL feel, focus and motion behavior.
- Exploratory testing session per Feature (time-boxed, notes kept).
- **Result values:** Passed · Failed · Blocked · **Not run**. A test that was not executed — for any reason,
  including a scope or time cut — is **Not run**, never Passed. A cut may only **move** a test (e.g. automated →
  manual) or mark it Not run with the owner's agreement; it never changes the gate.

## Bugs
Report with the bug template: title, Feature, Task, TC, REQ/BR, environment, preconditions, steps, expected,
actual, evidence, severity (Critical / High / Medium / Low), priority. Lifecycle: New → Confirmed → In Progress →
Fixed → Retest → Closed / Reopened. Every fixed bug gets a regression test at the lowest useful level.
A fix references the bug with `Refs #N` — **never a closing keyword**; merging the fix sets the bug to Fixed →
Retest, not Closed. Only the tester closes it, after the retest passes with evidence.

## Regression
On every change: full automated suite in CI. Before closing a Feature: its tests + tests of related Features.
Before release: full automated suite + all manual checklists on the release build.

## Quality gates
| Gate | Pass when |
|---|---|
| Each phase document | Checklist of its skill passed, owner approval recorded |
| Task | Task definition of done (project-tracking) |
| Feature | Feature definition of done: all **mandatory** TCs **Passed** with evidence (none Not run, Failed or Blocked), ACs verified, every Must requirement met, no open Critical/High bug |
| System acceptance | All Must Features Done; all NFR checks executed under documented conditions; no open Critical/High; Medium/Low only with owner agreement; known issues listed |
| Release | Release skill checklist passed |

Gates are never relaxed to meet a time box. Claims of support (a browser, a database, a device) are made only for
what was actually tested; anything else is stated as "designed for, not tested".
