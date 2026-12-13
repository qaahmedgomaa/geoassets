# ADR-04 — Nearby-asset check (≤ 10 m)

| Item | Value |
|---|---|
| Status | **Accepted — approved in the joint approval, 2026-12-13 (D-80)** |
| Date | 2026-12-13 (revision 4 — repository interface; tested on SQLite; Oracle only in T-34) |
| Serves | REQ-MAP-06, REQ-AST-01, REQ-AST-05; BR-07, BR-08, BR-09, BR-21, BR-04; DLG-01, MSG-09 |
| Related | ADR-01 |

## Context
Rules (approved, unchanged):
- Nearby = distance **≤ 10 m** (BR-07), **same category** only (BR-08), **active** assets only, and the **asset being
  edited is excluded** (BR-21, BR-04).
- Runs on **add**, and on **edit only when location or category changed** (BR-21).
- It is a **warning**, not a block: the Admin can "Save anyway" (BR-09, DLG-01).
- 10,000 assets; the check must be fast and must not be skippable by calling the API directly.

## Options

| Criterion | A. Server: bounding-box query on indexed lat/lng + exact haversine in C# (service layer) | B. Spatial database (SpatiaLite / PostGIS `ST_DWithin`) | C. Front end only (all assets in the browser) |
|---|---|---|---|
| Correctness | Exact (haversine, metres); authoritative | Exact; authoritative | Not authoritative; API calls bypass it |
| Performance (10,000 assets) | Index range scan returns a handful of rows; < 5 ms | Fast | Must download all assets |
| Simplicity | Plain SQL + one function | Extra extension, setup, platform-specific | Simple |
| Licence / cost | Free | Free, more setup | Free |
| Risk | Low | Medium (install on Windows / CI) | High (rule bypass) |

## Decision
**Option A — computed on the server (`NearbyService` in the ASP.NET Core service layer) inside the create/edit request.** No library is needed: the haversine function is a few lines of our own code, covered by unit tests.

1. If the request is an edit and neither location nor category changed → no check (BR-21).
2. Query active assets of the same category with latitude within ±0.0001° (≈ 11 m) and longitude within
   ±0.0001° / cos(latitude), excluding the asset's own ID — uses a composite index on (category, latitude, longitude)
   restricted to active assets.
3. For each candidate, compute the exact haversine distance (Earth radius 6,371,000 m); keep distance ≤ 10.0 m.
4. If any remain and the request does **not** carry `confirmNearby: true` → respond **HTTP 409** with
   `MSG-09` and the list (asset number, name, distance rounded to 0.1 m). Nothing is saved.
5. The front end shows DLG-01. "Save anyway" re-sends the same request with `confirmNearby: true` → saved.
   "Cancel" keeps the form data.

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | First version (Python). |
| 2 | 2026-12-10 | Same rule and algorithm; implemented in Node.js (ADR-01 rev 2). Query written with Knex (portable SQL). The front end only shows DLG-01 from the API response; it does not compute distances. |
| 3 | 2026-12-10 | Same rule and algorithm in C# (ADR-01 rev 3): the bounding-box query is an EF Core LINQ query (translated to portable SQL on SQLite and Oracle); haversine is a small static method. Request field name aligned with the API spec (`confirmNearby`). |
| 4 | 2026-12-13 | Batch 3 (ADR-01 rev 4, ADR-11): the bounding-box query is `IAssetRepository.FindNearbyCandidatesAsync(categoryId, box, excludeId)`; the 10 m decision stays in `NearbyService` and is unit-tested with a mocked repository; the query is tested on **SQLite and Oracle**. Option B re-checked: Oracle's EF Core NTS package (production since April 2026) translates `IsWithinDistance` to `SDO_WITHIN_DISTANCE` (checked 2026-12-13, [Oracle docs](https://docs.oracle.com/en/database/oracle/oracle-database/26/odpnt/SpatialDataandNetTopologySuite.html)) — kept as the **revisit trigger** for large volumes (ADR-11), not needed for 10,000 assets. Decision unchanged. |

## Reasons
- Exact, fast and authoritative with the simplest technology (no spatial extension).
- The 409 + confirm pattern keeps the rule on the server while still allowing "Save anyway" (BR-09).

## Consequences
- Boundary values are tested exactly: 9.9 m and 10.0 m → warning; 10.1 m → no warning; other category → no
  warning; archived → no warning; edited asset itself → no warning; edit of name/status only → no check.
- Two Admins saving the same place at the same second can both succeed without a warning. This is acceptable because
  the rule is a warning, not a uniqueness constraint (BR-09).
