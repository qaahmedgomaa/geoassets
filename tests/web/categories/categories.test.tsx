import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AppRoutes } from '../../../web/src/app/routes';
import type { SessionUser } from '../../../web/src/app/session';
import { ToastProvider } from '../../../web/src/components/Toast';
import { setLang } from '../../../web/src/i18n';
import { fakeServer, type Handler } from '../fakeServer';

// T-12 SCR-07 / DLG-03 / DLG-04 (REQ-CAT-01 ... 04, BR-11, BR-12, BR-15, DR-09).
const admin: SessionUser = { id: 1, fullName: 'Admin', role: 'ADMIN' };
const viewer: SessionUser = { id: 2, fullName: 'Viewer', role: 'VIEWER' };
let cats: { id: number; nameAr: string; nameEn: string }[];

function start(user: SessionUser, extra: Record<string, Handler> = {}) {
  const s = fakeServer({ 'GET /api/categories': () => [200, cats], ...extra });
  render(
    <MemoryRouter initialEntries={['/categories']}>
      <ToastProvider>
        <main id="main">
          <AppRoutes user={user} />
        </main>
      </ToastProvider>
    </MemoryRouter>,
  );
  return s;
}
const click = async (el: HTMLElement) => {
  await act(async () => {
    fireEvent.click(el);
  });
};
const dialog = () => screen.getByRole('dialog');
const input = (label: RegExp) => within(dialog()).getByLabelText(label, { selector: 'input' }) as HTMLInputElement;
const row = (name: string) => within(screen.getByRole('table')).getByText(name).closest('tr')!;

