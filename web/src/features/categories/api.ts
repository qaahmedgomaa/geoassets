import { api } from '../../api/client';

// F-03 calls (T-11 API, technical-spec 5.4).
export interface CategoryItem {
  id: number;
  nameAr: string;
  nameEn: string;
}

export const categoriesApi = {
  list: (signal?: AbortSignal) => api.get<CategoryItem[]>('/api/categories', { signal }),
  create: (nameAr: string, nameEn: string) => api.post<CategoryItem>('/api/categories', { nameAr, nameEn }),
  rename: (id: number, nameAr: string, nameEn: string) => api.put<CategoryItem>(`/api/categories/${id}`, { nameAr, nameEn }),
  remove: (id: number) => api.delete<void>(`/api/categories/${id}`),
};
