import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, Link, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AppRoutes } from '../../../web/src/app/routes';
import type { SessionUser } from '../../../web/src/app/session';
import { UnsavedChangesProvider } from '../../../web/src/app/unsaved';
import { LanguageSwitch } from '../../../web/src/components/LanguageSwitch';
import { ToastProvider } from '../../../web/src/components/Toast';
import { i18n, setLang } from '../../../web/src/i18n';
import type { AssetMap, LatLng, MountOptions } from '../../../web/src/map/types';
import { fakeServer } from '../fakeServer';

// T-21 SCR-06 asset form + DLG-01 nearby + DLG-07 unsaved changes (REQ-AST-01, -02, -05, -07, REQ-MAP-01, REQ-MAP-06,
// DQ-05, DQ-09, BR-09, BR-21, DR-10, DR-15). The map is a fake: "Set location here" picks its centre.
const fake = vi.hoisted(() => ({ centre: { lat: 24.7136, lng: 46.6753 }, fail: 0 }));
class FakeMap implements AssetMap {
  cb: ((p: LatLng) => void) | null = null;
  mount(_el: HTMLElement, _o: MountOptions) {
    return Promise.resolve();
  }
  showAssets() {}
  onAssetOpen() {}
  onViewChange() {}
  fitSaudiArabia() {}
  showLocation() {}
  startPicking() {}
  pickCentre() {
    this.cb?.(fake.centre);
  }
  onPicked(cb: (p: LatLng) => void) {
    this.cb = cb;
  }
  destroy() {}
}
vi.mock('../../../web/src/map/loadMap', () => ({
  createAssetMap: () => (fake.fail-- > 0 ? Promise.reject(new Error('no map')) : Promise.resolve(new FakeMap())),
}));

const admin: SessionUser = { id: 1, fullName: 'Admin', role: 'ADMIN' };
const viewer: SessionUser = { id: 2, fullName: 'Viewer', role: 'VIEWER' };
const cats = [
  { id: 1, nameAr: 'أشجار', nameEn: 'Trees' },
  { id: 2, nameAr: 'إنارة', nameEn: 'Lights' },
];
const saved = {
  id: 9, assetNumber: 'GA-000009', name: 'Palm 9', category: cats[0], status: 'GOOD', latitude: 24.7136, longitude: 46.6753,
  notes: null, hasImage: false, registrationDate: '2026-12-15', updatedAt: '2026-12-15T09:00:00Z',
};
const existing = { ...saved, notes: 'Old note', hasImage: true, imageVersion: 'aaaaaaaaaaaa', registrationDate: '2026-11-30' };

function start(user: SessionUser, path: string, routes: Parameters<typeof fakeServer>[0], state?: unknown) {
  const s = fakeServer({ 'GET /api/categories': () => [200, cats], ...routes });
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <ToastProvider>
            <UnsavedChangesProvider>
              <nav>
                <Link to="/">Dashboard link</Link>
                <LanguageSwitch />
              </nav>
              <main id="main">
                <AppRoutes user={user} />
              </main>
            </UnsavedChangesProvider>
          </ToastProvider>
        ),
      },
    ],
    { initialEntries: [state ? { pathname: path, state } : path] },
  );
  render(<RouterProvider router={router} />);
  return { s, router };
}
const act0 = (fn: () => void) =>
  act(async () => {
    fn();
  });
const click = (el: HTMLElement) => act0(() => fireEvent.click(el));
const type = (label: RegExp, value: string) => act0(() => fireEvent.change(screen.getByLabelText(label), { target: { value } }));
const pick = async () => {
  await waitFor(() => expect((screen.getByRole('button', { name: 'Set location here' }) as HTMLButtonElement).disabled).toBe(false));
  await click(screen.getByRole('button', { name: 'Set location here' }));
};
const fillValid = async () => {
  await type(/^Asset name/, '  Palm 9  ');
  await type(/^Category/, '1');
  await type(/^Status/, 'GOOD');
  await pick();
};
const file = (name: string, kind: string, size = 1000) => {
  const f = new File(['x'], name, { type: kind });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};
