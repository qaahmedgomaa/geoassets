// T-20 / T-33 check page (not part of the product): mounts the map module with the OSM basemap and no key.
// ?mode=pick → location picker (T-33): picked location in body[data-picked], "Set location here" button.
// ?at=lat,lng → small read-only map with one pin (T-33).
import '@arcgis/core/assets/esri/themes/light/main.css';
import { ArcGisAssetMap } from '../../../web/src/map/ArcGisAssetMap';
import { resolveBasemap } from '../../../web/src/map/basemap';

const params = new URLSearchParams(location.search);
const pick = params.get('mode') === 'pick';
const at = params.get('at')?.split(',').map(Number);
const el = document.getElementById('map')!;
const map = new ArcGisAssetMap(resolveBasemap({ basemap: 'osm' }));
// Test hooks: zoom and centre of the view (read only).
const view = () => (map as unknown as { view: { zoom: number; center: { latitude: number; longitude: number } } }).view;
Object.assign(window, { mapZoom: () => view().zoom, mapCentre: () => [view().center.latitude, view().center.longitude] });

map.mount(el, { language: 'ar', mode: pick ? 'pick' : 'view', label: 'Location' })
  .then(() => {
    if (pick) {
      map.onPicked((p) => { document.body.dataset.picked = `${p.lat},${p.lng}`; });
      map.startPicking();
      const button = document.createElement('button');
      button.id = 'set-here';
      button.textContent = 'Set location here';
      button.addEventListener('click', () => map.pickCentre());
      document.body.append(button);
    } else if (at) map.showLocation({ lat: at[0]!, lng: at[1]! });
    document.body.dataset.mapReady = 'true';
  })
  .catch((e: unknown) => { document.body.dataset.mapError = String(e); });
