import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AppRoutes } from '../../../web/src/app/routes';
import type { SessionUser } from '../../../web/src/app/session';
import { ToastProvider } from '../../../web/src/components/Toast';
import { setLang } from '../../../web/src/i18n';
import type { AssetMap, MapAsset, MountOptions, ScreenPoint } from '../../../web/src/map/types';
import { fakeServer } from '../fakeServer';

// T-22 / T-23 SCR-04 Map view (REQ-MAP-02 … -05, NFR-04, DR-06): the screen side with a fake map; markers and clusters
// in a real browser: tests/e2e/specs/map-markers.spec.ts.
const fake = vi.hoisted(() => ({
  fail: 0,
  shown: [] as MapAsset[][],
  mounted: null as MountOptions | null,
  open: null as ((id: number, at: ScreenPoint) => void) | null,
  move: null as (() => void) | null,
  maps: [] as object[],
  shownBy: [] as object[],
}));
class FakeMap implements AssetMap {
  mount(_el: HTMLElement, o: MountOptions) {
    fake.mounted = o;
    fake.maps.push(this);
    return Promise.resolve();
  }
  showAssets(items: MapAsset[]) {
    fake.shown.push(items);
    fake.shownBy.push(this);
  }
  onAssetOpen(cb: (id: number, at: ScreenPoint) => void) {
    fake.open = cb;
  }
  onViewChange(cb: () => void) {
    fake.move = cb;
  }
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
const admin: SessionUser = { id: 1, fullName: 'Admin', role: 'ADMIN' };
const cats = [{ id: 1, nameAr: 'أشجار', nameEn: 'Trees' }];
const data = {
  total: 2,
  items: [
    { id: 7, n: 'GA-000007', name: 'Palm 7', c: 1, s: 'GOOD', lat: 24.7, lng: 46.6, img: 'a1b2c3d4e5f6' },
    { id: 8, n: 'GA-000008', name: 'Lamp 8', c: 1, s: 'OUT_OF_SERVICE', lat: 21.5, lng: 39.2 },
  ],
};

function start(path: string, routes: Parameters<typeof fakeServer>[0], user: SessionUser = viewer) {
  const s = fakeServer({ 'GET /api/categories': () => [200, cats], ...routes });
  const router = createMemoryRouter([{ path: '*', element: <ToastProvider><main id="main"><AppRoutes user={user} /></main></ToastProvider> }], {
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
  fake.open = null;
  fake.move = null;
  fake.maps = [];
  fake.shownBy = [];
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
    expect(fake.mounted?.names?.cluster(1234)).toBe('Assets: 1234');
    expect(screen.getByText('Assets: 2')).toBeTruthy();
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
      within(document.querySelector('.map-overlay') as HTMLElement).getByRole('button', { name: 'Clear filters' }).click();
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

  test('BUG-13: map error as the prototype (DR-07): card in the map frame, two equal buttons, no banner, count or legend', async () => {
    fake.fail = 1;
    start('/assets/map?q=x', { 'GET /api/map/assets?q=x': () => [200, data] });
    const msg = await screen.findByText('The map could not be loaded. Try again, or use the list.');
    const card = msg.closest('.overlay-msg');
    expect(card).toBeTruthy();
    expect(card!.closest('.map.full.map-failed')).toBeTruthy();                 // inside the map frame, full size
    const retry = within(card as HTMLElement).getByRole('button', { name: 'Try again' });
    const list = within(card as HTMLElement).getByRole('link', { name: 'Use the list' });
    expect(retry.className).toBe('btn');                                         // two equal (secondary) buttons
    expect(list.className).toBe('btn');
    expect(list.getAttribute('href')).toBe('/assets?q=x');
    expect(document.querySelector('main .banner')).toBeNull();                   // not the red C-28 banner
    expect(screen.queryByText('Assets: 2')).toBeNull();
    expect(document.querySelector('.legend')).toBeNull();
  });

  test('BUG-07: after a language switch the new map gets the markers too (not only the first map)', async () => {
    start('/assets/map', { 'GET /api/map/assets': () => [200, data] });
    await waitFor(() => expect(fake.shownBy).toContain(fake.maps[0]));
    await act(async () => {
      await setLang('ar');
    });
    await waitFor(() => expect(fake.maps).toHaveLength(2));
    await waitFor(() => expect(fake.shownBy).toContain(fake.maps[1]));
    expect(fake.mounted?.language).toBe('ar');
  });

  test('map data error → MSG-28 with Try again', async () => {
    start('/assets/map', { 'GET /api/map/assets': () => [500] });
    expect(await screen.findByText('Something went wrong. Try again.')).toBeTruthy();
  });

  test('count line in Arabic is count-neutral (DC-05)', async () => {
    await setLang('ar');
    start('/assets/map', { 'GET /api/map/assets': () => [200, data] });
    expect(await screen.findByText('عدد الأصول: 2')).toBeTruthy();
    expect(fake.mounted?.names?.cluster(11)).toBe('عدد الأصول: 11');
  });

  // T-23 (Refs #38)
  test('legend row above the map with the three statuses (REQ-MAP-03 AC1, DR-06)', async () => {
    start('/assets/map', { 'GET /api/map/assets': () => [200, data] });
    const legend = await screen.findByRole('group', { name: 'Status legend' });
    expect(within(legend).getByText('Good')).toBeTruthy();
    expect(within(legend).getByText('Needs maintenance')).toBeTruthy();
    expect(within(legend).getByText('Out of service')).toBeTruthy();
    const map = document.querySelector('.map.full') as HTMLElement;
    expect(legend.compareDocumentPosition(map) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();   // not over the map
    expect(map.contains(legend)).toBe(false);
  });

  test('same filter bar as the list: values from the URL; Apply stays on the map (REQ-MAP-05)', async () => {
    const { router } = start('/assets/map?q=palm', {
      'GET /api/map/assets?q=palm': () => [200, data],
      'GET /api/map/assets?q=palm&status=GOOD': () => [200, data],
    });
    const search = (await screen.findByLabelText('Search by asset name or number')) as HTMLInputElement;
    expect(search.value).toBe('palm');
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'GOOD' } });
    await act(async () => {
      screen.getByRole('button', { name: 'Apply' }).click();
    });
    expect(router.state.location.pathname + router.state.location.search).toBe('/assets/map?q=palm&status=GOOD');
  });

  test.each([
    ['Viewer', viewer],
    ['Admin', admin],
  ])('popup for %s: number, name, category, status, thumbnail, View details; no Edit / Delete (REQ-MAP-04)', async (_n, user) => {
    start('/assets/map?q=p', { 'GET /api/map/assets?q=p': () => [200, data] }, user);
    await waitFor(() => expect(fake.open).not.toBeNull());
    act(() => fake.open!(7, { x: 120, y: 80 }));
    const popup = screen.getByRole('dialog', { name: 'GA-000007' });
    expect(within(popup).getByText('GA-000007')).toBeTruthy();
    expect(within(popup).getByText('Palm 7')).toBeTruthy();
    expect(within(popup).getByText('Trees')).toBeTruthy();
    expect(within(popup).getByText('Good')).toBeTruthy();
    const img = within(popup).getByRole('img', { name: 'Photo of Palm 7' }) as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('/api/assets/7/thumbnail?v=a1b2c3d4e5f6');   // URL changes with the photo (D-84)
    const link = within(popup).getByRole('link', { name: 'View details' });
    expect(link.getAttribute('href')).toBe('/assets/7');
    expect(within(popup).queryByRole('button', { name: /edit|delete/i })).toBeNull();
    expect(within(popup).queryByRole('link', { name: /edit|delete/i })).toBeNull();
    expect(document.activeElement).toBe(popup);                                       // keyboard users continue in it
  });

  test('popup without a photo shows MSG-31; View details keeps the map with its filters for Back', async () => {
    const { router } = start('/assets/map?q=p', {
      'GET /api/map/assets?q=p': () => [200, data],
      'GET /api/assets/8': () => [200, { id: 8 }],
    });
    await waitFor(() => expect(fake.open).not.toBeNull());
    act(() => fake.open!(8, { x: 10, y: 10 }));
    const popup = screen.getByRole('dialog', { name: 'GA-000008' });
    expect(within(popup).getByText('No image')).toBeTruthy();
    expect(within(popup).queryByRole('img')).toBeNull();
    await act(async () => {
      within(popup).getByRole('link', { name: 'View details' }).click();
    });
    expect(router.state.location.pathname).toBe('/assets/8');
    expect(router.state.location.state).toEqual({ back: '/assets/map?q=p' });
  });

  test('popup closes: same marker again, Escape (focus back to the marker), or the map moves', async () => {
    start('/assets/map', { 'GET /api/map/assets': () => [200, data] });
    await waitFor(() => expect(fake.open).not.toBeNull());
    const marker = document.createElement('button');
    document.body.append(marker);
    marker.focus();
    act(() => fake.open!(7, { x: 1, y: 1 }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    act(() => fake.open!(7, { x: 1, y: 1 }));
    expect(screen.queryByRole('dialog')).toBeNull();

    marker.focus();
    act(() => fake.open!(8, { x: 1, y: 1 }));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(marker);

    act(() => fake.open!(7, { x: 1, y: 1 }));
    act(() => fake.move!());
    expect(screen.queryByRole('dialog')).toBeNull();
    marker.remove();
  });
});