const choose = (f: File) => act0(() => fireEvent.change(screen.getByLabelText('Choose photo'), { target: { files: [f] } }));

beforeEach(async () => {
  await setLang('en');
  fake.fail = 0;
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:preview', revokeObjectURL: () => {} }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SCR-06 add', () => {
  test('fields; no number / date on add (DR-10); categories in the current language; counters', async () => {
    start(admin, '/assets/new', {});
    expect(await screen.findByRole('heading', { name: 'Add asset' })).toBeTruthy();
    expect(screen.queryByText('Asset number')).toBeNull();
    expect(screen.queryByText('Registration date')).toBeNull();
    const cat = screen.getByLabelText(/^Category/) as HTMLSelectElement;
    expect([...cat.options].map((o) => o.text)).toEqual(['Choose…', 'Trees', 'Lights']);
    expect(screen.getByText('0 / 100')).toBeTruthy();
    expect(screen.getByText('0 / 1000')).toBeTruthy();
    await type(/^Asset name/, 'نخلة');
    expect(screen.getByText('4 / 100')).toBeTruthy();
    expect(screen.getByLabelText(/^Asset name/).getAttribute('aria-describedby')).toBe('f-name-hint'); // counter read with the field
    expect(screen.getByText('JPG or PNG, max 5 MB')).toBeTruthy();
    expect(screen.queryByText('Take photo with camera')).toBeNull(); // Could (F-11, CR-02): not built
  });

  test('empty save: all errors at once, focus on the first; MSG-07 at the map; nothing sent', async () => {
    const { s } = start(admin, '/assets/new', {});
    await screen.findByRole('heading', { name: 'Add asset' });
    await click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getAllByText('This field is required.')).toHaveLength(3);
    expect(screen.getByText('Pick the location on the map.')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText(/^Asset name/));
    await type(/^Asset name/, 'n'.repeat(101));
    await type(/^Notes/, 'n'.repeat(1001));
    await click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Maximum 100 characters.')).toBeTruthy();
    expect(screen.getByText('Maximum 1000 characters.')).toBeTruthy();
    expect(s.calls.filter((c) => c.method === 'POST')).toHaveLength(0);
  });

  test('save: trimmed body, no confirmNearby → details of the new asset with MSG-10', async () => {
    const { s, router } = start(admin, '/assets/new', { 'POST /api/assets': () => [201, saved], 'GET /api/assets/9': () => [200, saved] });
    await screen.findByRole('heading', { name: 'Add asset' });
    await fillValid();
    expect(screen.getByRole('textbox', { name: 'Coordinates' }).textContent).toBe('24.713600, 46.675300');
    await click(screen.getByRole('button', { name: 'Save' }));
    const post = s.calls.find((c) => c.method === 'POST' && c.path === '/api/assets')!;
    expect(post.body).toEqual({ name: 'Palm 9', categoryId: 1, status: 'GOOD', latitude: 24.7136, longitude: 46.6753, notes: null });
    await waitFor(() => expect(router.state.location.pathname).toBe('/assets/9'));
    expect(await screen.findByText('Asset added.')).toBeTruthy();
  });

  test('DLG-01: nearby list (number, name, distance), focus on Cancel, Cancel keeps data, Save anyway sends confirmNearby', async () => {
    const { s, router } = start(admin, '/assets/new', {
      // Like the server: 409 until the request carries confirmNearby (BR-09).
      'POST /api/assets': (init) =>
        !JSON.parse(String(init.body)).confirmNearby
          ? [409, { error: { type: 'nearby', code: 'MSG-09', nearby: [{ id: 3, assetNumber: 'GA-000003', name: 'Palm 3', distanceM: 6.2 }] } }]
          : [201, saved],
      'GET /api/assets/9': () => [200, saved],
    });
    await screen.findByRole('heading', { name: 'Add asset' });
    await fillValid();
    await click(screen.getByRole('button', { name: 'Save' }));
    const dialog = screen.getByRole('dialog', { name: 'Similar asset nearby' });
    expect(dialog.textContent).toContain('There are assets of the same category within 10 m. Is this a different asset?');
    const row = within(dialog).getByText('GA-000003').closest('tr')!;
    expect(row.textContent).toContain('Palm 3');
    expect(row.textContent).toContain('6 m');
    expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: 'Cancel' }));
    await click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect((screen.getByLabelText(/^Asset name/) as HTMLInputElement).value).toBe('  Palm 9  ');
    await click(screen.getByRole('button', { name: 'Save' }));
    await click(within(screen.getByRole('dialog', { name: 'Similar asset nearby' })).getByRole('button', { name: 'Save anyway' }));
    expect(s.calls.filter((c) => c.method === 'POST').at(-1)!.body).toMatchObject({ confirmNearby: true });
    await waitFor(() => expect(router.state.location.pathname).toBe('/assets/9'));
  });

  test('server MSG-06 is shown at the map; server error MSG-28 keeps the data', async () => {
    let n = 0;
    start(admin, '/assets/new', {
      'POST /api/assets': () =>
        n++ === 0 ? [400, { error: { type: 'validation', code: 'MSG-06', fields: [{ field: 'location', code: 'MSG-06' }] } }] : [500],
    });
    await screen.findByRole('heading', { name: 'Add asset' });
    await fillValid();
    await click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('The location must be inside Saudi Arabia.')).toBeTruthy();
    await click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Something went wrong. Try again.')).toBeTruthy();
    expect((screen.getByLabelText(/^Asset name/) as HTMLInputElement).value).toBe('  Palm 9  ');
  });

  test('image: wrong type or > 5 MB → MSG-08 locally; a good file is uploaded, previewed, sent as imageUploadId; Remove', async () => {
    const { s } = start(admin, '/assets/new', {
      'POST /api/uploads/images': () => [201, { uploadId: 'u-1' }],
      'POST /api/assets': () => [201, saved],
      'GET /api/assets/9': () => [200, saved],
    });
    await screen.findByRole('heading', { name: 'Add asset' });
    await choose(file('a.gif', 'image/gif'));
    expect(screen.getByText('Use a JPG or PNG image of 5 MB or less.')).toBeTruthy();
    await choose(file('big.jpg', 'image/jpeg', 5 * 1024 * 1024 + 1));
    expect(screen.getByText('Use a JPG or PNG image of 5 MB or less.')).toBeTruthy();
    expect(s.calls.filter((c) => c.path === '/api/uploads/images')).toHaveLength(0);
    await choose(file('p.png', 'image/png'));
    await waitFor(() => expect(s.calls.filter((c) => c.path === '/api/uploads/images')).toHaveLength(1));
    expect(s.calls.find((c) => c.path === '/api/uploads/images')!.body).toBeInstanceOf(FormData);
    expect(screen.queryByText('Use a JPG or PNG image of 5 MB or less.')).toBeNull();
    expect((screen.getByRole('img', { name: /Photo/ }) as HTMLImageElement).src).toBe('blob:preview');
    await click(screen.getByRole('button', { name: 'Remove image' }));
    expect(screen.queryByRole('img', { name: /Photo/ })).toBeNull();
    await choose(file('p.png', 'image/png'));
    await waitFor(() => expect(screen.getByRole('img', { name: /Photo/ })).toBeTruthy());
    await fillValid();
    await click(screen.getByRole('button', { name: 'Save' }));
    expect(s.calls.find((c) => c.method === 'POST' && c.path === '/api/assets')!.body).toMatchObject({ imageUploadId: 'u-1' });
  });

  test('image refused by the server (content check) → MSG-08 next to the image field', async () => {
    start(admin, '/assets/new', {
      'POST /api/uploads/images': () => [400, { error: { type: 'validation', code: 'MSG-08', fields: [{ field: 'file', code: 'MSG-08' }] } }],
    });
    await screen.findByRole('heading', { name: 'Add asset' });
    await choose(file('fake.jpg', 'image/jpeg'));
    expect(await screen.findByText('Use a JPG or PNG image of 5 MB or less.')).toBeTruthy();
    expect(screen.queryByRole('img', { name: /Photo/ })).toBeNull();
  });

  // DR-50 (T-27): busy and server-error states of the save and the upload.
  test('double save while saving: one request; Save is busy (disabled) until the answer', async () => {
    let answer: (v: [number, unknown]) => void = () => {};
    const { s } = start(admin, '/assets/new', {
      'POST /api/assets': () => new Promise((r) => { answer = r; }),
      'GET /api/assets/9': () => [200, saved],
    });
    await screen.findByRole('heading', { name: 'Add asset' });
    await fillValid();
    const save = screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement;
    await click(save);
    await click(save);
    expect(s.calls.filter((c) => c.method === 'POST' && c.path === '/api/assets')).toHaveLength(1);
    expect(save.disabled).toBe(true);
    expect(save.getAttribute('aria-busy')).toBe('true');
    await act(async () => answer([201, saved]));
  });

  test('upload server error → MSG-28 at the image field; no preview; the form stays usable', async () => {
    start(admin, '/assets/new', { 'POST /api/uploads/images': () => [500] });
    await screen.findByRole('heading', { name: 'Add asset' });
    await choose(file('p.png', 'image/png'));
    expect(await screen.findByText('Something went wrong. Try again.')).toBeTruthy();
    expect(screen.queryByRole('img', { name: /Photo/ })).toBeNull();
    expect((screen.getByRole('button', { name: 'Save' }) as HTMLButtonElement).disabled).toBe(false);
  });

  test('no categories → MSG-27 with a link to Categories instead of the form (DQ-09)', async () => {
    start(admin, '/assets/new', { 'GET /api/categories': () => [200, []] });
    expect(await screen.findByText('Add a category first.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Go to Categories' }).getAttribute('href')).toBe('/categories');
    expect(screen.queryByLabelText(/^Asset name/)).toBeNull();
  });

  test('map could not load → MSG-29 + Try again in place of the map (DR-15)', async () => {
    fake.fail = 1;
    start(admin, '/assets/new', {});
    expect(await screen.findByText('The map could not be loaded. Try again, or use the list.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
  });

  test('Viewer → MSG-17, no form (BR-12)', async () => {
    start(viewer, '/assets/new', {});
    expect(await screen.findByText(/permission/i)).toBeTruthy();
    expect(screen.queryByLabelText(/^Asset name/)).toBeNull();
  });
});

