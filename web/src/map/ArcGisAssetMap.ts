// ArcGIS Maps SDK implementation of the single map module (ADR-02, D-61: chosen by the T-20 check).
// Only files in web/src/map import the SDK. Assets (workers, fonts, translations) are served from our own origin
// (/arcgis/assets) so the CSP needs no Esri CDN host.
import esriConfig from '@arcgis/core/config.js';
import EsriMap from '@arcgis/core/Map.js';
import Basemap from '@arcgis/core/Basemap.js';
import WebTileLayer from '@arcgis/core/layers/WebTileLayer.js';
import MapView from '@arcgis/core/views/MapView.js';
import Extent from '@arcgis/core/geometry/Extent.js';
import Point from '@arcgis/core/geometry/Point.js';
import Graphic from '@arcgis/core/Graphic.js';
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol.js';
import FeatureLayer from '@arcgis/core/layers/FeatureLayer.js';
import FeatureReductionCluster from '@arcgis/core/layers/support/FeatureReductionCluster.js';
import UniqueValueRenderer from '@arcgis/core/renderers/UniqueValueRenderer.js';
import * as reactiveUtils from '@arcgis/core/core/reactiveUtils.js';
import type FeatureLayerView from '@arcgis/core/views/layers/FeatureLayerView.js';
import type { AssetMap, AssetStatusCode, LatLng, MapAsset, MountOptions, ScreenPoint } from './types';
import type { TileBasemap } from './basemap';
import './map-buttons.css';

export const ARCGIS_ASSETS_PATH = '/arcgis/assets';

// Saudi Arabia bounding box (WGS 84), initial view (NFR-04).
const SAUDI_EXTENT = { xmin: 34.5, ymin: 16.3, xmax: 55.7, ymax: 32.2 };
const ASSET_ZOOM = 16;                                    // one asset: street level
const PIN_PATH = 'M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0zm0 17a5 5 0 110-10 5 5 0 010 10z';
const PIN_SIZE = 30;                                      // px; the tip is the location
// The pin: brand colour with a white outline (C-37 .pin), anchored at its tip.
const pinSymbol = () =>
  new SimpleMarkerSymbol({
    style: 'path',
    path: PIN_PATH,
    size: PIN_SIZE,
    color: '#B42318',                                    // DGA error 700 (CR-05)
    outline: { color: '#FFFFFF', width: 1.5 },
    yoffset: PIN_SIZE / 2,
  });
// C-34 MapMarker (design-system 2.3, REQ-MAP-03): status by colour AND shape, white outline (DR-46);
// good ● circle, needs maintenance ▲ triangle, out of service ■ square. CR-05: DGA success 700 / warning 600 / error 700
// (design-system 3.0 2.3; white outline 1.5 px).
const STATUS_SYMBOLS: Record<string, { color: string; style: 'circle' | 'triangle' | 'square'; size: number }> = {
  GOOD: { color: '#067647', style: 'circle', size: 14 },
  NEEDS_MAINTENANCE: { color: '#DC6803', style: 'triangle', size: 16 },
  OUT_OF_SERVICE: { color: '#B42318', style: 'square', size: 13 },
};
const OUTLINE = { color: '#FFFFFF', width: 1.5 };
const CLUSTER_COLOR = '#1B8354';                         // color-primary (DGA primary 600); the count is white on it (4.75:1)
const markerRenderer = () =>
  new UniqueValueRenderer({
    field: 's',
    uniqueValueInfos: Object.entries(STATUS_SYMBOLS).map(([value, v]) => ({
      value,
      symbol: new SimpleMarkerSymbol({ style: v.style, color: v.color, size: v.size, outline: OUTLINE }),
    })),
  });
// REQ-MAP-02 AC2: close markers are grouped into a cluster when zoomed out (SDK, in the browser). The count is not an
// SDK label (those need Esri fonts from a host the CSP blocks): it is the text of our cluster button (D-88).
const clusters = () =>
  new FeatureReductionCluster({
    clusterRadius: '60px',
    clusterMinSize: '30px',
    clusterMaxSize: '44px',
    popupEnabled: false,
    symbol: new SimpleMarkerSymbol({ style: 'circle', color: CLUSTER_COLOR, outline: { color: '#FFFFFF', width: 2 } }),
  });
const MAX_MARKER_BUTTONS = 400;                          // single-marker buttons per view (clusters are always all)
/** Coordinates as saved: 6 decimals (≈ 0.1 m, spec 5.6). */
const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

export class ArcGisAssetMap implements AssetMap {
  private view: MapView | null = null;
  private pin: Graphic | null = null;
  private picked: ((p: LatLng) => void) | null = null;
  private picking = false;
  private assets: FeatureLayer | null = null;
  private names: MountOptions['names'];
  private overlay: HTMLDivElement | null = null;
  private watchers: { remove(): void }[] = [];
  private refreshRun = 0;
  private opened: ((id: number, at: ScreenPoint) => void) | null = null;
  private moved: (() => void) | null = null;

