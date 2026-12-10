# ADR-03 — Saudi Arabia boundary check

| Item | Value |
|---|---|
| Status | **Accepted (pending joint Business Owner review)** |
| Date | 2026-12-10 (revision 2) |
| Serves | BR-16, REQ-MAP-01 AC4, MSG-06; DR-13 (E-01); NFR-07 |
| Related | ADR-01, ADR-02, ADR-08, TQ-02 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | geoBoundaries SAU ADM0, checked on the server with Shapely (Python); front end repeated the check for early feedback. |
| 2 | 2026-12-10 | Node.js stack (ADR-01 rev 2): point-in-polygon with Turf. **Review note (a):** the boundary is checked on the **server only**; the front end does **not** load the polygon or repeat the check — it shows `MSG-06` returned by the API. |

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

| Criterion | **A. Server only, Turf `booleanPointInPolygon` on the polygon loaded once at start** | B. Database spatial extension (SpatiaLite / PostGIS) | C. Server + same check repeated in the front end | D. Front end only |
|---|---|---|---|---|
| Correctness | Authoritative (server) | Authoritative | Authoritative, but two implementations that can disagree | Can be bypassed (fails DR-17 / NFR-07) |
| Simplicity | One library call, in memory; bounding-box pre-check makes most calls trivial | Extra extension and setup | Polygon (several hundred KB) must be sent to every browser | Simple but insufficient |
| Licence | `@turf/boolean-point-in-polygon` MIT | Free, but setup cost | MIT | — |
| User experience | Message appears after "Save" (one request) | Same | Message a little earlier | — |

## Decision
- **Data:** geoBoundaries gbOpen **SAU ADM0** GeoJSON (full-detail file), stored in the repo under the server's
  `data/` folder with a `README` that states source, version date and licence (ODbL 1.0, © OpenStreetMap contributors).
  The attribution is also shown in the app's "About / data sources" text.
- **Check — server only:** the polygon is loaded once at start-up (with its bounding box). Every create or edit request
  that carries a location runs `booleanPointInPolygon(point, polygon)` from `@turf/boolean-point-in-polygon`
  (boundary points count as inside: `ignoreBoundary: false`). Fails → HTTP 400 with `MSG-06`, nothing saved.
- **Front end:** does **not** load the polygon and does **not** check the boundary. On HTTP 400 with `MSG-06` it shows
  the message (AR/EN) next to the location picker and keeps all form data, so the Admin can move the marker and save again.
- **Verification test points** (unit tests, ADR-08): Riyadh, Jeddah corniche, Dammam, Abha, Tabuk, a point on the
  Farasan Islands → accepted; Amman (Jordan), Kuwait City, Manama (Bahrain), Doha (Qatar), Sanaa (Yemen), the Red Sea
  mid-channel → refused. An API test sends the Amman point directly to the API (DR-13 regression).

## Reasons
- Correct border (fixes DR-13), free licence that allows use by the organization, and one authoritative check
  (no spatial database, no second implementation to keep in step).

## Consequences
- ODbL attribution must be kept with the file and shown in the app.
- The Admin sees `MSG-06` only after pressing Save; acceptable, because a location outside Saudi Arabia is rare
  and the form keeps its data.
- Points very close to the coastline or border depend on the polygon detail. If the boundary excludes territorial
  waters, assets on piers or offshore structures would be refused (TQ-02).
- Updating the boundary later = replacing one file (new data version noted in its README).

## Libraries (this ADR) and licences
| Library / data | Use | Licence |
|---|---|---|
| @turf/boolean-point-in-polygon | Point-in-polygon check (server) | MIT |
| geoBoundaries gbOpen SAU ADM0 | Boundary polygon | ODbL 1.0 (© OpenStreetMap contributors) |