describe('SCR-06 edit', () => {
  test('number and date read-only; saved values; PUT with removeImage; MSG-30; back state kept', async () => {
    const { s, router } = start(
      admin,
      '/assets/9/edit',
      { 'GET /api/assets/9': () => [200, existing], 'PUT /api/assets/9': () => [200, saved] },
      { back: '/assets?q=palm' },
    );
    expect(await screen.findByRole('heading', { name: 'Edit asset' })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Asset number' }).textContent).toBe('GA-000009');
    expect(screen.getByRole('textbox', { name: 'Registration date' }).textContent).toBe('30/11/2026');
    expect((screen.getByLabelText(/^Asset name/) as HTMLInputElement).value).toBe('Palm 9');
    expect((screen.getByLabelText(/^Notes/) as HTMLTextAreaElement).value).toBe('Old note');
    expect((screen.getByRole('img', { name: /Photo/ }) as HTMLImageElement).getAttribute('src')).toBe('/api/assets/9/thumbnail?v=aaaaaaaaaaaa');
    await click(screen.getByRole('button', { name: 'Remove image' }));
    await click(screen.getByRole('button', { name: 'Save' }));
    expect(s.calls.find((c) => c.method === 'PUT')!.body).toEqual({
      name: 'Palm 9', categoryId: 1, status: 'GOOD', latitude: 24.7136, longitude: 46.6753, notes: 'Old note', removeImage: true,
    });
    await waitFor(() => expect(router.state.location.pathname).toBe('/assets/9'));
    expect(router.state.location.state).toEqual({ back: '/assets?q=palm' });
    expect(await screen.findByText('Changes saved.')).toBeTruthy();
  });

  test('archived or unknown → MSG-16 page; Cancel goes back to the details', async () => {
    start(admin, '/assets/5/edit', { 'GET /api/assets/5': () => [404, { error: { type: 'not_found', code: 'MSG-16', fields: [] } }] });
    expect(await screen.findByText('Asset not found.')).toBeTruthy();
    cleanup();
    const { router } = start(admin, '/assets/9/edit', { 'GET /api/assets/9': () => [200, existing] });
    await screen.findByRole('heading', { name: 'Edit asset' });
    await click(screen.getByRole('button', { name: 'Cancel' }));
    expect(router.state.location.pathname).toBe('/assets/9');
  });
});

describe('DLG-07 unsaved changes (DQ-05)', () => {
  test('nothing changed: leaving does not ask', async () => {
    const { router } = start(admin, '/assets/new', {});
    await screen.findByRole('heading', { name: 'Add asset' });
    await click(screen.getByRole('link', { name: 'Dashboard link' }));
    expect(router.state.location.pathname).toBe('/');
  });

  test('changed: menu link / Cancel → DLG-07 with focus on Stay; Stay keeps; Discard leaves', async () => {
    const { router } = start(admin, '/assets/new', {});
    await screen.findByRole('heading', { name: 'Add asset' });
    await type(/^Asset name/, 'Palm');
    await click(screen.getByRole('link', { name: 'Dashboard link' }));
    let dialog = screen.getByRole('dialog', { name: 'Unsaved changes' });
    expect(dialog.textContent).toContain('Discard unsaved changes?');
    expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: 'Stay' }));
    await click(within(dialog).getByRole('button', { name: 'Stay' }));
    expect(router.state.location.pathname).toBe('/assets/new');
    expect((screen.getByLabelText(/^Asset name/) as HTMLInputElement).value).toBe('Palm');
    await click(screen.getByRole('button', { name: 'Cancel' }));
    dialog = screen.getByRole('dialog', { name: 'Unsaved changes' });
    await click(within(dialog).getByRole('button', { name: 'Discard' }));
    expect(router.state.location.pathname).toBe('/assets');
  });

  test('changed: language switch asks; Stay keeps the language; Discard switches and clears the form', async () => {
    start(admin, '/assets/new', {});
    await screen.findByRole('heading', { name: 'Add asset' });
    await type(/^Asset name/, 'Palm');
    await click(screen.getByRole('button', { name: 'العربية' }));
    await click(within(screen.getByRole('dialog', { name: 'Unsaved changes' })).getByRole('button', { name: 'Stay' }));
    expect(i18n.language).toBe('en');
    await click(screen.getByRole('button', { name: 'العربية' }));
    await click(within(screen.getByRole('dialog', { name: 'Unsaved changes' })).getByRole('button', { name: 'Discard' }));
    await waitFor(() => expect(i18n.language).toBe('ar'));
    expect(await screen.findByRole('heading', { name: 'إضافة أصل' })).toBeTruthy();
    expect((screen.getByLabelText(/^اسم الأصل/) as HTMLInputElement).value).toBe('');
  });

  test('a saved form leaves without asking', async () => {
    const { router } = start(admin, '/assets/new', { 'POST /api/assets': () => [201, saved], 'GET /api/assets/9': () => [200, saved] });
    await screen.findByRole('heading', { name: 'Add asset' });
    await fillValid();
    await click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/assets/9'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
