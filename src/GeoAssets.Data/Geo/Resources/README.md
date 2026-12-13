# Saudi Arabia boundary — data source (ADR-03, BR-16)

| Item | Value |
|---|---|
| File | `sau-adm0.geojson` (embedded in `GeoAssets.Data`, read once at start by `NtsBoundary`) |
| Dataset | geoBoundaries **gbOpen**, Saudi Arabia, **ADM0** (`SAU-ADM0-44563762`), one MultiPolygon (62 parts incl. islands) |
| Source | OpenStreetMap, Wambacher (geoBoundaries metadata field `boundarySource`) |
| Year represented | 2017 · source data updated 2023-01-19 · geoBoundaries build 2026-11-06 |
| Licence | **Open Data Commons Open Database License (ODbL) 1.0** — attribution: "© OpenStreetMap contributors, geoBoundaries" |
| Downloaded | 2026-12-13 from the geoBoundaries API `https://www.geoboundaries.org/api/current/gbOpen/SAU/ADM0/` (`gjDownloadURL`) |
| SHA-256 | `ffb1fd510dde8866edfe0a15540c5a07be4acceda9171a792de4a86a605a3703` |

The attribution is also shown in the app's "About / data sources" text (ADR-03). Updating the boundary = replacing
this file, updating this table and re-running TC-05 / TC-06.
