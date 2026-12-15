import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AppRoutes } from '../../../web/src/app/routes';
import type { SessionUser } from '../../../web/src/app/session';
import { ToastProvider } from '../../../web/src/components/Toast';
import { setLang } from '../../../web/src/i18n';
import { fakeServer } from '../fakeServer';

// T-18 SCR-03 (REQ-AST-03, -08, -09, DQ-02, DR-12, DR-23, DR-35, FLOW-05).
const admin: SessionUser = { id: 1, fullName: 'Admin', role: 'ADMIN' };
const viewer: SessionUser = { id: 2, fullName: 'Viewer', role: 'VIEWER' };
const cats = [
  { id: 1, nameAr: 'أشجار', nameEn: 'Trees' },
  { id: 2, nameAr: 'إنارة', nameEn: 'Lights' },
];
const item = (i: number) => ({
  id: i, assetNumber: `GA-${String(i).padStart(6, '0')}`, name: `Asset ${i}`, category: cats[i % 2]!,
  status: i % 3 === 0 ? 'OUT_OF_SERVICE' : 'GOOD', registrationDate: '2026-11-30',
});
const page = (items: ReturnType<typeof item>[], p = 1, total = items.length) => ({ items, page: p, pageSize: 20, total, totalPages: Math.ceil(total / 20) });

let lastQuery = '';
function start(user: SessionUser, path: string, respond: (query: string) => unknown) {
  const s = fakeServer({ 'GET /api/categories': () => [200, cats] });
  s.fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url === '/api/categories') return new Response(JSON.stringify(cats), { status: 200 });
    if (!/^\/api\/assets(\?|$)/.test(url)) {
      // Only list requests get a list page; anything else (e.g. details after a row click) is not part of these tests.
      return new Response(JSON.stringify({ error: { type: 'not_found', code: 'MSG-16', fields: [] } }), { status: 404 });
    }
    lastQuery = url.replace('/api/assets', '');
    s.calls.push({ method: 'GET', path: url, headers: {}, body: undefined });
    return new Response(JSON.stringify(await respond(lastQuery)), { status: 200 });
  });
  const router = createMemoryRouter(
    [{ path: '*', element: <ToastProvider><main id="main"><AppRoutes user={user} /></main></ToastProvider> }],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { s, router };
}
const click = async (el: HTMLElement) => {
  await act(async () => {
    fireEvent.click(el);
  });
};

