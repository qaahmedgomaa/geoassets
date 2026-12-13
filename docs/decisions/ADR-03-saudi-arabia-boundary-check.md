# ADR-03 — Saudi Arabia boundary check

| Item | Value |
|---|---|
| Status | **Accepted — approved in the joint approval, 2026-12-13 (D-80)** |
| Date | 2026-12-13 (revision 4 — provider-independent by design; tested on SQLite; Oracle only in T-34; Oracle spatial re-checked) |
| Serves | BR-16, REQ-MAP-01 AC4, MSG-06; DR-13 (E-01); NFR-07 |
| Related | ADR-01, ADR-02, ADR-08, TQ-02 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | geoBoundaries SAU ADM0, checked on the server with Shapely (Python); front end repeated the check. |
| 2 | 2026-12-10 | Node.js stack: Turf point-in-polygon. **Review note (a):** boundary checked on the **server only**; the front end shows `MSG-06` from the API. |
| 3 | 2026-12-10 | ASP.NET Core stack (ADR-01 rev 3): **NetTopologySuite** (BSD-3-Clause) with a prepared geometry. Data, rule, server-only check and test points unchanged. |
| 4 | 2026-12-13 | Batch 3 (ADR-11): the check stays **in memory in the service layer**, behind a small `IBoundary` port, so it gives the same result whatever database is used (SQLite dev/demo, Oracle production). Option B updated: Oracle's EF Core spatial package is now a **production release** (10.23.26200, April 2026 — checked 2026-12-13, [NuGet](https://www.nuget.org/packages/Oracle.EntityFrameworkCore.NetTopologySuite)), so a database check is possible on Oracle, but not on SQLite without SpatiaLite and not needed for one fixed polygon. Decision unchanged. |

## Context
- BR-16: an asset location must be inside the borders of Saudi Arabia.
- DR-13 (test T13): the prototype used a rectangle, so a point in Amman, Jordan (31.9, 35.9) was accepted.
  Phase 03 must use the **real boundary**, check it **on the server**, and record the data source and licence.
- Assets are on land and along the coast (corniche street lights, palm trees), so a coarse polygon could wrongly
  refuse valid coastal points.

## Options — boundary data (unchanged since rev 1)

| Criterion | **A. geoBoundaries gbOpen SAU ADM0** | B. Natural Earth Admin-0 (1:10m) | C. GADM | D. Rectangle (prototype) |
|---|---|---|---|---|
| Accuracy | Detailed (derived from OpenStreetMap) | Coarse near coasts / borders | Detailed | Wrong (accepts Jordan, Iraq, Gulf states) |
| Licence | **ODbL 1.0** ("OpenStreetMap, Wambacher", checked 2026-12-10) — free; attribution required | Public domain | Non-commercial only | — |
| Risk | Low; attribution must be shown | Coastal / border false refusals | Licence not acceptable | Fails BR-16 |

## Options — where and how to check (.NET)

| Criterion | **A. Server only, NetTopologySuite `PreparedGeometry.Covers` on the polygon loaded once at start** | B. Database spatial type (SpatiaLite now, Oracle Spatial later) | C. Own ray-casting code | D. Front end only |
|---|---|---|---|---|
| Correctness | Authoritative; robust geometry algorithms; boundary points count as inside (`Covers`) | Authoritative | Authoritative, but own code for holes, multi-polygons (islands) and edge cases | Can be bypassed (fails DR-17 / NFR-07) |
| Alignment | NTS is the standard .NET geometry library (also used by EF Core spatial providers) | Oracle spatial (`SDO_RELATE`) is production-ready since April 2026 (rev 4), but SQLite would need SpatiaLite, and results would depend on the database | — | — |
| Simplicity | Two NuGet packages, in memory, ~1 ms per check with a prepared geometry | Extension install, provider-specific | More code and tests | — |
| Licence | NetTopologySuite **BSD-3-Clause**; NetTopologySuite.IO.GeoJSON BSD-3-Clause | Free, setup cost | — | — |

## Decision
- **Data:** geoBoundaries gbOpen **SAU ADM0** GeoJSON (full-detail file) stored at `src/GeoAssets.Api/Resources/sau-adm0.geojson`
  with a `README.md` (source, version date, licence ODbL 1.0, © OpenStreetMap contributors). The attribution is also
  shown in the app's "About / data sources" text.
- **Check — server only:** `BoundaryService` (singleton) reads the file once at start with
  `NetTopologySuite.IO.GeoJSON`, builds a **prepared geometry** (`PreparedGeometryFactory.Prepare`) and keeps its
  envelope. Every create or edit request with a location runs `prepared.Covers(point)` (point = longitude, latitude;
  points on the boundary line count as inside). Outside → HTTP 400 with `MSG-06`, nothing saved. Start-up fails if the
  file is missing or invalid.
- **Front end:** does **not** load the polygon or check the boundary. It shows `MSG-06` from the API next to the
  location picker and keeps all form data.
- **Verification test points** (unit tests, ADR-08): Riyadh, Jeddah corniche, Dammam, Abha, Tabuk, Farasan Islands →
  accepted; Amman, Kuwait City, Manama, Doha, Sanaa, Red Sea mid-channel → refused. An API test sends the Amman point
  directly to the API (DR-13 regression).

## Reasons
- Correct border (fixes DR-13), free licences, one authoritative check, no spatial database, standard .NET library.

## Consequences
- ODbL attribution kept with the file and shown in the app.
- The Admin sees `MSG-06` after Save; the form keeps its data.
- Points very close to the coast or border depend on the polygon detail (TQ-02).
- GeoJSON axis order is longitude, latitude; a unit test with Riyadh and Amman guards against swapping them.
- Updating the boundary later = replacing one file.

## Implementation notes (T-13, 2026-12-13) — decision unchanged
- File downloaded 2026-12-13 from the geoBoundaries API (`SAU-ADM0-44563762`, ODbL 1.0, source "OpenStreetMap,
  Wambacher", build 2026-11-06); source, licence and SHA-256 in `src/GeoAssets.Data/Geo/Resources/README.md`.
- Location in code follows technical-spec 1.6 (layered, ADR-11): `IBoundary` in Application, `NtsBoundary` + the file
  (embedded resource) in `GeoAssets.Data/Geo/` — not `GeoAssets.Api/Resources/` as written above. Same behaviour:
  loaded once at start, prepared geometry, `Covers`, start-up fails when the file is missing or invalid.
- **Coastline detail (R-04, TQ-02):** the polygon follows the land coastline (no territorial sea). At Jeddah,
  latitude 21.581, the coast is at longitude 39.10872; a point 70 m into the sea is refused, a point on the corniche
  road (≈ 130 m inland) is accepted. Piers, marinas or reclaimed land newer than the source data may be refused.
  TQ-02 is still open with its proposed default (official boundary, no tolerance).
- Packages verified on NuGet 2026-12-13: NetTopologySuite 2.6.0 (BSD-3-Clause), NetTopologySuite.IO.GeoJSON 4.0.0
  (BSD-3-Clause; it depends on Newtonsoft.Json, MIT).

## Libraries (this ADR) and licences
| Library / data | Use | Licence |
|---|---|---|
| NetTopologySuite | Geometry, prepared point-in-polygon (`Covers`) | BSD-3-Clause |
| NetTopologySuite.IO.GeoJSON | Read the GeoJSON polygon | BSD-3-Clause |
| geoBoundaries gbOpen SAU ADM0 | Boundary polygon | ODbL 1.0 (© OpenStreetMap contributors) |
