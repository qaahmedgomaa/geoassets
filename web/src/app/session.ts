// The signed-in user as the frame needs it (GET /api/auth/me, T-06). The session context itself comes in T-09.
export type Role = 'ADMIN' | 'VIEWER';

export interface SessionUser {
  fullName: string;
  role: Role;
}
