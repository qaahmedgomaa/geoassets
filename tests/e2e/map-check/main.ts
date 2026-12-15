// T-20 / T-33 check page (not part of the product): mounts the map module with the OSM basemap and no key.
// ?mode=pick → location picker (T-33): picked location in body[data-picked], "Set location here" button.
// ?at=lat,lng → small read-only map with one pin (T-33).
// ?markers=N → N status markers around Saudi cities, clustered (T-22); window.markerInfo() reads the layer view.
import '@arcgis/core/assets/esri/themes/light/main.css';
import { ArcGisAssetMap } from '../../../web/src/map/ArcGisAssetMap';
import { resolveBasemap } from '../../../web/src/map/basemap';

const params = new URLSearchParams(location.search);
const pick = params.get('mode') === 'pick';
const at = params.get('at')?.split(',').map(Number);
const markers = Number(params.get('markers') ?? 0);
const el = document.getElementById('map')!;
const map = new ArcGisAssetMap(resolveBasemap({ basemap: 'osm' }));
// Test hooks: zoom and centre of the view (read only).
const view = () => (map as unknown as { view: { zoom: number; center: { latitude: number; longitude: number } } }).view;
Object.assign(window, { mapZoom: () => view().zoom, mapCentre: () => [view().center.latitude, view().center.longitude] });
// T-22 hook: features in the layer and the clusters the view draws now (after it has finished updating).
type LayerViewLike = { updating: boolean; queryFeatureCount(): Promise<number>; queryAggregates(): Promise<{ features: { attributes: { cluster_count: number } }[] }> };
Object.assign(window, {
  markerInfo: async () => {
    const m = map as unknown as { view: { whenLayerView(l: unknown): Promise<LayerViewLike>; goTo(t: unknown): Promise<void> }; assets: unknown };
    const lv = await m.view.whenLayerView(m.assets);
    for (let i = 0; i < 200 && lv.updating; i++) await new Promise((r) => setTimeout(r, 100));
    const aggregates = (await lv.queryAggregates()).features.filter((a) => a.attributes.cluster_count > 1); // 1 = a lone marker
    return { features: await lv.queryFeatureCount(), clusters: aggregates.length,
      clustered: aggregates.reduce((n, a) => n + a.attributes.cluster_count, 0) };
  },
  mapGoTo: (lat: number, lng: number, zoom: number) =>
    (map as unknown as { view: { goTo(t: unknown, o: unknown): Promise<void> } }).view.goTo({ center: [lng, lat], zoom }, { animate: false }),
});

map.mount(el, {
  language: 'ar', mode: pick ? 'pick' : 'view', label: 'Location',
  names: { status: { GOOD: 'Good', NEEDS_MAINTENANCE: 'Needs maintenance', OUT_OF_SERVICE: 'Out of service' }, cluster: (n) => `${n} assets` },
})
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
    else if (markers > 0) {
      // Deterministic points around 6 cities (same every run).
      const cities = [[24.71, 46.68], [21.49, 39.19], [26.43, 50.09], [24.47, 39.61], [18.22, 42.51], [28.38, 36.57]];
      const statuses = ['GOOD', 'NEEDS_MAINTENANCE', 'OUT_OF_SERVICE'] as const;
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const items = Array.from({ length: markers }, (_, i) => {
        const [lat, lng] = cities[i % cities.length]!;
        return { id: i + 1, assetNumber: `GA-${String(i + 1).padStart(6, '0')}`, name: `Asset ${i + 1}`, categoryName: 'Test',
          status: statuses[i % 3]!, lat: lat! + (rnd() - 0.5) * 0.2, lng: lng! + (rnd() - 0.5) * 0.2 };
      });
      const t0 = performance.now();
      map.showAssets(items);
      map.onAssetOpen((id) => { document.body.dataset.opened = String(id); });
      document.body.dataset.showMs = String(Math.round(performance.now() - t0));
    }
    document.body.dataset.mapReady = 'true';
  })
  .catch((e: unknown) => { document.body.dataset.mapError = String(e); });
