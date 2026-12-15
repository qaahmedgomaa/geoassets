import { api } from '../../api/client';
import type { AssetStatus } from '../../components/StatusBadge';

// F-07 list (technical-spec 5.6).
export interface CategoryRef {
  id: number;
  nameAr: string;
  nameEn: string;
}

export interface AssetListItem {
  id: number;
  assetNumber: string;
  name: string;
  category: CategoryRef;
  status: AssetStatus;
  registrationDate: string;
}

export interface AssetPage {
  items: AssetListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface AssetDetails {
  id: number;
  assetNumber: string;
  name: string;
  category: CategoryRef;
  status: AssetStatus;
  latitude: number;
  longitude: number;
  notes: string | null;
  hasImage: boolean;
  /** Changes when the photo is replaced (#27); absent without a photo (the API leaves out nulls). */
  imageVersion?: string;
  registrationDate: string;
  updatedAt: string;
}

/** POST / PUT body (technical-spec 5.x): the server decides every rule; confirmNearby after DLG-01 (BR-09). */
export interface AssetInput {
  name: string;
  categoryId: number;
  status: AssetStatus;
  latitude: number;
  longitude: number;
  notes: string | null;
  imageUploadId?: string;
  removeImage?: boolean;
  confirmNearby?: boolean;
}

/** 409 nearby (BR-07, BR-08, BR-21): the assets of the same category within 10 m. */
export interface NearbyHit {
  id: number;
  assetNumber: string;
  name: string;
  distanceM: number;
}

/** GET /api/map/assets (technical-spec 5.7): compact markers; c = category id, s = status. */
export interface MapData {
  total: number;
  items: { id: number; n: string; name: string; c: number; s: AssetStatus; lat: number; lng: number; img?: string }[];   // img = image version (D-84), absent = no photo
}

export const assetsApi = {
  map: (query: string, signal?: AbortSignal) => api.get<MapData>(`/api/map/assets${query}`, { signal }),
  create: (input: AssetInput) => api.post<AssetDetails>('/api/assets', input),
  update: (id: number, input: AssetInput) => api.put<AssetDetails>(`/api/assets/${id}`, input),
  /** F-05: validated and re-encoded by the server, kept 1 h until an asset is saved with it. */
  upload: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<{ uploadId: string }>('/api/uploads/images', form);
  },
  get: (id: number, signal?: AbortSignal) => api.get<AssetDetails>(`/api/assets/${id}`, { signal }),
  remove: (id: number) => api.delete<void>(`/api/assets/${id}`),
  /** Full image. The version is part of the URL: a replaced photo gets a new URL, so a cached old one is never shown (#27). */
  imageUrl: (a: AssetDetails) => `/api/assets/${a.id}/image?v=${a.imageVersion ?? ''}`,
  thumbnailUrl: (a: Pick<AssetDetails, 'id' | 'imageVersion'>) => `/api/assets/${a.id}/thumbnail?v=${a.imageVersion ?? ''}`,
  list: (query: string, signal?: AbortSignal) => api.get<AssetPage>(`/api/assets${query}`, { signal }),
  categories: (signal?: AbortSignal) => api.get<CategoryRef[]>('/api/categories', { signal }),
};