beforeEach(async () => {
  await setLang('en');
  cats = [
    { id: 1, nameAr: 'أشجار', nameEn: 'Trees' },
    { id: 2, nameAr: 'إنارة', nameEn: 'Lights' },
  ];
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SCR-07 categories', () => {
  test('Admin: table with Arabic and English names and actions', async () => {
    start(admin);
    await screen.findByRole('table');
    expect(within(row('Trees')).getByText('أشجار').getAttribute('dir')).toBe('rtl');
    expect(within(row('Trees')).getByRole('button', { name: 'Rename Trees' })).toBeTruthy();
    expect(within(row('Trees')).getByRole('button', { name: 'Delete Trees' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add category' })).toBeTruthy();
    expect(document.title).toBe('Categories — GeoAssets');
  });

  test('BUG-11: on desktop the name in the page language comes first, as on mobile', async () => {
    start(viewer);
    await screen.findByRole('table');
    const heads = () => screen.getAllByRole('columnheader').map((h) => h.textContent);
    expect(heads()).toEqual(['English name', 'Arabic name']);
    await act(async () => {
      await setLang('ar');
    });
    expect(heads()).toEqual(['الاسم بالعربية', 'الاسم بالإنجليزية']);
  });

  test('BUG-15: phone cards — the second name follows the page side; only its text is isolated (<bdi>)', async () => {
    start(viewer);
    await screen.findByRole('table');
    const second = () => [...document.querySelectorAll('.cards .item .hint')] as HTMLElement[];
    // English page: the Arabic name sits under the English name on the left; RTL only inside its <bdi>.
    expect(second()).toHaveLength(2);
    for (const h of second()) expect(h.hasAttribute('dir')).toBe(false);
    expect(second().map((h) => h.querySelector('bdi')?.getAttribute('dir'))).toEqual(['rtl', 'rtl']);
    expect(second()[0]?.querySelector('bdi')?.getAttribute('lang')).toBe('ar');
    expect(second()[0]?.textContent).toBe('أشجار');
    await act(async () => {
      await setLang('ar');
    });
    // Arabic page: the English name sits under the Arabic name on the right; LTR only inside its <bdi>.
    for (const h of second()) expect(h.hasAttribute('dir')).toBe(false);
    expect(second().map((h) => h.querySelector('bdi')?.getAttribute('dir'))).toEqual(['ltr', 'ltr']);
    expect(second()[0]?.textContent).toBe('Trees');
  });

  test('Viewer: same list, no actions at all (BR-12)', async () => {
    start(viewer);
    await screen.findByRole('table');
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.queryByRole('columnheader', { name: 'Actions' })).toBeNull();
  });

  test('empty: "No categories yet." (Admin also sees Add category)', async () => {
    cats = [];
    start(admin);
    expect(await screen.findByText('No categories yet.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add category' })).toBeTruthy();
  });

  // DR-50 (T-27): server error inside a dialog.
  test('server error while saving in the dialog: MSG-28 in the dialog, which stays open with the data', async () => {
    start(admin, { 'POST /api/categories': () => [500] });
    await screen.findByRole('table');
    await click(screen.getByRole('button', { name: 'Add category' }));
    fireEvent.change(input(/^Arabic name/), { target: { value: 'لوحات' } });
    fireEvent.change(input(/^English name/), { target: { value: 'Signs' } });
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(await within(dialog()).findByText('Something went wrong. Try again.')).toBeTruthy();
    expect(input(/^English name/).value).toBe('Signs');
    expect((within(dialog()).getByRole('button', { name: 'Save' }) as HTMLButtonElement).disabled).toBe(false);
  });

  test('add: MSG-01 for both; MSG-02 over 50; MSG-18 from the server; saved -> MSG-33', async () => {
    let n = 0;
    const s = start(admin, {
      'POST /api/categories': () =>
        ++n === 1
          ? [400, { error: { type: 'validation', fields: [{ field: 'nameEn', code: 'MSG-18' }] } }]
          : [201, { id: 3, nameAr: 'لوحات', nameEn: 'Signs' }],
    });
    await screen.findByRole('table');
    await click(screen.getByRole('button', { name: 'Add category' }));
    expect(document.activeElement).toBe(input(/^Arabic name/));
    expect(input(/^English name/).getAttribute('dir')).toBe('ltr');
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(within(dialog()).getAllByText('This field is required.')).toHaveLength(2);

    fireEvent.change(input(/^Arabic name/), { target: { value: 'لوحات' } });
    fireEvent.change(input(/^English name/), { target: { value: 'x'.repeat(51) } });
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(within(dialog()).getByText('Maximum characters: 50')).toBeTruthy();
    expect(s.calls.filter((c) => c.method === 'POST')).toHaveLength(0);

    fireEvent.change(input(/^English name/), { target: { value: 'trees' } });
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(within(dialog()).getByText('This name is already used by another category.')).toBeTruthy();

    fireEvent.change(input(/^English name/), { target: { value: ' Signs ' } });
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(s.calls.filter((c) => c.method === 'POST')[1]?.body).toEqual({ nameAr: 'لوحات', nameEn: 'Signs' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('Category added.');
  });

  test('rename: dialog filled; saved -> MSG-34 and the new name in the list', async () => {
    const s = start(admin, {
      'PUT /api/categories/1': () => {
        cats = [{ id: 1, nameAr: 'نخيل', nameEn: 'Palms' }, cats[1]!];
        return [200, cats[0]];
      },
    });
    await screen.findByRole('table');
    await click(within(row('Trees')).getByRole('button', { name: 'Rename Trees' }));
    expect(within(dialog()).getByRole('heading', { name: 'Rename category' })).toBeTruthy();
    expect(input(/^English name/).value).toBe('Trees');
    fireEvent.change(input(/^Arabic name/), { target: { value: 'نخيل' } });
    fireEvent.change(input(/^English name/), { target: { value: 'Palms' } });
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(s.calls.find((c) => c.method === 'PUT')?.body).toEqual({ nameAr: 'نخيل', nameEn: 'Palms' });
    expect(screen.getByRole('status').textContent).toContain('Category renamed.');
    await waitFor(() => expect(within(screen.getByRole('table')).getByText('Palms')).toBeTruthy());
  });

  test('delete: DLG-04 with MSG-20, focus on Cancel; in use -> MSG-19 (BR-11); unused -> MSG-35', async () => {
    start(admin, {
      'DELETE /api/categories/1': () => [409, { error: { type: 'rule', code: 'MSG-19' } }],
      'DELETE /api/categories/2': () => {
        cats = [cats[0]!];
        return [204];
      },
    });
    await screen.findByRole('table');
    await click(within(row('Trees')).getByRole('button', { name: 'Delete Trees' }));
    expect(within(dialog()).getByText('Delete category \u2068Trees\u2069?')).toBeTruthy();   // BUG-06: isolated name
    expect(document.activeElement).toBe(within(dialog()).getByRole('button', { name: 'Cancel' }));
    await click(within(dialog()).getByRole('button', { name: 'Delete' }));
    expect(within(dialog()).getByRole('alert').textContent).toBe('This category cannot be deleted because it is linked to assets.');
    await click(within(dialog()).getByRole('button', { name: 'Cancel' }));

    await click(within(row('Lights')).getByRole('button', { name: 'Delete Lights' }));
    await click(within(dialog()).getByRole('button', { name: 'Delete' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('Category deleted.');
    await waitFor(() => expect(within(screen.getByRole('table')).queryByText('Lights')).toBeNull());
  });
});
