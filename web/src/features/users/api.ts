import { api } from '../../api/client';
import type { Role } from '../../app/session';

// F-02 calls (T-07 API, technical-spec 5.3). No delete (BR-19).
export interface UserItem {
  id: number;
  fullName: string;
  username: string;
  role: Role;
  isActive: boolean;
}

export interface UserInput {
  fullName: string;
  username: string;
  role: Role;
  password?: string;
}

export const usersApi = {
  list: (signal?: AbortSignal) => api.get<UserItem[]>('/api/users', { signal }),
  create: (u: UserInput) => api.post<UserItem>('/api/users', { fullName: u.fullName, username: u.username, role: u.role, password: u.password }),
  update: (id: number, u: UserInput, ownAccount: boolean) =>
    api.request<UserItem>('PATCH', `/api/users/${id}`, {
      body: { fullName: u.fullName, username: u.username, role: ownAccount ? undefined : u.role, newPassword: u.password || undefined },
    }),
  deactivate: (id: number) => api.post<UserItem>(`/api/users/${id}/deactivate`),
  reactivate: (id: number) => api.post<UserItem>(`/api/users/${id}/reactivate`),
};
