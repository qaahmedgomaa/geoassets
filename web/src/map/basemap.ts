// Basemap settings (ADR-02, D-61, NFR-10). Comes from GET /api/config (T-08); never contains an API key in a package.
export interface MapSettings {
  basemap: string;          // 'osm' (demo default, P-13) or 'custom' (organization tile service, by configuration)
  tileUrl?: string;         // required when basemap = 'custom'; template with {level}, {col}, {row}
  attribution?: string;     // required when basemap = 'custom'
}

export interface TileBasemap {
  urlTemplate: string;
  attribution: string;
}

export const OSM_TILE_URL = 'https://tile.openstreetmap.org/{level}/{col}/{row}.png';
export const OSM_ATTRIBUTION = '© OpenStreetMap contributors';

export class MapConfigError extends Error {}

/** Turns the map settings into one tile basemap; unknown or incomplete settings are an error (TC-18). */
export function resolveBasemap(settings: MapSettings): TileBasemap {
  switch (settings.basemap) {
    case 'osm':
      return { urlTemplate: OSM_TILE_URL, attribution: OSM_ATTRIBUTION };
    case 'custom': {
      const { tileUrl, attribution } = settings;
      if (!tileUrl?.startsWith('https://') || !tileUrl.includes('{level}')) {
        throw new MapConfigError('Map:TileUrl must be an https URL template with {level}, {col} and {row}');
      }
      if (!attribution?.trim()) throw new MapConfigError('Map:Attribution is required for a tile basemap');
      return { urlTemplate: tileUrl, attribution };
    }
    default:
      throw new MapConfigError(`Unknown Map:Basemap value "${settings.basemap}"`);
  }
}
