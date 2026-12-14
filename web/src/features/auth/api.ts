import { api } from '../../api/client';
import type { SessionResponse } from '../../api/types';

// F-01 calls (T-06 API).
export const authApi = {
  login: (username: string, password: string) =>
    api.post<SessionResponse>('/api/auth/login', { username, password }, { anonymous: true }),
  logout: () => api.post<void>('/api/auth/logout', undefined, { anonymous: true }), // 401 here is not "session ended"
  me: () => api.get<SessionResponse>('/api/auth/me', { anonymous: true }),
};
