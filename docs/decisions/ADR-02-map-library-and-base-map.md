# ADR-02 — Map library and base map service

| Item | Value |
|---|---|
| Status | **Accepted (pending joint Business Owner review)** — **superseded by the user's decision of 2026-12-13 (decisions-log D-46): ArcGIS Maps SDK for JavaScript with a free developer account for dev/demo, production licence = question for the BO, Leaflet as fallback behind the map module; TQ-08 answered (D-44). Revision 4 follows in the next batch.** |
| Date | 2026-12-10 (revision 3 — settings names for the ASP.NET Core back end; decision unchanged) |
| Serves | REQ-MAP-01 … REQ-MAP-06, REQ-AST-04; NFR-04, NFR-05, NFR-06, NFR-10; Q-11; DQ-04; DR-18 (E-03); E-05 |
| Related | ADR-01 (stack), ADR-03 (boundary), ADR-05 (CSP), TQ-04, TQ-08 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 1 | 2026-12-10 | Leaflet + markercluster, OSM tiles with configurable URL. |
| 2 | 2026-12-10 | New input: the organization uses **Esri / ArcGIS**. Compared the **ArcGIS Maps SDK for JavaScript** with **Leaflet (+ esri-leaflet for Esri basemaps, or OSM tiles)**. Added TQ-08 (ArcGIS account / API key). Decision: Leaflet with a **configurable tile provider**; ArcGIS basemaps can be switched on by configuration. |
| 3 | 2026-12-10 | Back end changed to ASP.NET Core (ADR-01 rev 3). **Decision unchanged.** Settings renamed to .NET configuration keys (`Map:Provider`, … ; environment variables `Map__…`). The organization's existing ArcGIS pattern (an `esriToken` per user, TQ-09 answer) is noted as a possible answer to TQ-08: the server could hand a per-user token to the map instead of a shared API key — decided with TQ-08, no change now. |

## Context
- The map must cover Saudi Arabia, show up to 10,000 markers with grouping when zoomed out (SCR-04), let the Admin
  pick a location by tap/click (no typed coordinates, DQ-04), and work on mobile and desktop.
- Q-11: no map or GIS product is required; choose one that fits licence and cost.
- DR-18: the location picker must also work **with the keyboard**.
- **The organization's existing applications use Esri / ArcGIS** (new input). Alignment with that stack is a criterion.
- **ArcGIS licensing (checked 2026-12-10, developers.arcgis.com/javascript/latest/licensing/ and Esri pricing pages):**
  the ArcGIS Maps SDK for JavaScript is Esri software under **Esri's product terms of use (proprietary, not open source)**.
  Its location services (basemaps, geocoding) need an **ArcGIS Location Platform** account with an **API key**
  (pay-as-you-go with a monthly free allowance, published as 2,000,000 basemap tiles per month) or an **ArcGIS Online /
  Enterprise** organization licence. We do not know if GeoAssets may use the organization's ArcGIS account → **TQ-08**.
- **Esri basemaps with Leaflet** (checked 2026-12-10, developers.arcgis.com/esri-leaflet/): the open-source plugins
  `esri-leaflet` + `esri-leaflet-static-basemap-tile` show Esri **raster** basemap tiles in Leaflet; they need a
  Location Platform API key with the "Static basemap tiles" privilege. ArcGIS Online / Enterprise accounts are **not**
  supported for that service, which Esri still labels **beta** (host `static-map-tiles-api.arcgis.com`, 512 px PNG
  tiles, Esri and data attribution required). (Vector basemaps use `esri-leaflet-vector`, which adds MapLibre GL — not
  needed.) If the organization only has ArcGIS Online / Enterprise, its own tiled basemap service URL can be used with
  the plain `osm`-style tile layer (URL + attribution settings), subject to its licence.
- **OpenStreetMap tile usage policy** (checked 2026-12-10, operations.osmfoundation.org/policies/tiles): best-effort,
  **no SLA**, access may be blocked without notice, visible attribution required, no bulk download, tile URL should be
  configurable. Fine for development, demo and pilot; not guaranteed for production (TQ-04).

