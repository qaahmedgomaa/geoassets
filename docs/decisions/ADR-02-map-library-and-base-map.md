# ADR-02 — Map library and base map service

| Item | Value |
|---|---|
| Status | **Proposed** (Phase 03 Step 1, for review) |
| Date | 2026-12-10 |
| Serves | REQ-MAP-01 … REQ-MAP-06, REQ-AST-04; NFR-04, NFR-05, NFR-06, NFR-10; Q-11; DQ-04; DR-18 (E-03); E-05 |
| Related | ADR-03 (boundary), TQ-04 |

## Context
- The map must cover Saudi Arabia, show up to 10,000 markers with grouping when zoomed out (SCR-04), let the Admin
  pick a location by tap/click (no typed coordinates, DQ-04), and work on mobile and desktop.
- Q-11: no map or GIS product is required; choose one that fits licence and cost.
- DR-18: the location picker must also work **with the keyboard**.
- OpenStreetMap tile usage policy (checked 2026-12-10, operations.osmfoundation.org/policies/tiles):
  availability is "best-effort: there is no SLA or guarantee"; access may be blocked "without notice";
  visible attribution is required; apps must send a proper identification; bulk or offline download is forbidden;
  the tile URL should be configurable.

## Options — map library

| Criterion | A. Leaflet + Leaflet.markercluster | B. MapLibre GL JS (vector tiles) | C. Google Maps JavaScript API | D. OpenLayers |
|---|---|---|---|---|
| Fit | Markers, clustering plugin, click events, keyboard pan/zoom built in | Very good, but needs a vector-tile source and style | Very good | Very good, heavier API |
| Simplicity | Very simple, small, plain JS, no build | Medium (styles, WebGL) | Simple, but API key, billing account | Medium-complex |
| Licence / cost | Leaflet BSD-2-Clause; markercluster MIT; free | BSD-3-Clause; free (tiles may cost) | Proprietary; pay per map load after free credit; key needed | BSD-2-Clause; free |
| Effort (2 days) | Lowest | Medium | Low-medium (account, key, billing) | Medium |
| Risk | Low | Medium (tile source choice) | Cost and vendor lock-in | Low-medium |

## Options — base map tiles

| Criterion | A. OpenStreetMap standard tiles (tile.openstreetmap.org) | B. Commercial tile provider with free tier (e.g. MapTiler, Stadia, Esri) | C. Self-hosted tiles (e.g. extract of Saudi Arabia) |
|---|---|---|---|
| Coverage of Saudi Arabia | Good, local (mostly Arabic) labels | Good | Good |
| Licence / cost | Free; data ODbL; attribution required; no SLA, may block without notice | Free tier then paid; API key; terms vary | Free data; server and maintenance cost |
| Effort | None (URL only) | Low (account + key) | High (not for 2 days) |
| Risk | Service may be withdrawn; not guaranteed for production | Cost if usage grows | Operations effort |

## Decision
- **Library:** Leaflet (current stable 1.x) with Leaflet.markercluster for grouping (REQ-MAP-02 AC2). Both are
  served from our own static files (no CDN), so the app does not depend on a third-party script host.
- **Tiles:** OpenStreetMap standard tiles for development, demo and pilot, with the attribution
  "© OpenStreetMap contributors" always visible. The tile URL and attribution are **configuration settings**,
  so the organization can switch to a commercial or self-hosted provider without code changes (TQ-04).
- **Initial view:** bounds of Saudi Arabia (NFR-04).
- **Keyboard picking (DR-18 / E-03):** the location picker shows a fixed **crosshair in the map centre**. Keyboard
  users move the map with the arrow keys and zoom with `+` / `-` (built into Leaflet), then press the button
  "Set location here" (AR/EN) to place the marker at the centre. Mouse/touch users can still tap the map. No
  coordinate typing (DQ-04).
- **"My location" (Could, REQ-MAP-01 AC3):** browser geolocation API, only if time allows (Could).

## Reasons
- Leaflet is the simplest, best-known option with free licences and no API key; clustering is a mature plugin.
- OSM tiles cost nothing and cover Saudi Arabia; making the URL configurable answers the policy's no-SLA risk.

## Consequences
- **Production risk:** OSM public tiles have no guarantee. For production use, the organization should choose a
  provider with terms it accepts (TQ-04). Code does not change; only settings.
- **Map labels:** OSM tiles show local names (mostly Arabic) in both UI languages. English users see Arabic place
  names on the map; all app text (legend, popups, buttons) is still in English. Noted for the joint review.
- **Precision:** the 10 m nearby rule (BR-07) needs the Admin to zoom in when placing an asset; the picker opens at
  a street-level zoom when editing, and the coordinates are stored with 6 decimals (≈ 0.1 m).
- The Content Security Policy (ADR-05) must allow images from the configured tile host only.
