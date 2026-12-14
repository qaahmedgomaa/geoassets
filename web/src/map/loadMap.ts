// Creates the map for a screen (ADR-02): reads the basemap from GET /api/config (once per page load), then loads the
// map SDK on demand so screens without a map never download it (technical-spec 1.5, lazy-loaded map module).
import { api } from '../api/client';
import { resolveBasemap, type MapSettings } from './basemap';
import type { AssetMap } from './types';

interface ConfigResponse {
  map: MapSettings & { engine: string };
}

let config: Promise<ConfigResponse> | null = null;

export async function createAssetMap(): Promise<AssetMap> {
  config ??= api.get<ConfigResponse>('/api/config').catch((e: unknown) => {
    config = null;                                           // "Try again" asks again
    throw e;
  });
  const basemap = resolveBasemap((await config).map);
  const [{ ArcGisAssetMap }] = await Promise.all([
    import('./ArcGisAssetMap'),
    import('@arcgis/core/assets/esri/themes/light/main.css'),
  ]);
  return new ArcGisAssetMap(basemap);
}
