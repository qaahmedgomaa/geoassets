import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { App } from '../../web/src/app/App';
import { setLang } from '../../web/src/i18n';
import { fakeServer, session } from './fakeServer';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// T-01 / T-08 / T-09: the whole app renders with router, i18n, session and frame.
test('App renders the frame and the skip link for a signed-in user', async () => {
  await setLang('ar');
  window.history.pushState({}, '', '/');
  fakeServer({ 'GET /api/auth/me': () => [200, session('ADMIN')] });
  render(<App />);
  expect(await screen.findByRole('main')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'تخطي إلى المحتوى' })).toBeTruthy();
});

test('BUG-10: the app name is equivalent in Arabic and English', async () => {
  window.history.pushState({}, '', '/');
  fakeServer({ 'GET /api/auth/me': () => [200, session('ADMIN')] });
  await setLang('en');
  render(<App />);
  // CR-05 (DGA layout): the name is shown twice, in the header and in the footer — both must follow the language.
  expect(await screen.findAllByText('GeoAssets — Geographic Asset Management')).toHaveLength(2);
  await act(async () => {
    await setLang('ar');
  });
  expect(screen.getAllByText('GeoAssets — إدارة الأصول الجغرافية')).toHaveLength(2);
});
