# ADR-03 — Saudi Arabia boundary check

| Item | Value |
|---|---|
| Status | **Proposed** (Phase 03 Step 1, for review) |
| Date | 2026-12-10 |
| Serves | BR-16, REQ-MAP-01 AC4, MSG-06; DR-13 (E-01) |
| Related | ADR-01, ADR-02, TQ-02 |

## Context
- BR-16: an asset location must be inside the borders of Saudi Arabia.
- DR-13 (test T13): the prototype used a rectangle, so a point in Amman, Jordan (31.9, 35.9) was accepted.
  Phase 03 must use the **real boundary**, check it **on the server**, and record the data source and licence.
- Assets are on land and along the coast (e.g. corniche street lights, palm trees), so a very coarse polygon could
  wrongly refuse valid coastal points.

## Options — boundary data

| Criterion | A. geoBoundaries gbOpen SAU ADM0 | B. Natural Earth Admin-0 (1:10m) | C. GADM | D. Rectangle (prototype) |
|---|---|---|---|---|
| Accuracy | Detailed (derived from OpenStreetMap); simplified version also published | Coarse (generalized; errors near coasts/borders) | Detailed | Wrong (accepts Jordan, Iraq, Gulf states) |
| Licence | **ODbL 1.0**, source "OpenStreetMap, Wambacher" (checked 2026-12-10 via geoboundaries.org API) — free; attribution required | Public domain | Free for non-commercial use only; commercial use needs permission | — |
| Effort | One GeoJSON file in the repo + point-in-polygon check | Same | Same | None |
| Risk | Low; attribution must be shown | Coastal / border false refusals | Licence not acceptable for an organization | Fails BR-16 |

## Options — where and how to check

| Criterion | A. Server, Shapely `contains` on a prepared polygon loaded once at start | B. Database spatial extension (SpatiaLite / PostGIS) | C. Front end only |
|---|---|---|---|
| Correctness | Authoritative (server) | Authoritative | Can be bypassed (fails DR-17 / NFR-07) |
| Simplicity | One library call, in memory, < 1 ms per check | Extra extension and setup | Simple but insufficient |
| Licence | Shapely BSD-3-Clause | Free, but setup cost | — |

## Decision
- **Data:** geoBoundaries gbOpen **SAU ADM0** GeoJSON (full-detail file), stored in the repo under
  `src/.../data/` with a `README` that states source, version date and licence (ODbL 1.0, © OpenStreetMap
  contributors). The attribution is also shown on the app's "About / data sources" text.
- **Check:** on the **server**, with Shapely: the polygon is loaded and "prepared" once at start-up; every create or
  edit request with a location runs `covers(point)` (a point exactly on the line counts as inside). Fails → `MSG-06`,
  HTTP 400, nothing saved. The front end runs the same rule on the same file only to give earlier feedback.
- **Verification test points** (automated tests, ADR-08): Riyadh, Jeddah corniche, Dammam, Abha, Tabuk, a point on
  Farasan Islands → accepted; Amman (Jordan), Kuwait City, Manama (Bahrain), Doha (Qatar), Sanaa (Yemen),
  the Red Sea mid-channel → refused.

## Reasons
- Correct border (fixes DR-13), free licence that allows use by the organization, and the simplest authoritative
  check (no spatial database needed for 10,000 assets).

## Consequences
- ODbL attribution must be kept with the file and shown in the app.
- Points very close to the coastline or border depend on the polygon detail. If the boundary excludes territorial
  waters, assets on piers or offshore structures would be refused (TQ-02).
- Updating the boundary later = replacing one file (new data version noted in its README).
