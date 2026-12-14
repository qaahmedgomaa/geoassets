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

export const assetsApi = {
  list: (query: string, signal?: AbortSignal) => api.get<AssetPage>(`/api/assets${query}`, { signal }),
  categories: (signal?: AbortSignal) => api.get<CategoryRef[]>('/api/categories', { signal }),
};
