// The single map module (ADR-02): screens use only this interface and never import the map SDK.
export interface LatLng { lat: number; lng: number }
export interface ScreenPoint { x: number; y: number }

export type AssetStatusCode = 'GOOD' | 'NEEDS_MAINTENANCE' | 'OUT_OF_SERVICE';

export interface MapAsset {
  id: number;
  name: string;
  assetNumber: string;
  categoryName: string;
  status: AssetStatusCode;
  lat: number;
  lng: number;
}

export interface MountOptions {
  language: 'ar' | 'en';
  mode: 'view' | 'pick';
  label: string;                                // accessible name of the map surface (NFR-09)
  /** Names of the marker / cluster buttons (DR-45, D-88), in the screen's language. */
  names?: { status: Record<AssetStatusCode, string>; cluster: (count: number) => string };
}

export interface AssetMap {
  mount(el: HTMLElement, opts: MountOptions): Promise<void>;
  showAssets(items: MapAsset[]): void;         // T-22: markers by status colour + shape, clustered (REQ-MAP-02/03)
  /** A marker was chosen (click, tap, Enter); `at` = its position in the map element, px (T-23 popup, REQ-MAP-04). */
  onAssetOpen(cb: (id: number, at: ScreenPoint) => void): void;
  /** The view starts to move (pan, zoom, resize): an open popup closes (T-23). */
  onViewChange(cb: () => void): void;
  fitSaudiArabia(): void;                       // initial view (NFR-04)
  showLocation(p: LatLng): void;                // T-33: one pin, centred (small map on SCR-05, picker start)
  startPicking(initial?: LatLng): void;         // T-33: click / tap places, drag moves the pin, Enter = centre (DQ-04, DR-18)
  pickCentre(): void;                           // T-33: "Set location here" — the centre crosshair position (DR-18)
  onPicked(cb: (p: LatLng) => void): void;
  destroy(): void;
}
