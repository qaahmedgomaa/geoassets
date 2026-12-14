import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { configureSession, setCsrfToken } from '../api/client';
import type { SessionResponse } from '../api/types';
import { authApi } from '../features/auth/api';

// Session in one React context (ADR-10). The server decides: idle timeout 30 min and deactivation end the session at
// the next request (ADR-05, DQ-06, DQ-07); the front end then shows SCR-01 with MSG-05.
export type Role = 'ADMIN' | 'VIEWER';

export interface SessionUser {
  id: number;
  fullName: string;
  role: Role;
}

export type SessionState =
  | { status: 'loading' }
  | { status: 'anonymous'; ended: boolean }
  | { status: 'signedIn'; user: SessionUser };

interface SessionApi {
  state: SessionState;
  signedIn: (session: SessionResponse) => void;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionApi | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: 'loading' });

  const signedIn = useCallback((session: SessionResponse) => {
    setCsrfToken(session.csrfToken);
    setState({ status: 'signedIn', user: { id: session.user.id, fullName: session.user.fullName, role: session.user.role } });
  }, []);

  useEffect(() => {
    configureSession({
      sessionEnded: () => {
        setCsrfToken(null);
        setState({ status: 'anonymous', ended: true });
      },
      refreshToken: async () => (await authApi.me()).csrfToken,
    });
    let active = true;
    authApi
      .me()
      .then((s) => active && signedIn(s))
      .catch(() => active && setState({ status: 'anonymous', ended: false })); // no session yet: plain login
    return () => {
      active = false;
    };
  }, [signedIn]);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* already ended on the server: the result is the same */
    }
    setCsrfToken(null);
    setState({ status: 'anonymous', ended: false });
  }, []);

  const value = useMemo(() => ({ state, signedIn, logout }), [state, signedIn, logout]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionApi {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession outside SessionProvider');
  return ctx;
}
