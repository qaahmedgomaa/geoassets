import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AppRoutes } from '../../../web/src/app/routes';
import type { SessionUser } from '../../../web/src/app/session';
import { ToastProvider } from '../../../web/src/components/Toast';
import { setLang } from '../../../web/src/i18n';
import type { AssetMap, MapAsset, MountOptions } from '../../../web/src/map/types';
import { fakeServer } from '../fakeServer';

// T-22 SCR-04 Map view (REQ-MAP-02, -03, -05, NFR-04): the screen side with a fake map; markers and clusters in a
// real browser: tests/e2e/specs/map-markers.spec.ts.
const fake = vi.hoisted(() => ({ fail: 0, shown: [] as MapAsset[][], mounted: null as MountOptions | null }));
class FakeMap implements AssetMap {
  mount(_el: HTMLElement, o: MountOptions) {
    fake.mounted = o;
    return Promise.resolve();
  }
  showAssets(items: MapAsset[]) {
    fake.shown.push(items);
  }
  onAssetOpen() {}
  fitSaudiArabia() {}
  showLocation() {}
  startPicking() {}
  pickCentre() {}
  onPicked() {}
  destroy() {}
}
vi.mock('../../../web/src/map/loadMap', () => ({
  createAssetMap: () => (fake.fail-- > 0 ? Promise.reject(new Error('no map')) : Promise.resolve(new FakeMap())),
}));

const viewer: SessionUser = { id: 2, fullName: 'Viewer', role: 'VIEWER' };
const cats = [{ id: 1, nameAr: 'أشجار', nameEn: 'Trees' }];
const data = {
  total: 2,
  items: [
    { id: 7, n: 'GA-000007', name: 'Palm 7', c: 1, s: 'GOOD', lat: 24.7, lng: 46.6, img: true },
    { id: 8, n: 'GA-000008', name: 'Lamp 8', c: 1, s: 'OUT_OF_SERVICE', lat: 21.5, lng: 39.2, img: false },
  ],
};

function start(path: string, routes: Parameters<typeof fakeServer>[0]) {
  const s = fakeServer({ 'GET /api/categories': () => [200, cats], ...routes });
  const router = createMemoryRouter([{ path: '*', element: <ToastProvider><main id="main"><AppRoutes user={viewer} /></main></ToastProvider> }], {
    initialEntries: [path],
  });
  render(<RouterProvider router={router} />);
  return { s, router };
}

beforeEach(async () => {
  await setLang('en');
  fake.fail = 0;
  fake.shown = [];
  fake.mounted = null;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SCR-04 map view', () => {
  test('loads the map data with the URL filters and shows every asset as a marker (category in the UI language)', async () => {
    const { s } = start('/assets/map?q=palm&status=GOOD', { 'GET /api/map/assets?q=palm&status=GOOD': () => [200, data] });
    expect(await screen.findByRole('heading', { name: 'Assets' })).toBeTruthy();
    await waitFor(() => expect(fake.shown).toHaveLength(1));
    expect(fake.shown[0]).toEqual([
      { id: 7, assetNumber: 'GA-000007', name: 'Palm 7', categoryName: 'Trees', status: 'GOOD', lat: 24.7, lng: 46.6 },
      { id: 8, assetNumber: 'GA-000008', name: 'Lamp 8', categoryName: 'Trees', status: 'OUT_OF_SERVICE', lat: 21.5, lng: 39.2 },
    ]);
    expect(s.calls.some((c) => c.path === '/api/map/assets?q=palm&status=GOOD')).toBe(true);
    expect(fake.mounted).toMatchObject({ mode: 'view', language: 'en' });
    // Names of the marker / cluster buttons (DR-45, D-88).
    expect(fake.mounted?.names?.status).toEqual({ GOOD: 'Good', NEEDS_MAINTENANCE: 'Needs maintenance', OUT_OF_SERVICE: 'Out of service' });
    expect(fake.mounted?.names?.cluster(1234)).toBe('1234 assets');
    expect(screen.getByText('2 assets')).toBeTruthy();
    // View switch: Map is current; List keeps the filters.
    expect(screen.getByRole('link', { name: 'List' }).getAttribute('href')).toBe('/assets?q=palm&status=GOOD');
    expect(screen.getByRole('link', { name: 'Map' }).getAttribute('aria-current')).toBe('page');
  });

  test('no assets at all → MSG-13 over the map of Saudi Arabia', async () => {
    start('/assets/map', { 'GET /api/map/assets': () => [200, { total: 0, items: [] }] });
    expect(await screen.findByText('No assets yet.')).toBeTruthy();
    await waitFor(() => expect(fake.shown).toEqual([[]]));
  });

  test('no results for the filters → MSG-14 with Clear filters', async () => {
    const { router } = start('/assets/map?status=GOOD', { 'GET /api/map/assets?status=GOOD': () => [200, { total: 0, items: [] }] });
    expect(await screen.findByText('No results. Change the search or clear the filters.')).toBeTruthy();
    await act(async () => {
      screen.getByRole('button', { name: 'Clear filters' }).click();
    });
    expect(router.state.location.pathname + router.state.location.search).toBe('/assets/map');
  });

  test('map could not load → MSG-29, Try again and "Use the list" (DR-15)', async () => {
    fake.fail = 1;
    start('/assets/map?q=x', { 'GET /api/map/assets?q=x': () => [200, data] });
    expect(await screen.findByText('The map could not be loaded. Try again, or use the list.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Use the list' }).getAttribute('href')).toBe('/assets?q=x');
  });

  test('map data error → MSG-28 with Try again', async () => {
    start('/assets/map', { 'GET /api/map/assets': () => [500] });
    expect(await screen.findByText('Something went wrong. Try again.')).toBeTruthy();
  });
});
