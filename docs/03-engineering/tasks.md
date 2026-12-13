# GeoAssets — Tasks (pointer)

| Item | Value |
|---|---|
| Version | 1.1 |
| Date | 2026-12-13 |
| Status | **Replaced by [`plan.md`](plan.md) v2.1** (Batch 4, D-65; Plan A D-66, D-67; review 3 D-70). Tasks are GitHub issues (sub-issues of their Feature) on the [project board](https://github.com/users/qaahmedgomaa/projects/1). |

The task list for Phases 04, 05 and 06 now lives in **[`plan.md`](plan.md)** section 4, together with the estimation
basis, the time per activity, the dependency graph, the computed critical path, the day plan and the scope options for
the Business Owner (plan.md section 7 — options that never change a quality gate). Keeping one list avoids two lists
that disagree.

Earlier versions of this file (v0.1 … v0.6) are in the Git history. Task IDs T-01 … T-32 keep their meaning; changes:

| Task | Change | Source |
|---|---|---|
| T-00 | New: environment setup (SDKs, Oracle access, GitHub labels and Project by hand) | plan.md 2 |
| T-20 | Moved to directly after T-01: map engine check (ArcGIS + OSM without key) + map module foundation | D-61 |
| T-33 | New: location picker split out of T-20 | plan.md 4 |
| T-34 | New: Oracle migration set + CI Oracle job — **after delivery**; until it passes, Oracle is "designed for, not tested" | ADR-11, D-46, D-67, D-70 |
| T-35 … T-43 | New: Phase 05 and Phase 06 tasks (T-32 kept for the reviewer package) | qa-testing, release skills |
| T-30, T-31 | Unchanged: conditional (TQ-13 / TQ-05) | technical-decisions |
| T-29 | F-11 helpers — **Deferred, out of approved scope** (not planned) | D-75 |
| T-20 / T-33 | DR-18 (keyboard location picking) moved to T-33 | review-findings B5 |
