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

export const assetsApi = {
  get: (id: number, signal?: AbortSignal) => api.get<AssetDetails>(`/api/assets/${id}`, { signal }),
  remove: (id: number) => api.delete<void>(`/api/assets/${id}`),
  /** Full image. The version is part of the URL: a replaced photo gets a new URL, so a cached old one is never shown (#27). */
  imageUrl: (a: AssetDetails) => `/api/assets/${a.id}/image?v=${a.imageVersion ?? ''}`,
  thumbnailUrl: (a: Pick<AssetDetails, 'id' | 'imageVersion'>) => `/api/assets/${a.id}/thumbnail?v=${a.imageVersion ?? ''}`,
  list: (query: string, signal?: AbortSignal) => api.get<AssetPage>(`/api/assets${query}`, { signal }),
  categories: (signal?: AbortSignal) => api.get<CategoryRef[]>('/api/categories', { signal }),
};
