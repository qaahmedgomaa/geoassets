import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AppRoutes } from '../../../web/src/app/routes';
import type { SessionUser } from '../../../web/src/app/session';
import { ToastProvider } from '../../../web/src/components/Toast';
import { setLang } from '../../../web/src/i18n';
import { fakeServer } from '../fakeServer';

// T-19 SCR-05 + DLG-02 (REQ-AST-04, REQ-AST-06, BR-04). The small map is a fake (map module tested in T-33).
vi.mock('../../../web/src/map/loadMap', () => ({
  createAssetMap: () =>
    Promise.resolve({
      mount: () => Promise.resolve(),
      showLocation: () => {},
      destroy: () => {},
    }),
}));

const admin: SessionUser = { id: 1, fullName: 'Admin', role: 'ADMIN' };
const viewer: SessionUser = { id: 2, fullName: 'Viewer', role: 'VIEWER' };
const asset = {
  id: 7, assetNumber: 'GA-000007', name: 'Palm tree 7', category: { id: 1, nameAr: 'أشجار', nameEn: 'Trees' },
  status: 'NEEDS_MAINTENANCE', latitude: 24.7136, longitude: 46.6753, notes: 'Line 1\nLine 2', hasImage: true, imageVersion: '3fa9c1d2e4b5',
  registrationDate: '2026-11-30', updatedAt: '2026-12-14T08:00:00Z',
};
const notFound = (): [number, unknown] => [404, { error: { type: 'not_found', code: 'MSG-16', fields: [] } }];

function start(user: SessionUser, path: string, routes: Parameters<typeof fakeServer>[0], state?: unknown) {
  const s = fakeServer(routes);
  const router = createMemoryRouter(
    [{ path: '*', element: <ToastProvider><main id="main"><AppRoutes user={user} /></main></ToastProvider> }],
    { initialEntries: [state ? { pathname: path, state } : path] },
  );
  render(<RouterProvider router={router} />);
  return { s, router };
}
const click = async (el: HTMLElement) => {
  await act(async () => {
    fireEvent.click(el);
  });
};
const value = (label: string) => screen.getByText(label, { selector: 'dt' }).nextElementSibling as HTMLElement;

