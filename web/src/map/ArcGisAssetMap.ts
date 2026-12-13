// ArcGIS Maps SDK implementation of the single map module (ADR-02, D-61: chosen by the T-20 check).
// Only files in web/src/map import the SDK. Assets (workers, fonts, translations) are served from our own origin
// (/arcgis/assets) so the CSP needs no Esri CDN host.
import esriConfig from '@arcgis/core/config.js';
import EsriMap from '@arcgis/core/Map.js';
import Basemap from '@arcgis/core/Basemap.js';
import WebTileLayer from '@arcgis/core/layers/WebTileLayer.js';
import MapView from '@arcgis/core/views/MapView.js';
import Extent from '@arcgis/core/geometry/Extent.js';
import type { AssetMap, LatLng, MapAsset } from './types';
import type { TileBasemap } from './basemap';

export const ARCGIS_ASSETS_PATH = '/arcgis/assets';

// Saudi Arabia bounding box (WGS 84), initial view (NFR-04).
const SAUDI_EXTENT = { xmin: 34.5, ymin: 16.3, xmax: 55.7, ymax: 32.2 };

export class ArcGisAssetMap implements AssetMap {
  private view: MapView | null = null;

  constructor(private readonly basemap: TileBasemap) {}

  async mount(el: HTMLElement, opts: { language: 'ar' | 'en'; mode: 'view' | 'pick' }): Promise<void> {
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

  startPicking(_initial?: LatLng): void {
    throw new Error('startPicking is built in T-33');
  }

  onPicked(_cb: (p: LatLng) => void): void {
    throw new Error('onPicked is built in T-33');
  }

  destroy(): void {
    this.view?.destroy();
    this.view = null;
  }
}
