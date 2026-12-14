import { BrowserRouter } from 'react-router';
import '../i18n';
import { AppFrame } from './AppFrame';
import { AppRoutes } from './routes';

// App shell (technical-spec 1.6): router, i18n, frame. The session provider and login screen come in T-09.
export function App() {
  return (
    <BrowserRouter>
      <AppFrame user={null}>
        <AppRoutes />
      </AppFrame>
    </BrowserRouter>
  );
}
