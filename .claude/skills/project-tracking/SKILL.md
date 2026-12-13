---
name: project-tracking
description: Use in every phase of any project to manage the lifecycle of Features, Tasks, Bugs and Change Requests — linking, statuses, definitions of done, reopening, progress against plan, and history of decisions and approvals. Default implementation uses GitHub Issues and GitHub Projects.
---

# Project Tracking & Feature Lifecycle

Goal: at any time anyone can see the status of every Feature, its tasks, tests and bugs, what is blocked and why,
and actual progress against the plan. The tracker is **used**, not only documented.

## Work items and links
| Item | What it is | Links (required) |
|---|---|---|
| **Feature** (`F-NN`) | Unit of value from Business Analysis | REQ/BR/AC, screens/flows, test cases (checklist) |
| **Task** (`T-NN`) | ≤ 2 h of work | Parent Feature (sub-issue); dependencies ("blocked by") |
| **Bug** (`BUG-NN`) | Defect found by a test or a user | Feature, Task (if known), Test case, REQ/BR, severity |
| **Change Request** (`CR-NN`) | Change to approved scope | Affected Features, tasks, tests (impact analysis) |
| **Design change** (`DC-NN`) | Change to approved design | Feature, screen/component |

## Default implementation (GitHub)
- Issue forms (templates) for Feature, Task, Bug, Change Request; labels for `type:*`, `severity:*`, `priority:*`.
- Tasks are **sub-issues** of their Feature (GitHub shows completion). Dependencies: GitHub "blocked by"
  relationship, or "Blocked by #N" in the body plus the Blocked status.
- One **GitHub Project** (board + table) with fields: Status, Type, Feature, Priority, Severity, Estimate (h),
  Actual (h), Planned day.
- Commits and pull requests reference the issue with **`Refs #N`**. **Never use closing keywords** (`Closes`,
  `Fixes`, `Resolves`) for **bugs** or **Features**: a merge must not close them. A bug fix sets the bug to
  **Fixed → Retest**; the tester closes it only after the retest passes with evidence. A task may be closed by its
  reviewed pull request (`Closes #N`) only when its definition of done is met.
- The Bug form has an optional **"Screenshots / evidence"** field (drag screenshots or a short video; for API bugs
  paste the request and response). A bug filed from the command line gets the same: screenshots committed to the
  project's per-bug evidence folder and embedded in the body with a repository permalink so they render (qa-testing,
  "Bug evidence"). **Retest comments** include evidence (screenshot or test output) whenever it exists.

## Statuses
- **Feature:** Backlog → Ready (requirements + design + plan approved) → In Progress → In Test → Done (accepted);
  `Blocked` at any time; `Reopened` → back to In Progress / In Test.
- **Task:** Todo → In Progress → In Review → Done; `Blocked`.
- **Bug:** New → Confirmed → In Progress → Fixed → Retest → Closed / Reopened.
- **CR:** Proposed → Impact analysed → Approved / Rejected → Implemented → Verified.

## Definitions of done
**Task done:** code and tests written (tests first), all automated tests pass in CI, code reviewed by the user,
design-system rules followed, affected docs updated, actual time recorded.

**Feature done:** all its tasks done; **all** its test cases executed and passed with recorded evidence; all its
acceptance criteria verified; no open Critical/High bug (Medium/Low only with written owner agreement);
visual check against the approved design; regression of related Features passed; Business Owner acceptance.

**Release done:** see the release skill.

## Rules
- All tasks done but a test fails → the Feature stays **In Test**; open a linked Bug; fix; retest; then Done.
- Bug in a **Done** Feature → reopen the Feature, link the Bug, fix, add a regression test, retest the Feature and
  related Features, close again. History stays in the issue timeline.
- Business change → Change Request with impact analysis (see business-analysis skill); affected Done Features
  are reopened.
- Nothing is closed without evidence (test results, CI link, screenshots). Evidence that exists is always attached
  to the bug and to its retest comment — never only described.
- A test that was not run is **Not run**, never Passed; a Feature with a mandatory test Not run or Failed, or a
  Must requirement not met, is **not Done** — whatever the time pressure.

## Progress against plan
- The approved plan is the **target**. Record **actual time from the first minute** of the phase (start and end
  per task); update status and actuals when a task changes state; daily line in `WORKLOG.md`.
- Planned vs actual per day and per Feature (Project table / insights chart), compared at every checkpoint.
- Re-plan triggers: a milestone is late by more than 20 % or the critical path slips → apply the scope options
  approved in the plan, or ask the owner.
- **Never lower quality or record an unverified result to meet the time.** A late plan is reported, not hidden.

## Measuring the effect of the method
Record, in the tracker fields and the work log, so the method's effect on quality, time and cost is visible:

| Measure | Where | When |
|---|---|---|
| Estimate vs actual per task (minutes) | Task fields Estimate / Actual; work log | When the task is Done |
| Defects found per phase (and which gate found them) | Bug field "Found in phase"; work log | When the bug is Confirmed |
| Cost: AI usage per session (e.g. % of the plan's usage limit, read from the provider's usage page) | Work log; task field when one task fills a session | End of each session |

No extra documents are created for this; the tracker and the work log are enough.

## History
Git history for documents and code; ADRs for technical decisions; `decisions-log.md` for business/design decisions
and **approvals** (who, when, what, link); issue timelines for tasks, bugs and CRs.