beforeEach(async () => {
  await setLang('en');
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SCR-05 asset details', () => {
  test('all data: number, name, category, status, coordinates, notes, DD/MM/YYYY, photo with alt', async () => {
    start(admin, '/assets/7', { 'GET /api/assets/7': () => [200, asset] });
    expect(await screen.findByRole('heading', { name: 'Palm tree 7' })).toBeTruthy();
    expect(value('Asset number').textContent).toBe('GA-000007');
    expect(value('Category').textContent).toBe('Trees');
    expect(value('Status').textContent).toContain('Needs maintenance');
    expect(value('Coordinates').textContent).toBe('24.713600, 46.675300');
    expect(value('Notes').textContent).toBe('Line 1\nLine 2');
    expect(value('Registration date').textContent).toBe('30/11/2026');
    const img = screen.getByRole('img', { name: 'Photo of Palm tree 7' });
    expect(img.getAttribute('src')).toBe('/api/assets/7/image?v=3fa9c1d2e4b5'); // #27: version of the photo, not of the record
    await waitFor(() => expect(document.title).toContain('Palm tree 7')); // set in an effect (same race as T-09's login test)
  });

  test('no image → "No image"; no notes → "—"', async () => {
    start(viewer, '/assets/7', { 'GET /api/assets/7': () => [200, { ...asset, hasImage: false, notes: null }] });
    await screen.findByRole('heading', { name: 'Palm tree 7' });
    expect(screen.getByText('No image')).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
    expect(value('Notes').textContent).toBe('—');
  });

  test('Admin sees Edit and Delete; Viewer sees neither', async () => {
    start(admin, '/assets/7', { 'GET /api/assets/7': () => [200, asset] });
    await screen.findByRole('heading', { name: 'Palm tree 7' });
    expect(screen.getAllByRole('link', { name: 'Edit' })[0]!.getAttribute('href')).toBe('/assets/7/edit');
    expect(screen.getAllByRole('button', { name: 'Delete' }).length).toBe(2); // title row (desktop) + bottom (phone)
    cleanup();
    start(viewer, '/assets/7', { 'GET /api/assets/7': () => [200, asset] });
    await screen.findByRole('heading', { name: 'Palm tree 7' });
    expect(screen.queryByRole('link', { name: 'Edit' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
  });

  test('"Back to assets" returns to the list with its filters (state from the list), else /assets', async () => {
    start(viewer, '/assets/7', { 'GET /api/assets/7': () => [200, asset] }, { back: '/assets?status=GOOD&page=2' });
    await screen.findByRole('heading', { name: 'Palm tree 7' });
    expect(screen.getByRole('link', { name: /Back to assets/ }).getAttribute('href')).toBe('/assets?status=GOOD&page=2');
    cleanup();
    start(viewer, '/assets/7', { 'GET /api/assets/7': () => [200, asset] });
    await screen.findByRole('heading', { name: 'Palm tree 7' });
    expect(screen.getByRole('link', { name: /Back to assets/ }).getAttribute('href')).toBe('/assets');
  });

  test('archived or unknown id → MSG-16 page; text id → MSG-40', async () => {
    start(viewer, '/assets/99', { 'GET /api/assets/99': notFound });
    expect(await screen.findByRole('heading', { name: 'Asset not found.' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back to assets' }).getAttribute('href')).toBe('/assets');
    cleanup();
    start(viewer, '/assets/abc', {});
    expect(await screen.findByRole('heading', { name: 'Page not found.' })).toBeTruthy();
  });

  test('other load error → MSG-28 + Try again', async () => {
    let n = 0;
    start(viewer, '/assets/7', { 'GET /api/assets/7': () => (++n === 1 ? [500, {}] : [200, asset]) });
    expect(await screen.findByText('Something went wrong. Try again.')).toBeTruthy();
    await click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Palm tree 7' })).toBeTruthy();
  });
});

describe('DLG-02 delete asset', () => {
  test('confirm text MSG-11, focus on Cancel; Cancel keeps the asset', async () => {
    const { s } = start(admin, '/assets/7', { 'GET /api/assets/7': () => [200, asset] });
    await screen.findByRole('heading', { name: 'Palm tree 7' });
    await click(screen.getAllByRole('button', { name: 'Delete' })[0]!);
    const dialog = screen.getByRole('dialog', { name: 'Delete asset' });
    // BUG-06 (#67): number and name are isolated for direction (FSI … PDI, design-system rule 6).
    expect(dialog.textContent).toContain('Delete asset \u2068GA-000007\u2069 – \u2068Palm tree 7\u2069? It will no longer appear in the list, map or dashboard.');
    expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: 'Cancel' }));
    await click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(s.calls.some((c) => c.method === 'DELETE')).toBe(false);
  });

  test('Delete → DELETE /api/assets/7, toast MSG-12, back to the list with its filters', async () => {
    const { s, router } = start(
      admin, '/assets/7',
      { 'GET /api/assets/7': () => [200, asset], 'DELETE /api/assets/7': () => [204], 'GET /api/assets?q=palm': () => [200, { items: [], page: 1, pageSize: 20, total: 0, totalPages: 0 }], 'GET /api/categories': () => [200, []] },
      { back: '/assets?q=palm' },
    );
    await screen.findByRole('heading', { name: 'Palm tree 7' });
    await click(screen.getAllByRole('button', { name: 'Delete' })[0]!);
    await click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    expect(s.calls.some((c) => c.method === 'DELETE' && c.path === '/api/assets/7')).toBe(true);
    expect(router.state.location.pathname + router.state.location.search).toBe('/assets?q=palm');
    expect(screen.getByText('Asset deleted.')).toBeTruthy();
  });

  test('already deleted by someone else → MSG-16 in the dialog', async () => {
    start(admin, '/assets/7', { 'GET /api/assets/7': () => [200, asset], 'DELETE /api/assets/7': notFound });
    await screen.findByRole('heading', { name: 'Palm tree 7' });
    await click(screen.getAllByRole('button', { name: 'Delete' })[0]!);
    await click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    expect(within(screen.getByRole('dialog')).getByText('Asset not found.')).toBeTruthy();
  });
});
