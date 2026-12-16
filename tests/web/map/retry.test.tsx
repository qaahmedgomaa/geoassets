import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { UnsavedChangesProvider, useUnsavedChanges } from '../../../web/src/app/unsaved';
import { SmallMap } from '../../../web/src/components/SmallMap';
import { setLang } from '../../../web/src/i18n';
import type { AssetMap } from '../../../web/src/map/types';
import { fakeServer } from '../fakeServer';

// BUG-12 (Refs #74): C-33 error state, MSG-29. Some browsers (seen in Chrome 138) keep a failed map module for the
// life of the page, so "Try again" in place cannot load it again. "Try again" retries in place first; if that fails
// with a module-load error and the server answers, the page is reloaded — through the unsaved-changes guard (DLG-07),
// so a form with changes asks first. The real browser check is tests/e2e/specs/map-retry.spec.ts.
const fake = vi.hoisted(() => ({ fail: 0, reloads: 0 }));
class FakeMap implements AssetMap {
  mount() {
    return Promise.resolve();
  }
  showAssets() {}
  onAssetOpen() {}
  onViewChange() {}
  fitSaudiArabia() {}
  showLocation() {}
  startPicking() {}
  pickCentre() {}
  onPicked() {}
  destroy() {}
}
vi.mock('../../../web/src/map/loadMap', () => ({
  createAssetMap: () =>
    fake.fail-- > 0
      ? Promise.reject(new TypeError('Failed to fetch dynamically imported module: http://localhost/assets/ArcGisAssetMap-x.js'))
      : Promise.resolve(new FakeMap()),
}));
vi.mock('../../../web/src/lib/reloadPage', () => ({
  reloadPage: () => {
    fake.reloads += 1;
  },
}));

const MSG29 = 'The map could not be loaded. Try again, or use the list.';

function Form({ dirty }: { dirty: boolean }) {
  const { dialog } = useUnsavedChanges(dirty, () => {});
  return (
    <>
      {dialog}
      <SmallMap at={{ lat: 24.7, lng: 46.7 }} />
    </>
  );
}

function start({ dirty = false, health = 200 } = {}) {
  const s = fakeServer({ 'GET /api/health': () => [health, { status: health === 200 ? 'ok' : 'down' }] });
  const router = createMemoryRouter([{ path: '*', element: <UnsavedChangesProvider><Form dirty={dirty} /></UnsavedChangesProvider> }]);
  render(<RouterProvider router={router} />);
  return s;
}
const tryAgain = async () => act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try again' })));

beforeEach(async () => {
  await setLang('en');
  fake.fail = 0;
  fake.reloads = 0;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('BUG-12: map "Try again" after the map module failed', () => {
  test('the first failure alone never reloads the page', async () => {
    fake.fail = 1;
    const s = start();
    expect(await screen.findByText(MSG29)).toBeTruthy();
    await act(async () => new Promise((r) => setTimeout(r, 20)));
    expect(fake.reloads).toBe(0);
    expect(s.calls.some((c) => c.path === '/api/health')).toBe(false);
  });

  test('in-place retry works (newer browsers): the map loads, no reload', async () => {
    fake.fail = 1;
    start();
    await screen.findByText(MSG29);
    await tryAgain();
    await waitFor(() => expect(screen.queryByText(MSG29)).toBeNull());
    expect(fake.reloads).toBe(0);
  });

  test('in-place retry fails again with a module-load error and the server answers → the page is reloaded', async () => {
    fake.fail = 2;
    start();
    await screen.findByText(MSG29);
    await tryAgain();
    await waitFor(() => expect(fake.reloads).toBe(1));
  });

  test('server not reachable → no reload (the browser would show its offline page); the error state stays', async () => {
    fake.fail = 2;
    const s = start({ health: 503 });
    await screen.findByText(MSG29);
    await tryAgain();
    await waitFor(() => expect(s.calls.filter((c) => c.path === '/api/health')).toHaveLength(1));
    expect(await screen.findByText(MSG29)).toBeTruthy();
    expect(fake.reloads).toBe(0);
  });

  test('form with unsaved changes: DLG-07 asks first; Stay keeps the page, Discard reloads', async () => {
    fake.fail = 2;
    start({ dirty: true });
    await screen.findByText(MSG29);
    await tryAgain();
    expect(await screen.findByText('Discard unsaved changes?')).toBeTruthy();
    expect(fake.reloads).toBe(0);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Stay' })));
    expect(fake.reloads).toBe(0);
    expect(screen.getByText(MSG29)).toBeTruthy();

    fake.fail = 1;
    await tryAgain();
    await act(async () => fireEvent.click(await screen.findByRole('button', { name: 'Discard' })));
    expect(fake.reloads).toBe(1);
  });
});
