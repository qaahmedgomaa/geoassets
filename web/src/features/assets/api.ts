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
  registrationDate: string;
  updatedAt: string;
}

export const assetsApi = {
  get: (id: number, signal?: AbortSignal) => api.get<AssetDetails>(`/api/assets/${id}`, { signal }),
  remove: (id: number) => api.delete<void>(`/api/assets/${id}`),
  /** Full image; the version stops a cached old image after an edit. */
  imageUrl: (a: AssetDetails) => `/api/assets/${a.id}/image?v=${encodeURIComponent(a.updatedAt)}`,
  list: (query: string, signal?: AbortSignal) => api.get<AssetPage>(`/api/assets${query}`, { signal }),
  categories: (signal?: AbortSignal) => api.get<CategoryRef[]>('/api/categories', { signal }),
};
