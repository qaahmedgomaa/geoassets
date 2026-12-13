// T-20 check page (not part of the product): mounts the map module with the OSM basemap and no key.
import '@arcgis/core/assets/esri/themes/light/main.css';
import { ArcGisAssetMap } from '../../../web/src/map/ArcGisAssetMap';
import { resolveBasemap } from '../../../web/src/map/basemap';

const el = document.getElementById('map')!;
const map = new ArcGisAssetMap(resolveBasemap({ basemap: 'osm' }));
map.mount(el, { language: 'ar', mode: 'view' })
  .then(() => { document.body.dataset.mapReady = 'true'; })
  .catch((e: unknown) => { document.body.dataset.mapError = String(e); });