beforeEach(async () => {
  await setLang('en');
  lastQuery = '';
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SCR-03 asset list', () => {
  test('table: number link, name, category in the language, status badge, DD/MM/YYYY; count and pager', async () => {
    start(admin, '/assets', () => page(Array.from({ length: 20 }, (_, i) => item(i + 1)), 1, 45));
    const table = await screen.findByRole('table');
    expect(screen.getByText('Assets: 45')).toBeTruthy();
    const first = within(table).getAllByRole('row')[1]!;
    expect(within(first).getByRole('link', { name: 'GA-000001' }).getAttribute('href')).toBe('/assets/1');
    expect(within(first).getByText('Lights')).toBeTruthy();
    expect(within(first).getByText('30/11/2026')).toBeTruthy();
    expect(screen.getByText('Page 1 of 3')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Previous' }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole('link', { name: 'Add asset' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'List' }).getAttribute('aria-current')).toBe('page');
  });

  test('Next page: loading at once (no old rows), then page 2 from the URL and the API', async () => {
    let release: () => void = () => {};
    const { router } = start(admin, '/assets', (q) =>
      q.includes('page=2') ? new Promise((r) => (release = () => r(page([item(21)], 2, 45)))) : page([item(1)], 1, 45),
    );
    await screen.findByRole('table');
    await click(screen.getByRole('button', { name: 'Next' }));
    expect(router.state.location.search).toBe('?page=2');
    expect(lastQuery).toBe('?page=2');
    expect(screen.getByText('Loading…')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
    await act(async () => release());
    expect(await screen.findByText('Page 2 of 3')).toBeTruthy();
  });

  test('Apply: search + category + status + DD/MM/YYYY dates go to the URL as ISO and to the API (TC-50)', async () => {
    const { router } = start(admin, '/assets', () => page([item(1)]));
    await screen.findByRole('table');
    fireEvent.change(screen.getByLabelText('Search by asset name or number'), { target: { value: ' pole ' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'NEEDS_MAINTENANCE' } });
    fireEvent.change(screen.getByLabelText('From date'), { target: { value: '01/11/2026' } });
    fireEvent.change(screen.getByLabelText('To date'), { target: { value: '30/11/2026' } });
    await click(screen.getByRole('button', { name: 'Apply' }));
    const expected = '?q=pole&categoryId=2&status=NEEDS_MAINTENANCE&from=2026-11-01&to=2026-11-30';
    expect(router.state.location.search).toBe(expected);
    expect(lastQuery).toBe(expected);
    expect(screen.getByRole('button', { name: 'Filters (5)' }).getAttribute('aria-expanded')).toBe('false');
    expect((screen.getByLabelText('From date') as HTMLInputElement).value).toBe('01/11/2026');
    expect(screen.getByRole('link', { name: 'Map' }).getAttribute('href')).toBe(`/assets/map${expected}`);
  });

  test('invalid date -> MSG-39 on that field only, from > to -> MSG-15 on both; filter not applied', async () => {
    const { router } = start(admin, '/assets', () => page([item(1)]));
    await screen.findByRole('table');
    fireEvent.change(screen.getByLabelText('From date'), { target: { value: '31/02/2026' } });
    await click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.getByRole('alert').textContent).toBe('Enter a valid date as DD/MM/YYYY.');
    expect(screen.getByLabelText('From date').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByLabelText('To date').getAttribute('aria-invalid')).toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText('From date'));
    fireEvent.change(screen.getByLabelText('From date'), { target: { value: '30/11/2026' } });
    fireEvent.change(screen.getByLabelText('To date'), { target: { value: '01/11/2026' } });
    await click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.getByRole('alert').textContent).toBe('The "From" date must be on or before the "To" date.');
    expect(screen.getByLabelText('To date').getAttribute('aria-invalid')).toBe('true');
    expect(router.state.location.search).toBe('');
  });

  test('no assets at all: MSG-13 with Add asset for Admin only', async () => {
    start(viewer, '/assets', () => page([]));
    expect(await screen.findByText('No assets yet.')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Add asset' })).toBeNull();
  });

  test('no results with filters: MSG-14 + Clear filters, which empties the URL', async () => {
    const { router } = start(admin, '/assets?q=xyz', (q) => page(q ? [] : [item(1)]));
    expect(await screen.findByText('No results. Change the search or clear the filters.')).toBeTruthy();
    expect((screen.getByLabelText('Search by asset name or number') as HTMLInputElement).value).toBe('xyz');
    const clearButtons = screen.getAllByRole('button', { name: 'Clear filters' });
    await click(clearButtons[clearButtons.length - 1]!);
    expect(router.state.location.search).toBe('');
    expect(await screen.findByRole('table')).toBeTruthy();
  });

  test('Back after a filter returns to the previous filters (URL state)', async () => {
    const { router } = start(admin, '/assets?status=GOOD', () => page([item(1)]));
    await screen.findByRole('table');
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'OUT_OF_SERVICE' } });
    await click(screen.getByRole('button', { name: 'Apply' }));
    expect(router.state.location.search).toBe('?status=OUT_OF_SERVICE');
    await act(async () => {
      await router.navigate(-1);
    });
    expect(router.state.location.search).toBe('?status=GOOD');
    expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('GOOD');
  });

  test('a row click or the number link opens the details route', async () => {
    const { router } = start(admin, '/assets', () => page([item(7)]));
    const table = await screen.findByRole('table');
    await click(within(table).getByText('Asset 7')); // the name cell: the whole row is clickable
    expect(router.state.location.pathname).toBe('/assets/7');
  });

  test('Arabic: category names in Arabic, dates still DD/MM/YYYY LTR', async () => {
    await setLang('ar');
    start(admin, '/assets', () => page([item(1)]));
    const table = await screen.findByRole('table');
    expect(within(table).getByText('إنارة')).toBeTruthy();
    expect(within(table).getByText('30/11/2026').getAttribute('dir')).toBe('ltr');
  });
});
