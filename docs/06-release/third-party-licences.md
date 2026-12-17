# Third-party components and licences (shipped in the reviewer package)

Read from the installed package metadata on 2026-12-17 (`package.json` `license`; NuGet `.nuspec` `<license>`).
Direct dependencies only; their own dependencies are under the licences their maintainers publish. Test-only and
build-only tools (xUnit, Vitest, Playwright, ESLint, TypeScript, Vite) are not shipped.

| Component | Version | Licence | Used for |
|---|---|---|---|
| .NET runtime and ASP.NET Core (self-contained in the package) | 10 | MIT | Server runtime |
| Microsoft.EntityFrameworkCore.Sqlite | 10.0.16 | MIT | Database access (SQLite) |
| Microsoft.Extensions.Identity.Core | 10.0.16 | MIT | Password hashing (PBKDF2) |
| NetTopologySuite | 2.6.0 | BSD-3-Clause | Saudi Arabia boundary check |
| NetTopologySuite.IO.GeoJSON | 4.0.0 | BSD-3-Clause | Boundary file reading |
| Serilog.AspNetCore | 10.0.0 | Apache-2.0 | Logging |
| Serilog.Sinks.File | 8.0.0 | Apache-2.0 | Log files |
| SkiaSharp | 4.159.0 | MIT | Image re-encoding and thumbnails |
| @arcgis/core (ArcGIS Maps SDK for JavaScript) | 5.2.13 | **Esri Master License Agreement** — "You may redistribute and use this code without modification, provided you adhere to the terms of the MLA and include this copyright notice" (package `LICENSE.md`; COPYRIGHT Esri) | Map |
| react, react-dom | 19.3.1 | MIT | User interface |
| react-router | 7.18.7 | MIT | Pages |
| i18next / react-i18next | 27.2.12 / 18.0.3 | MIT | Arabic / English texts |
| @fontsource/noto-sans, @fontsource/noto-sans-arabic | 5.3.1 | OFL-1.1 | Fonts |

## Data and services

| Item | Terms | In the app |
|---|---|---|
| Map tiles `tile.openstreetmap.org` | OpenStreetMap data, attribution "© OpenStreetMap contributors"; tile usage policy, "best-effort: there is no SLA or guarantee" (https://operations.osmfoundation.org/policies/tiles/, checked 2026-12-17) | Attribution shown on the map ("Powered by Esri" for the SDK and the OSM attribution); no bulk or offline download |
| ArcGIS basemaps / API key | Not used in the package — **no API key is shipped** (D-61, TC-82) | An organization basemap only by configuration (ADR-02) |
