import { api } from '../../api/client';
import type { AssetStatus } from '../../components/StatusBadge';

// F-09 (technical-spec 5.8).
export interface DashboardDto {
  total: number;
  byStatus: Record<AssetStatus, number>;
  byCategory: { id: number; nameAr: string; nameEn: string; count: number }[];
}

export const dashboardApi = {
  get: (signal?: AbortSignal) => api.get<DashboardDto>('/api/dashboard', { signal }),
};