  constructor(private readonly basemap: TileBasemap) {}

  async mount(el: HTMLElement, opts: MountOptions): Promise<void> {
    if (!(el instanceof HTMLDivElement)) throw new Error('The map container must be a <div>');
    esriConfig.assetsPath = ARCGIS_ASSETS_PATH;
    const tiles = new WebTileLayer({
      urlTemplate: this.basemap.urlTemplate,
      copyright: this.basemap.attribution,
    });
    const map = new EsriMap({ basemap: new Basemap({ baseLayers: [tiles] }) });
    this.view = new MapView({
      container: el,
      map,
      extent: new Extent({ ...SAUDI_EXTENT, spatialReference: { wkid: 4326 } }),
    });
    el.dataset.mapMode = opts.mode;
    this.names = opts.names;
    el.lang = opts.language;
    await this.view.when();
    // The focusable map surface gets the screen's own name (the SDK's default name is English only).
    el.querySelector('.esri-view-surface')?.setAttribute('aria-label', opts.label);
  }

  // F-08 (REQ-MAP-02, -03): one marker per asset, clustered when zoomed out. A new call replaces the markers
  // (new filters); the view does not move. Over the canvas lies a layer of buttons (D-88, DR-45): one per cluster
  // (count shown, Enter / click zooms in) and one per single marker in view (Enter / click opens the asset, T-23).
  showAssets(items: MapAsset[]): void {
    const view = this.requireView();
    if (this.assets) view.map?.remove(this.assets);
    this.watchers.forEach((w) => w.remove());
    this.watchers = [];
    this.assets = new FeatureLayer({
      title: 'assets',
      objectIdField: 'oid',
      geometryType: 'point',
      spatialReference: { wkid: 4326 },
      fields: [
        { name: 'oid', type: 'oid' },
        { name: 'id', type: 'integer' },
        { name: 'n', type: 'string' },
        { name: 'name', type: 'string' },
        { name: 'c', type: 'string' },
        { name: 's', type: 'string' },
      ],
      outFields: ['*'],
      popupEnabled: false,
      source: items.map(
        (a, i) =>
          new Graphic({
            geometry: new Point({ longitude: a.lng, latitude: a.lat }),
            attributes: { oid: i + 1, id: a.id, n: a.assetNumber, name: a.name, c: a.categoryName, s: a.status },
          }),
      ),
      renderer: markerRenderer(),
      featureReduction: clusters(),
    });
    view.map?.add(this.assets);
    const layer = this.assets;
    this.ensureOverlay(view);
    void view.whenLayerView(layer).then((lv) => {
      if (this.assets !== layer) return;
      const refresh = () => {
        if (view.stationary && !lv.updating) void this.refreshButtons(view, lv);
        else {
          this.overlay?.classList.add('moving');
          if (!view.stationary) this.moved?.();
        }
      };
      this.watchers.push(reactiveUtils.watch(() => [view.stationary, lv.updating, view.width, view.height], refresh, { initial: true }));
    });
  }

  onAssetOpen(cb: (id: number, at: ScreenPoint) => void): void {
    this.opened = cb;
  }

  onViewChange(cb: () => void): void {
    this.moved = cb;
  }

  /** The layer of buttons, inside the map container, above the canvas. */
  private ensureOverlay(view: MapView): void {
    if (this.overlay) return;
    const container = view.container as HTMLDivElement;
    this.overlay = document.createElement('div');
    this.overlay.className = 'map-buttons';
    container.append(this.overlay);
  }

