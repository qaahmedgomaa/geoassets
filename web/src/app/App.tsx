import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import '../i18n';
import { LoadingState } from '../components/LoadingState';
import { ToastProvider } from '../components/Toast';
import { LoginPage } from '../features/auth/LoginPage';
import { AppFrame } from './AppFrame';
import { AppRoutes } from './routes';
import { SessionProvider, useSession } from './session';

// App shell (technical-spec 1.6): router, i18n, session, frame. Not signed in: every path shows SCR-01 at /login
// (FLOW-01); after logout the Back button finds no data (API responses are no-store, state is cleared).
function Shell() {
  const { state, logout } = useSession();
  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'anonymous') {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage sessionEnded={state.ended} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route
        path="*"
        element={
          <ToastProvider>
            <AppFrame user={state.user} onLogout={() => void logout()}>
              <AppRoutes user={state.user} />
            </AppFrame>
          </ToastProvider>
        }
      />
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Shell />
      </SessionProvider>
    </BrowserRouter>
  );
}
