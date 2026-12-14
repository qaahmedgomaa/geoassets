import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { AppFrame } from '../../../web/src/app/AppFrame';
import { AppRoutes } from '../../../web/src/app/routes';
import type { SessionUser } from '../../../web/src/app/session';
import { ToastProvider } from '../../../web/src/components/Toast';
import { STORAGE_KEY, setLang } from '../../../web/src/i18n';

// T-08 done-when: the app frame renders in Arabic (RTL) and English (LTR). Also NFR-09 one menu, BR-12 hidden items,
// DR-29 drawer focus, DR-51 / P-10 unknown page -> MSG-40.
const admin: SessionUser = { id: 1, fullName: 'مدير النظام', role: 'ADMIN' };
const viewer: SessionUser = { id: 2, fullName: 'Viewer One', role: 'VIEWER' };

function renderFrame(user: SessionUser, path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AppFrame user={user} onLogout={() => {}}>
          <AppRoutes user={user} />
        </AppFrame>
      </ToastProvider>
    </MemoryRouter>,
  );
}

beforeEach(async () => {
  localStorage.clear();
  await setLang('ar');
});
afterEach(cleanup);

describe('app frame', () => {
  test('Arabic is the default: html lang=ar dir=rtl, Arabic menu', () => {
    renderFrame(admin);
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByRole('link', { name: 'لوحة المؤشرات' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'English' })[0]?.getAttribute('lang')).toBe('en');
  });

  test('switching to English re-renders LTR and is remembered on the device', async () => {
    renderFrame(admin);
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: 'English' })[0]!);
    });
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('en');
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'العربية' })[0]?.getAttribute('lang')).toBe('ar');
  });

  test('Admin sees all six menu items; the current page is marked', async () => {
    await setLang('en');
    renderFrame(admin);
    const nav = screen.getByRole('navigation', { name: 'Menu' });
    const links = [...nav.querySelectorAll('a')].map((a) => a.textContent);
    expect(links).toEqual(['Dashboard', 'Asset list', 'Map', 'Add asset', 'Categories', 'Users']);
    expect(screen.getByRole('link', { name: 'Dashboard' }).getAttribute('aria-current')).toBe('page');
  });

  test('Viewer does not see Add asset and Users (BR-12)', async () => {
    await setLang('en');
    renderFrame(viewer);
    expect(screen.queryByRole('link', { name: 'Add asset' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Users' })).toBeNull();
    expect(screen.getAllByText('Viewer One')).toHaveLength(2); // top bar + drawer
  });

  test('drawer: opening moves focus to close; Esc closes and focus returns to the menu button (DR-29)', async () => {
    await setLang('en');
    renderFrame(admin);
    const menu = screen.getByRole('button', { name: 'Menu' });
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    act(() => menu.click());
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close menu' }));
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menu);
  });

  test('drawer: a menu choice or the backdrop closes it', async () => {
    await setLang('en');
    renderFrame(admin);
    const menu = screen.getByRole('button', { name: 'Menu' });
    act(() => menu.click());
    act(() => screen.getByRole('link', { name: 'Categories' }).click());
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(screen.getByRole('heading', { name: 'Categories' })).toBeTruthy(); // SCR-07 (T-12)
    act(() => menu.click());
    act(() => {
      fireEvent.click(document.querySelector('.backdrop')!);
    });
    expect(menu.getAttribute('aria-expanded')).toBe('false');
  });

  test('unknown page shows MSG-40 with a way back to the dashboard (P-10)', async () => {
    await setLang('en');
    renderFrame(admin, '/no-such-page');
    expect(screen.getByRole('heading', { name: 'Page not found.' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back to dashboard' }).getAttribute('href')).toBe('/');
    expect(document.title).toBe('Page not found. — GeoAssets');
  });

  test('user names are text, never HTML', async () => {
    renderFrame({ id: 1, fullName: '<img src=x onerror=alert(1)>', role: 'ADMIN' });
    expect(document.querySelector('img')).toBeNull();
  });
});
