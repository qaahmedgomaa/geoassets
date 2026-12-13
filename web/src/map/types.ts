// The single map module (ADR-02): screens use only this interface and never import the map SDK.
export interface LatLng { lat: number; lng: number }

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

export interface AssetMap {
  mount(el: HTMLElement, opts: { language: 'ar' | 'en'; mode: 'view' | 'pick' }): Promise<void>;
  showAssets(items: MapAsset[]): void;         // T-22: markers by status colour + shape, clustered (REQ-MAP-02/03)
  onAssetOpen(cb: (id: number) => void): void; // T-23: popup "View details" (REQ-MAP-04)
  fitSaudiArabia(): void;                       // initial view (NFR-04)
  startPicking(initial?: LatLng): void;         // T-33: location picker (DQ-04, DR-18)
  onPicked(cb: (p: LatLng) => void): void;
  destroy(): void;
}