  private async refreshButtons(view: MapView, lv: FeatureLayerView): Promise<void> {
    const run = ++this.refreshRun;
    // The SDK also reports a lone marker as an aggregate of 1: only groups of 2+ are clusters.
    const aggregates = (await lv.queryAggregates()).features.filter((a) => Number(a.attributes.cluster_count) > 1);
    const ids = aggregates.map((a) => a.getObjectId()).filter((x): x is number | string => x != null);
    const inClusters = new Set(ids.length ? await lv.queryObjectIds({ aggregateIds: ids }) : []);
    const singles = (await lv.queryFeatures({ geometry: view.extent, outFields: ['oid', 'id', 'n', 's'], returnGeometry: true }))
      .features.filter((f) => !inClusters.has(f.attributes.oid as number));
    if (run !== this.refreshRun || !this.overlay) return;

    const buttons: HTMLButtonElement[] = [];
    const place = (b: HTMLButtonElement, g: Point) => {
      const at = view.toScreen(g);
      if (!at) return null;
      b.style.left = `${Math.round(at.x)}px`;                  // CSSOM, allowed by the CSP (no inline style attribute)
      b.style.top = `${Math.round(at.y)}px`;
      return { x: Math.round(at.x), y: Math.round(at.y) };
    };
    for (const a of aggregates) {
      const count = Number(a.attributes.cluster_count);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mk-cluster';
      b.textContent = count.toLocaleString(view.container?.lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en');
      b.setAttribute('aria-label', this.names?.cluster(count) ?? String(count));
      const g = a.geometry as Point;
      b.addEventListener('click', () => void view.goTo({ target: g, zoom: Math.min(view.zoom + 2, 20) }));
      if (place(b, g)) buttons.push(b);
    }
    for (const f of singles.slice(0, MAX_MARKER_BUTTONS)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mk';
      const status = this.names?.status[f.attributes.s as AssetStatusCode] ?? String(f.attributes.s);
      b.setAttribute('aria-label', `${String(f.attributes.n)} — ${status}`);
      const id = Number(f.attributes.id);
      const at = place(b, f.geometry as Point);
      if (!at) continue;
      b.addEventListener('click', () => this.opened?.(id, at));
      buttons.push(b);
    }
    // Reading order: top to bottom, then along the line (the map is not mirrored, design 5.7).
    buttons.sort((x, y) => parseFloat(x.style.top) - parseFloat(y.style.top) || parseFloat(x.style.left) - parseFloat(y.style.left));
    const focused = this.overlay.contains(document.activeElement) ? document.activeElement?.getAttribute('aria-label') : null;
    this.overlay.replaceChildren(...buttons);
    this.overlay.classList.remove('moving');
    if (focused) buttons.find((b) => b.getAttribute('aria-label') === focused)?.focus();
  }

  fitSaudiArabia(): void {
    void this.view?.goTo(new Extent({ ...SAUDI_EXTENT, spatialReference: { wkid: 4326 } }));
  }

  showLocation(p: LatLng): void {
    const view = this.requireView();
    this.placePin(new Point({ latitude: p.lat, longitude: p.lng }));
    void view.goTo({ center: [p.lng, p.lat], zoom: ASSET_ZOOM }, { animate: false });
  }

  // Location picker (C-37, DQ-04: by map only, no typed coordinates; DR-18: keyboard method).
  // Mouse / touch: click or tap places the pin, a second click moves it, the pin can be dragged.
  // Keyboard: the SDK pans with the arrow keys and zooms with + / −; Enter (or the screen's "Set location here"
  // button → pickCentre) puts the pin under the centre crosshair.
  startPicking(initial?: LatLng): void {
    const view = this.requireView();
    if (this.picking) return;
    this.picking = true;
    if (initial) this.showLocation(initial);
    view.on('click', (e) => this.setLocation(e.mapPoint));
    view.on('key-down', (e) => {
      if (e.key === 'Enter') {
        e.stopPropagation();
        this.pickCentre();
      }
    });
    let dragging = false;
    view.on('drag', (e) => {
      if (e.action === 'start') dragging = this.isOnPin(e.x, e.y);
      if (!dragging) return;
      e.stopPropagation();                                   // move the pin, not the map
      const p = view.toMap({ x: e.x, y: e.y });
      if (!p) return;
      if (e.action === 'end') {
        dragging = false;
        this.setLocation(p);
      } else this.placePin(p);
    });
  }

  pickCentre(): void {
    this.setLocation(this.requireView().center);
  }

  onPicked(cb: (p: LatLng) => void): void {
    this.picked = cb;
  }

  destroy(): void {
    this.view?.destroy();
    this.view = null;
    this.pin = null;
    this.picked = null;
    this.picking = false;
    this.assets = null;
    this.watchers.forEach((w) => w.remove());
    this.watchers = [];
    this.overlay?.remove();                                // BUG-07: no buttons of a destroyed map stay on the page
    this.overlay = null;
    this.opened = null;
    this.moved = null;
  }

  private requireView(): MapView {
    if (!this.view) throw new Error('The map is not mounted');
    return this.view;
  }

  private setLocation(p: Point | null | undefined): void {
    if (!p || p.latitude == null || p.longitude == null) return;
    this.placePin(p);
    this.picked?.({ lat: round6(p.latitude), lng: round6(p.longitude) });
  }

  private placePin(p: Point): void {
    const view = this.requireView();
    if (this.pin) this.pin.geometry = p;
    else {
      this.pin = new Graphic({ geometry: p, symbol: pinSymbol() });
      view.graphics.add(this.pin);
    }
  }

  /** Is this screen point on the pin? (synchronous, so a drag can be claimed before the map pans) */
  private isOnPin(x: number, y: number): boolean {
    const view = this.view;
    const at = this.pin?.geometry ? view?.toScreen(this.pin.geometry as Point) : null;
    if (!at) return false;
    const dx = x - at.x;
    const dy = y - at.y;                                     // the tip is at the location; the head is above it
    return Math.abs(dx) <= PIN_SIZE / 2 + 4 && dy <= 6 && dy >= -PIN_SIZE - 6;
  }
}
