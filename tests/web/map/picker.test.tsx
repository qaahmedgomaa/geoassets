import { act, within, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { LocationPicker } from '../../../web/src/components/LocationPicker';
import { SmallMap } from '../../../web/src/components/SmallMap';
import { setLang } from '../../../web/src/i18n';
import type { AssetMap, LatLng, MountOptions } from '../../../web/src/map/types';

// T-33 (REQ-MAP-01, DQ-04, DR-18): the screen side of the location picker and the small map, with a fake map
// (the ArcGIS side is checked in a real browser: tests/e2e/specs/map-pick.spec.ts).
const fake = vi.hoisted(() => ({ fail: 0, maps: [] as unknown[] }));

class FakeMap implements AssetMap {
  mounted: MountOptions | null = null;
  started: LatLng | undefined | null = null;
  shown: LatLng | null = null;
  cb: ((p: LatLng) => void) | null = null;
  centre: LatLng = { lat: 24.7136, lng: 46.6753 };
  destroyed = false;
  mount(_el: HTMLElement, opts: MountOptions) {
    this.mounted = opts;
    return Promise.resolve();
  }
  showAssets() {}
  onAssetOpen() {}
  onViewChange() {}
  fitSaudiArabia() {}
  showLocation(p: LatLng) {
    this.shown = p;
  }
  startPicking(initial?: LatLng) {
    this.started = initial;
  }
  pickCentre() {
    this.cb?.(this.centre);
  }
  onPicked(cb: (p: LatLng) => void) {
    this.cb = cb;
  }
  destroy() {
    this.destroyed = true;
  }
}

vi.mock('../../../web/src/map/loadMap', () => ({
  createAssetMap: () => {
    if (fake.fail > 0) {
      fake.fail -= 1;
      return Promise.reject(new Error('no map'));
    }
    const m = new FakeMap();
    fake.maps.push(m);
    return Promise.resolve(m);
  },
}));
const last = () => fake.maps[fake.maps.length - 1] as FakeMap;

function Harness({ initial = null, error = null }: { initial?: LatLng | null; error?: 'MSG-06' | 'MSG-07' | null }) {
  const [p, setP] = useState<LatLng | null>(initial);
  return <LocationPicker value={p} onChange={setP} error={error ? { code: error } : null} />;
}

beforeEach(async () => {
  await setLang('en');
  fake.fail = 0;
  fake.maps = [];
});
afterEach(cleanup);

describe('C-37 LocationPicker', () => {
  test('empty: no coordinates; map in pick mode with its own name; picking starts without a location', async () => {
    render(<Harness />);
    expect(await screen.findByRole('button', { name: 'Set location here' })).toBeTruthy();
    await act(async () => {});
    expect(last().mounted).toMatchObject({ mode: 'pick', language: 'en' });
    expect(last().mounted?.label).toContain('Location');
    expect(last().started).toBeUndefined();
    expect(screen.getByRole('textbox', { name: 'Coordinates' }).textContent).toBe('—');
    expect(screen.getByText(/move the map with the arrow keys/)).toBeTruthy();
  });

  test('a pick on the map (click, drag or Enter) shows the coordinates with 6 decimals', async () => {
    render(<Harness />);
    await act(async () => {});
    await act(async () => last().cb?.({ lat: 21.4225, lng: 39.826206 }));
    expect(screen.getByRole('textbox', { name: 'Coordinates' }).textContent).toBe('21.422500, 39.826206');
  });

  test('"Set location here" takes the centre crosshair position (keyboard method, DR-18)', async () => {
    render(<Harness />);
    await act(async () => {});
    expect(document.querySelector('.crosshair')).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Set location here' })));
    expect(screen.getByRole('textbox', { name: 'Coordinates' }).textContent).toBe('24.713600, 46.675300');
  });

  test('edit: starts with the saved location', async () => {
    render(<Harness initial={{ lat: 24.5, lng: 46.5 }} />);
    await act(async () => {});
    expect(last().started).toEqual({ lat: 24.5, lng: 46.5 });
    expect(screen.getByRole('textbox', { name: 'Coordinates' }).textContent).toBe('24.500000, 46.500000');
  });

  test('MSG-07 / MSG-06 under the map, linked to it', async () => {
    render(<Harness error="MSG-06" />);
    await act(async () => {});
    expect(screen.getByText('The location must be inside Saudi Arabia.').id).toBe('loc-err');
    expect(document.querySelector('.map.pick')?.getAttribute('aria-describedby')).toBe('loc-hint loc-err');
    expect(document.querySelector('.map.pick')?.classList.contains('invalid')).toBe(true);
  });

  test('map cannot load: MSG-29 + Try again, "Set location here" disabled; Try again loads it', async () => {
    fake.fail = 1;
    render(<Harness />);
    expect(await screen.findByText('The map could not be loaded. Try again, or use the list.')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Set location here' }) as HTMLButtonElement).disabled).toBe(true);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try again' })));
    expect(screen.queryByText('The map could not be loaded. Try again, or use the list.')).toBeNull();
    expect((screen.getByRole('button', { name: 'Set location here' }) as HTMLButtonElement).disabled).toBe(false);
  });

  test('BUG-16: the location error is directly under the map and its hint (C-23, approved prototype), before "Set location here" and Coordinates', async () => {
    render(<Harness error="MSG-07" />);
    const err = await screen.findByText('Pick the location on the map.');
    const errEl = err.closest('#loc-err') as HTMLElement;
    expect(errEl).toBeTruthy();
    expect(document.getElementById('loc-hint')?.nextElementSibling).toBe(errEl);
    const setHere = screen.getByRole('button', { name: 'Set location here' });
    expect(errEl.compareDocumentPosition(setHere) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(errEl.compareDocumentPosition(document.getElementById('loc-coords')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  test('BUG-13: picker map error is the card in the map frame (DR-07), without "Use the list" or a red banner', async () => {
    fake.fail = 1;
    render(<Harness />);
    const msg = await screen.findByText('The map could not be loaded. Try again, or use the list.');
    const card = msg.closest('.overlay-msg') as HTMLElement;
    expect(card?.closest('.map.pick.map-failed')).toBeTruthy();
    expect(within(card).getByRole('button', { name: 'Try again' }).className).toBe('btn');
    expect(within(card).queryByRole('link')).toBeNull();
    expect(document.querySelector('.banner')).toBeNull();
  });

  test('leaving the screen destroys the map', async () => {
    const { unmount } = render(<Harness />);
    await act(async () => {});
    unmount();
    expect(last().destroyed).toBe(true);
  });

  test('Arabic: Arabic texts, map language ar', async () => {
    await setLang('ar');
    render(<Harness />);
    await act(async () => {});
    expect(screen.getByRole('button', { name: 'حدّد الموقع هنا' })).toBeTruthy();
    expect(last().mounted?.language).toBe('ar');
  });
});

describe('C-33 small map (SCR-05)', () => {
  test('one pin at the asset location, read-only (no picking), coordinates in the map name', async () => {
    render(<SmallMap at={{ lat: 24.7136, lng: 46.6753 }} />);
    await act(async () => {});
    expect(last().mounted).toMatchObject({ mode: 'view', label: 'Location: 24.713600, 46.675300' });
    expect(last().shown).toEqual({ lat: 24.7136, lng: 46.6753 });
    expect(last().started).toBeNull();
  });
});