## Options — map library

| Criterion | A. ArcGIS Maps SDK for JavaScript (`@arcgis/core`) | **B. Leaflet + Leaflet.markercluster, configurable tile provider (OSM, or Esri basemaps via esri-leaflet)** | C. MapLibre GL JS (vector tiles) |
|---|---|---|---|
| Alignment with org stack, skills, maintenance | **High**: same SDK as the organization's GIS apps | Medium-high: can show **Esri basemaps**; Leaflet is widely known; no Esri feature services needed for this app | Medium |
| Fit to requirements | Very high: markers, built-in clustering, keyboard navigation, Esri basemaps with Arabic labels | High: markers, clustering plugin, click events, keyboard pan/zoom built in | High, needs a vector style source |
| Simplicity | Medium: large SDK (many MB), its own concepts (Map, MapView, layers, graphics), web components | **Very simple**: small, plain JS, used directly from a React component | Medium (styles, WebGL) |
| Account / key needed | **Yes** — ArcGIS account + API key (or org licence) **before anything shows** | **No** for OSM; key only if Esri basemaps are switched on | No (tiles may need a key) |
| Licence / cost | Esri terms of use (proprietary); SDK free to use with a key; services pay-as-you-go after the free allowance, or covered by an org licence | Leaflet BSD-2-Clause; markercluster MIT; esri-leaflet Apache-2.0; esri-leaflet-static-basemap-tile Apache-2.0; all free. Esri tiles: Location Platform free allowance then pay-as-you-go | BSD-3-Clause; free |
| Effort for 2 days | Medium-high (SDK learning, key setup, bundle size, CSP for its workers/assets) | **Lowest** | Medium |
| Risk | **Blocked** until TQ-08 is answered; licence terms to accept; bundle size on mobile | Low; production tiles depend on TQ-04 / TQ-08 | Medium (tile source) |

