# ADR-02 — Maps: ArcGIS Maps SDK for JavaScript (conditional), Leaflet fallback behind one map module

| Item | Value |
|---|---|
| Status | **Decided by the user (2026-12-13, D-46, D-61)** — engine **confirmed: ArcGIS** by the T-20 check (D-81, CSP exception `wasm-unsafe-eval` only); production licence TQ-13 (Sent); approved in the joint approval, 2026-12-13 (D-80) |
| Date | 2026-12-13 (revision 4) |
| Decided by | User (technical decision), 2026-12-13 |
| Serves | F-08, F-04 (location picker), F-11 ("My location", Could); REQ-MAP-01 … REQ-MAP-06, REQ-AST-04; NFR-01, NFR-03, NFR-04, NFR-06, NFR-10; Q-11; DQ-04; DR-18 (E-03) |
| Related | `context.md`; ADR-03, ADR-05 (CSP), ADR-10 (front end), ADR-14 (network); TQ-04, TQ-08, TQ-13, TQ-14 |

## Revision history
| Rev | Date | Change |
|---|---|---|
| 9 | 2026-12-15 | T-23 implementation notes (no change to the decision): `onAssetOpen(cb(id, at))` gives the marker's position in the map element, so the screen places its own popup (C-36: beside the marker from 600 px, a bottom sheet on phones); `onViewChange(cb)` tells the screen the view started to move, so the popup closes. The popup is screen code, not an SDK popup (`popupEnabled: false`). |
| 8 | 2026-12-15 | T-22 implementation notes (no change to the decision): markers = one client-side `FeatureLayer`, status by colour **and** shape with a white outline (DR-46 accepted, D-89); SDK clustering (`FeatureReductionCluster`). The SDK's cluster **labels are not used**: they need Esri glyph fonts from `static.arcgis.com`, which the CSP blocks (D-81). Instead the map module lays **its own buttons** over the canvas (D-88, DR-45): one per cluster (count as text, name "N assets", Enter / click zooms in) and one per single marker in view (name "number — status", Enter / click → `onAssetOpen`), rebuilt when the view is stationary, placed with CSSOM (allowed by the CSP), styles in `map/map-buttons.css`. 10,000 markers checked in a real browser (`tests/e2e/specs/map-markers.spec.ts`). |
| 7 | 2026-12-14 | T-33 implementation notes (no change to the decision): `mount` options get `label` (the map surface's accessible name in the UI language); `showLocation(p)` (one pin, small map / picker start) and `pickCentre()` ("Set location here") added to `AssetMap`; the SDK and its CSS are loaded with a dynamic `import()` in `map/loadMap.ts` on the first map of a page (same effect as `React.lazy`: screens without a map never download it). Picker: click / tap places or moves the pin, pin drag claimed synchronously so the map does not pan, `Enter` = centre; arrow-key pan and `+` / `−` zoom are the SDK's own keyboard navigation (checked in `tests/e2e/specs/map-pick.spec.ts`). |
| **6** | **2026-12-13** | **T-20 check done; user decision D-81: engine = ArcGIS Maps SDK 5.2.13.** E9 verified (OSM `WebTileLayer` renders without any key, headless Chromium); E10 verified (licence = Esri Master License Agreement, from the package's `LICENSE.md`); E11 verified: the SDK needs **`script-src 'wasm-unsafe-eval'`** (WebAssembly only) — **the only CSP exception, approved by the user**; SDK assets self-hosted under `/arcgis/assets` (no Esri CDN in the CSP). Any further CSP exception → ask the user. |
| 1 | 2026-12-10 | Leaflet + markercluster, OSM tiles, configurable URL. |
| 2 | 2026-12-10 | Organization uses ArcGIS. ArcGIS Maps SDK vs Leaflet compared; Leaflet chosen, Esri basemaps by configuration; TQ-08 added. |
| 3 | 2026-12-10 | Setting names for ASP.NET Core; `esriToken` per user noted (TQ-09). Decision unchanged. |
| **5** | **2026-12-13** | **User decision D-61 (P-13, P-14):** the **first implementation task** (**T-20 map engine check**, scheduled directly after T-01 in plan.md) verifies whether the ArcGIS Maps SDK shows **OpenStreetMap tiles without any Esri key** (E9). **If yes:** ArcGIS SDK is the engine, with OSM in the reviewer package. **If no:** the **Leaflet** implementation is the engine. **Only one engine is built** — no parallel Leaflet adapter. **No API key is ever shipped in a distributed package.** |
| **4** | **2026-12-13** | **User decision D-46: ArcGIS Maps SDK for JavaScript**, conditional: **free ArcGIS developer account for development/demo**; **production licence depends on the organization's ArcGIS Online / Enterprise** → **TQ-13** for the BO; **fallback Leaflet** behind the **single map module**. TQ-08 answered (BO need not provide a key, D-44). Esri licensing, pricing, attribution and SDK system requirements re-checked at the official pages. |

## Context (from `context.md`)
- The organization's apps integrate **ArcGIS** and keep an `esriToken` per user (DT-1); its licence type is UNKNOWN.
- Q-11 / NFR-10: no GIS product is prescribed; the choice must cover Saudi Arabia and respect licence and cost.
- Map needs: up to 10,000 markers grouped when zoomed out (REQ-MAP-02), status by colour **and** shape (REQ-MAP-03),
  popup (REQ-MAP-04), same filters as the list (REQ-MAP-05), location picked on the map only (DQ-04), keyboard
  picking (DR-18), works on phones (NFR-03).

## Verified facts (Esri pages checked 2026-12-13)

| # | Fact | Source |
|---|---|---|
| E1 | SDK use "is subject to the terms outlined in the product-specific terms of use". With **ArcGIS Online or ArcGIS Enterprise**: "**No additional purchase is required.** Use the JavaScript Maps SDK in conjunction with your ArcGIS Online or ArcGIS Enterprise services." With **ArcGIS Location Platform**: sign up, obtain an API key; "ArcGIS Location Platform follows a **pay-as-you-go** model." | [SDK licensing](https://developers.arcgis.com/javascript/latest/licensing/), [terms of use hub](https://developers.arcgis.com/documentation/terms-of-use/) |
| E2 | Location services (basemap styles, static tiles, geocoding, routing, …) need "An ArcGIS Location Platform or ArcGIS Online account"; API keys are "for building public apps with location services". ArcGIS Enterprise is supported. | [Security and authentication](https://developers.arcgis.com/documentation/security-and-authentication/) |
| E3 | Free allowance then pay-as-you-go, e.g. basemap tiles "**2M free** then $0.15 per 1,000 tiles"; basemap sessions "1K free then $4 per 1,000 sessions"; geocodes (not stored) "20K free". "Get started for free". | [Location Platform pricing](https://location.arcgis.com/pricing/) |
| E4 | "You can deploy commercial and revenue-generating applications with ArcGIS Location Platform", using tokens from your Location Platform subscription, authenticated calls, and the Location Platform agreement. | [Licensing and attribution](https://location.arcgis.com/help/licensing-and-attribution/) |
| E5 | **Whether the free allowance of a free developer account may be used in production** | **UNVERIFIED** — not stated on the pages read; the Location Platform Agreement PDF could only be read in part. Does not drive the decision: the user limited the free account to dev/demo. |
| E6 | Attribution: "Attribution is required when your app uses Esri basemaps, data, or services"; keep the required "**Powered by Esri**" attribution; "You cannot remove required Esri attribution while continuing to use Esri resources." Shown by default at the bottom of the map. | [Licensing and attribution](https://location.arcgis.com/help/licensing-and-attribution/), [SDK attribution](https://developers.arcgis.com/javascript/latest/attribution/) |
| E7 | **SDK 5.2** browsers: Chrome 154+, Edge 154+, Firefox 159+ (153 ESR), Safari 26+, iOS Safari 26+. "Only **WebGL2**-enabled, 64-bit browsers are supported." "Desktop browsers — at least **8 GB** system memory." npm peer packages `@arcgis/core ^5.2`, `@esri/calcite-components ^5.2`. | [System requirements](https://developers.arcgis.com/javascript/latest/system-requirements/) |
| E8 | `WebTileLayer` "provides a simple way to add **non-ArcGIS Server map tiles** as a layer" (URL template; OpenStreetMap example; `OpenStreetMapLayer` is a subclass). Cross-domain tiles need CORS. | [WebTileLayer](https://developers.arcgis.com/javascript/latest/references/core/layers/WebTileLayer/) |
| E9 | That WebTileLayer with OSM tiles works **without any Esri account or key** | **Verified in T-20 (2026-12-13):** SDK 5.2.13 rendered OSM tiles over Saudi Arabia in headless Chromium with no key and no Esri request; attribution "© OpenStreetMap contributors · Powered by Esri" shown (`tests/e2e/map-check/`) |
| E10 | `@arcgis/core` npm licence field and current version on npm | **Verified 2026-12-13 (`npm view`, package `LICENSE.md`):** version 5.2.13; licence field "SEE LICENSE IN LICENSE.md": "licensed for use under the Esri Master License Agreement (MLA)… You may redistribute and use this code without modification, provided you adhere to the terms of the MLA and include this copyright notice". Dependencies include `@esri/calcite-components` and `@amcharts/amcharts5` (bundled only if used) |
| E11 | CSP needs of SDK 5.x (workers, `blob:`, WebAssembly, any `unsafe-eval`), and whether SDK assets can be self-hosted instead of loaded from Esri's CDN | **Verified in T-20 (2026-12-13)** with a strict CSP: without `'wasm-unsafe-eval'` the view fails ("WebAssembly is not supported. Check the application's Content Security Policy"); with it the map works. Still blocked, no visible effect: one eval probe (`script-src`) and two inline `style` attributes (`style-src-attr`). No `'unsafe-eval'`, no `'unsafe-inline'`. Workers need `worker-src 'self' blob:`. Assets self-hosted via `esriConfig.assetsPath` |
| E12 | Leaflet: BSD-2-Clause | [Leaflet LICENSE](https://github.com/Leaflet/Leaflet/blob/main/LICENSE) |
| E13 | OpenStreetMap tiles: best-effort, **no SLA**, attribution required (checked 2026-12-10) | [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/) |

## Options

| Criterion | **A. ArcGIS Maps SDK for JavaScript** | B. Leaflet + markercluster (rev 3) | C. MapLibre GL JS | D. OpenLayers |
|---|---|---|---|---|
| 1. Fit to Features | **Very high**: clustering, symbols by status, popups, keyboard, Esri basemaps with Arabic labels; growth to GIS layers and analysis | High for markers; plugins for clustering | High (vector) | High |
| 2. Organization's technologies | **Highest**: the organization's GIS platform | Medium (can show Esri tiles via esri-leaflet) | Low | Low |
| 3. Team skills | High in the organization (ArcGIS integration) | Medium-high (widely known) | Medium | Medium |
| 4. Development and maintenance | Medium: large SDK, own concepts (Map, MapView, layers) | **Simplest** | Medium | Medium |
| 5. Security and performance | WebGL2, 64-bit browser, ≥ 8 GB desktop memory (E7); larger download; CSP needs UNVERIFIED (E11) | Small; works on older/low-end devices | WebGL | Canvas/WebGL |
| 6. Scalability | **Best**: large point sets, server-side layers (feature services) later | 10,000 markers with chunked clustering | Good | Good |
| 7. Licence / cost | Esri terms; **no extra purchase with ArcGIS Online/Enterprise** (E1); otherwise Location Platform pay-as-you-go with free allowance (E3); production use of the free tier UNVERIFIED (E5) | BSD-2 (E12); tiles: OSM no SLA (E13) or a provider | BSD-3; tile source needed | BSD-2; tile source needed |
| 8. Testing and delivery | Needs a key for Esri basemaps; WebGL in headless test browsers to be proved (T-20); larger reviewer zip | Easy | Medium | Medium |
| 9. Product continuity | Commercial vendor product, versioned (5.2) | Long-lived open source | Active | Active |

## Decision
**User decision (2026-12-13, D-46): Option A — ArcGIS Maps SDK for JavaScript, conditional, with Leaflet as fallback
behind one map module.**

| Environment | Map engine | Basemap | Account / key |
|---|---|---|---|
| Development | ArcGIS SDK | Esri basemap | Developer's **free ArcGIS developer (Location Platform) account**, API key restricted to `localhost` referrers and basemap privileges; kept in .NET user-secrets / environment variable, **never committed** |
| Demo / reviewer package | Engine chosen by the T-20 check (D-61) | **OpenStreetMap** (ArcGIS `WebTileLayer` if E9 holds; else Leaflet tile layer) | **none — no API key is ever shipped in a distributed package** (D-61) |
| Production | ArcGIS SDK | Per **TQ-13**: the organization's **ArcGIS Online / Enterprise** (no extra purchase, E1; token approach like `esriToken`) **or** a Location Platform plan bought by the organization | Organization's |
| Fallback (triggers below) | **Leaflet** + markercluster | OSM or the organization's tile service | — |

### The single map module
All map code lives in `web/src/map/`. Screens use only this typed interface; they never import the SDK:

```ts
interface AssetMap {
  mount(el: HTMLElement, opts: { language: 'ar' | 'en'; mode: 'view' | 'pick' }): Promise<void>;
  showAssets(items: MapAsset[]): void;      // markers by status colour + shape, clustered (REQ-MAP-02/03)
  onAssetOpen(cb: (id: number) => void): void; // popup "View details" (REQ-MAP-04)
  fitSaudiArabia(): void;                    // initial view (NFR-04)
  startPicking(initial?: LatLng): void;      // tap/click or centre crosshair + "Set location here" (DQ-04, DR-18)
  onPicked(cb: (p: LatLng) => void): void;
  destroy(): void;
}
```
- **One implementation is built** (D-61): `ArcGisAssetMap` if the T-20 check shows OSM tiles work without a key,
  otherwise `LeafletAssetMap`. The other one is not written. A later switch (revisit triggers) replaces the
  implementation behind the same interface.
- The module is **lazy-loaded** (`React.lazy`) only on map screens and the location picker (NFR-06 first load).
  *Implemented (rev 7):* dynamic `import()` in `map/loadMap.ts`; interface members added in T-33: `label` in `mount`,
  `showLocation(p)`, `pickCentre()`.
- Settings come from `GET /api/config` (`engine`, `basemap`, `apiKey` or token endpoint, `tileUrl`, `attribution`);
  the CSP is built from the same settings (ADR-05).
- **Attribution** (E6, E13) always visible; never hidden by CSS.
- Precision: coordinates stored with 6 decimals; the picker opens at street zoom when editing (BR-07 10 m rule).

### Reasons (user)
1. The organization's GIS platform: same look, same skills, and a path to its own layers later.
2. Licence cost can be zero in production if the organization's ArcGIS Online / Enterprise may be used (E1) — the
   BO decides (TQ-13).
3. The single map module keeps the risk small: if the licence or a technical limit blocks ArcGIS, only the module changes.

## Consequences
- **TQ-13** (BO): production ArcGIS licence. TQ-04 (production tile provider) is merged into TQ-13.
- **Browser requirement** (E7): WebGL2, 64-bit, recent versions — matches NFR-01 "latest stable"; low-end phones are a
  risk → measured in Phase 05 (NFR-06), Leaflet fallback trigger.
- Bundle size grows; the map module is loaded only where needed.
- E9, E10, E11 are checked in the first map task (T-20) **before** the CSP is fixed.
- Network: users' browsers must reach Esri hosts (or the organization's ArcGIS Enterprise) — TQ-14, ADR-14.
- Esri attribution "Powered by Esri" stays visible (E6).

## Revisit triggers (switch to the Leaflet implementation)
| Trigger | Measured / decided where |
|---|---|
| TQ-13 answer: no ArcGIS licence the organization may use in production, and no budget for Location Platform | BO |
| WebGL2 / memory requirement (E7) fails on the field staff's phones, or NFR-06 map target missed on mobile | Phase 05 performance check |
| SDK CSP needs (E11) not acceptable for security (e.g. `unsafe-eval`) | T-20 |
| Headless E2E cannot render the SDK reliably in CI | T-20 / T-27 |

## Libraries (this ADR) and licences
| Library / service | Use | Licence / terms |
|---|---|---|
| ArcGIS Maps SDK for JavaScript 5.x (`@arcgis/core`, `@esri/calcite-components` peer) | Map engine | Esri product-specific terms of use (E1); npm licence field UNVERIFIED (E10) |
| ArcGIS Location Platform (dev, free account) | Esri basemaps in development | Esri terms; free allowance then pay-as-you-go (E3) |
| Organization's ArcGIS Online / Enterprise (production, TQ-13) | Basemaps / services | Organization's agreement |
| OpenStreetMap tiles (demo default, P-13) | Basemap through `WebTileLayer` | Data ODbL; tile policy, no SLA, attribution (E13) |
| Leaflet 1.x + Leaflet.markercluster (**fallback only**) | Map engine if triggered | BSD-2-Clause (E12) / MIT |
| react-leaflet | **Not used** | Hippocratic License 2.1 (not OSI) |
