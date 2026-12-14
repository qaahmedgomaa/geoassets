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
import type { AssetMap, LatLng, MapAsset, MountOptions } from './types';
import type { TileBasemap } from './basemap';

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
    color: '#C62828',
    outline: { color: '#FFFFFF', width: 1.5 },
    yoffset: PIN_SIZE / 2,
  });
/** Coordinates as saved: 6 decimals (≈ 0.1 m, spec 5.6). */
const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

export class ArcGisAssetMap implements AssetMap {
  private view: MapView | null = null;
  private pin: Graphic | null = null;
  private picked: ((p: LatLng) => void) | null = null;
  private picking = false;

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
    el.lang = opts.language;
    await this.view.when();
    // The focusable map surface gets the screen's own name (the SDK's default name is English only).
    el.querySelector('.esri-view-surface')?.setAttribute('aria-label', opts.label);
  }

  showAssets(_items: MapAsset[]): void {
    throw new Error('showAssets is built in T-22');
  }

  onAssetOpen(_cb: (id: number) => void): void {
    throw new Error('onAssetOpen is built in T-23');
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