Rejected earlier and still rejected: Google Maps JavaScript API (proprietary, billing account, not the org's stack);
OpenLayers (BSD-2-Clause, free, but heavier API than Leaflet with no extra benefit here).

**React wrapper:** `react-leaflet` is **not** used. Its current versions are under the **Hippocratic License 2.1**, which
is not an OSI open-source licence and needs legal review in a government organization. Leaflet is used directly from a
small React component (`useEffect` creates and removes the map). This is about 50 lines and keeps all map code in one
module.

## Options — base map tiles

| Criterion | A. OpenStreetMap standard tiles | B. Esri basemaps (ArcGIS Location Platform static basemap tiles) | C. Other commercial provider (MapTiler, Stadia, …) | D. Self-hosted tiles |
|---|---|---|---|---|
| Coverage of Saudi Arabia | Good, local (mostly Arabic) labels | Good; same look as the organization's GIS apps | Good | Good |
| Licence / cost | Free; data ODbL; attribution; **no SLA** | Esri terms; API key; free monthly allowance then pay-as-you-go; Esri attribution required | Free tier then paid; key | Free data; server and maintenance cost |
| Effort | None (URL only) | Low **once a key exists** (configuration) | Low (account + key) | High (not for 2 days) |
| Risk | May block without notice; not for production | Key and account needed (TQ-08); key is visible in the browser, so it must be restricted | Cost; not the org's stack | Operations effort |

## Decision
Default **until TQ-08 is answered** (and the final choice if the answer is "no"):

- **Library: Option B — Leaflet (current stable 1.x) + Leaflet.markercluster** (REQ-MAP-02 AC2), installed from npm and
  bundled by Vite (no CDN), used directly in one React map module (no `react-leaflet`).
- **Tile provider is configuration, not code.** One small "basemap" function reads the settings and creates the layer:

  | Setting | Example (OSM, default) | Example (Esri, if TQ-08 = yes) |
  |---|---|---|
  | `Map:Provider` | `osm` | `esri` |
  | `Map:TileUrl` | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` | *(not used: the plugin builds the URL)* |
  | `Map:Attribution` | `© OpenStreetMap contributors` | *(added by the Esri plugin: "Powered by Esri" + data sources)* |
  | `Map:EsriStyle` | — | e.g. `arcgis/navigation` |
  | `Map:EsriApiKey` | — | key from the organization (never committed: environment variable `Map__EsriApiKey` or .NET user-secrets) |

  - `osm` → `L.tileLayer(tileUrl, { attribution })`. Used for **development, demo and pilot**.
  - `esri` → `L.esri.Static.staticBasemapTileLayer(esriStyle, { token })` from `esri-leaflet` +
    `esri-leaflet-static-basemap-tile` (both Apache-2.0). These two packages are installed in Phase 04 so the switch is a
    real configuration change, tested once with a key if one is provided.
  - The server passes the public map settings to the front end (`GET /api/config`); the Content Security Policy is built
    from the same settings (ADR-05), so changing the provider does not need code changes.
  - **Esri key safety:** a browser map key is visible to users. The organization should create a key restricted to the
    "Static basemap tiles" privilege and to the app's domain (referrer), with a usage limit.
- **Initial view:** bounds of Saudi Arabia (NFR-04).
- **Keyboard picking (DR-18 / E-03):** the location picker shows a fixed **crosshair in the map centre**. Keyboard users
  move the map with the arrow keys and zoom with `+` / `-` (built into Leaflet), then press "Set location here" (AR/EN)
  to place the marker at the centre. Mouse/touch users can still tap the map. No coordinate typing (DQ-04).
- **"My location" (Could, REQ-MAP-01 AC3):** browser geolocation API, only if time allows.

If TQ-08 is answered **yes** and the organization wants the **full ArcGIS Maps SDK** (e.g. to reuse its own Esri layers),
that is a new ADR. Because all map code sits in one module behind a small interface (show markers, pick a location,
fit bounds), only that module changes; API, data model and rules do not.

## Reasons
- Works **today** without an account, key or licence decision, inside the 2-day budget.
- Leaflet is small, free (BSD-2-Clause), well known, and fits a React app without a wrapper library.
- The organization's Esri basemaps can be used **by configuration**, which gives visual alignment with its GIS apps
  without the size, licence and learning cost of the full SDK for a simple marker map.

## Consequences
- **Production tiles:** OSM public tiles have no guarantee. Before go-live the organization chooses Esri (TQ-08) or
  another provider (TQ-04). Only settings change.
- **Map labels:** OSM tiles show local names (mostly Arabic) in both UI languages. App text (legend, popups, buttons)
  follows the UI language. Esri basemap language options are checked if TQ-08 = yes.
- **Precision:** the 10 m nearby rule (BR-07) needs the Admin to zoom in when placing an asset; the picker opens at a
  street-level zoom when editing; coordinates are stored with 6 decimals (≈ 0.1 m).
- **Content Security Policy (ADR-05):** must allow what the map needs — inline styles (Leaflet and markercluster set
  `style` on elements), tile images from the configured host (`tile.openstreetmap.org`, or
  `static-map-tiles-api.arcgis.com` for Esri), and `data:` images (Leaflet icons).
- **Attribution** of the active provider is always visible on every map (OSM / Esri requirement).

## Libraries (this ADR) and licences
| Library / service | Use | Licence / terms |
|---|---|---|
| Leaflet 1.x | Map | BSD-2-Clause |
| Leaflet.markercluster | Marker grouping | MIT |
| esri-leaflet | Esri services in Leaflet (only when `Map:Provider = esri`) | Apache-2.0 |
| esri-leaflet-static-basemap-tile | Esri raster basemap tiles | Apache-2.0 |
| OpenStreetMap tiles | Base map (dev / demo / pilot) | Data ODbL; tile usage policy, no SLA, attribution |
| ArcGIS Location Platform basemaps | Base map (if TQ-08 = yes) | Esri terms of use; API key; free allowance then pay-as-you-go |
| ArcGIS Maps SDK for JavaScript | **Not used** (option A) | Esri terms of use (proprietary) |
| react-leaflet | **Not used** | Hippocratic License 2.1 (not OSI) |
