import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { AppRoutes } from '../../../web/src/app/routes';
import type { SessionUser } from '../../../web/src/app/session';
import { ToastProvider } from '../../../web/src/components/Toast';
import { setLang } from '../../../web/src/i18n';
import { fakeServer, type Handler } from '../fakeServer';

// T-10 SCR-08 / DLG-05 / DLG-06 (REQ-USR-03 ... 05, BR-17, BR-18, BR-19, BR-22, DQ-08, DR-09, DR-41).
const me: SessionUser = { id: 1, fullName: 'Admin One', role: 'ADMIN' };
let users: { id: number; fullName: string; username: string; role: string; isActive: boolean }[];

function start(extra: Record<string, Handler> = {}, user: SessionUser = me) {
  const s = fakeServer({ 'GET /api/users': () => [200, users], ...extra });
  render(
    <MemoryRouter initialEntries={['/users']}>
      <ToastProvider>
        <main id="main">
          <AppRoutes user={user} />
        </main>
      </ToastProvider>
    </MemoryRouter>,
  );
  return s;
}
const table = () => screen.getByRole('table');
const row = (name: string) => within(table()).getByText(name).closest('tr')!;
const click = async (el: HTMLElement) => {
  await act(async () => {
    fireEvent.click(el);
  });
};
const dialog = () => screen.getByRole('dialog');
const input = (label: RegExp) => within(dialog()).getByLabelText(label, { selector: 'input, select' }) as HTMLInputElement;
const type = (label: RegExp, value: string) => fireEvent.change(input(label), { target: { value } });

beforeEach(async () => {
  await setLang('en');
  users = [
    { id: 1, fullName: 'Admin One', username: 'admin', role: 'ADMIN', isActive: true },
    { id: 2, fullName: 'Viewer Two', username: 'Viewer2', role: 'VIEWER', isActive: true },
    { id: 3, fullName: 'Old Three', username: 'old3', role: 'VIEWER', isActive: false },
  ];
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SCR-08 users', () => {
  test('list: name, username as entered, role, status; own row has no Deactivate (BR-17); no delete (BR-19)', async () => {
    start();
    await screen.findByRole('table');
    expect(within(row('Viewer Two')).getByText('Viewer2')).toBeTruthy();
    expect(within(row('Viewer Two')).getByText('Viewer')).toBeTruthy();
    expect(within(row('Viewer Two')).getByText('Active')).toBeTruthy();
    expect(within(row('Admin One')).getByText('(you)')).toBeTruthy();
    expect(within(row('Admin One')).queryByRole('button', { name: /Deactivate/ })).toBeNull();
    expect(within(row('Viewer Two')).getByRole('button', { name: 'Deactivate Viewer Two' })).toBeTruthy();
    expect(within(row('Old Three')).getByText('Inactive')).toBeTruthy();
    expect(within(row('Old Three')).getByRole('button', { name: 'Reactivate Old Three' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /delete/i })).toBeNull();
    expect(document.title).toBe('Users — GeoAssets');
  });

  test('Viewer opening /users sees SCR-09 MSG-17', async () => {
    fakeServer({});
    render(
      <MemoryRouter initialEntries={['/users']}>
        <ToastProvider>
          <AppRoutes user={{ id: 9, fullName: 'V', role: 'VIEWER' }} />
        </ToastProvider>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'You do not have permission to open this page.' })).toBeTruthy();
  });

  test('create: focus on first field; MSG-01 / MSG-22 locally; MSG-21 from the server; saved -> toast MSG-36, focus back', async () => {
    let attempt = 0;
    const s = start({
      'POST /api/users': () => {
        attempt++;
        if (attempt === 1) return [400, { error: { type: 'validation', fields: [{ field: 'username', code: 'MSG-21' }] } }];
        users = [...users, { id: 4, fullName: 'New Four', username: 'new4', role: 'ADMIN', isActive: true }];
        return [201, users[3]];
      },
    });
    await screen.findByRole('table');
    const create = screen.getByRole('button', { name: 'Create user' });
    create.focus();
    await click(create);
    expect(dialog().getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement).toBe(input(/^Full name/));

    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(within(dialog()).getAllByText('This field is required.')).toHaveLength(3);
    type(/^Full name/, 'New Four');
    type(/^Username/, 'ADMIN');
    type(/^Password/, 'short');
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(within(dialog()).getByText('Password must be at least 8 characters.')).toBeTruthy();
    expect(s.calls.filter((c) => c.method === 'POST')).toHaveLength(0);

    type(/^Password/, 'Secret-2026');
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(within(dialog()).getByText('This username is already used.')).toBeTruthy();
    expect(document.activeElement).toBe(input(/^Username/));

    type(/^Username/, 'new4');
    fireEvent.change(input(/^Role/), { target: { value: 'ADMIN' } });
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(s.calls.filter((c) => c.method === 'POST')[1]?.body).toEqual({ fullName: 'New Four', username: 'new4', role: 'ADMIN', password: 'Secret-2026' });
    expect(screen.getByRole('status').textContent).toContain('User created.');
    await waitFor(() => expect(within(table()).getByText('New Four')).toBeTruthy());
    expect(document.activeElement).toBe(create);
  });

  test('edit own account: role read-only, not sent; saved -> MSG-30', async () => {
    const s = start({ 'PATCH /api/users/1': () => [200, users[0]] });
    await screen.findByRole('table');
    await click(within(row('Admin One')).getByRole('button', { name: 'Edit Admin One' }));
    expect(within(dialog()).getByRole('heading', { name: 'Edit user' })).toBeTruthy();
    expect(within(dialog()).queryByRole('combobox')).toBeNull();
    expect(within(dialog()).getByRole('textbox', { name: 'Role' }).textContent).toBe('Admin');
    expect(input(/^New password/).value).toBe('');
    type(/^Full name/, 'Admin Renamed');
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(s.calls.find((c) => c.method === 'PATCH')?.body).toEqual({ fullName: 'Admin Renamed', username: 'admin' });
    expect(screen.getByRole('status').textContent).toContain('Changes saved.');
  });

  test('edit: MSG-24 from the server is shown in the dialog, nothing closes', async () => {
    start({ 'PATCH /api/users/2': () => [409, { error: { type: 'rule', code: 'MSG-24' } }] });
    await screen.findByRole('table');
    await click(within(row('Viewer Two')).getByRole('button', { name: 'Edit Viewer Two' }));
    await click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(within(dialog()).getByRole('alert').textContent).toBe('Not allowed: the system must keep at least one active Admin.');
  });

  test('deactivate: DLG-06 with MSG-25, focus on Cancel, Esc closes without a call; confirm -> MSG-37', async () => {
    const s = start({ 'POST /api/users/2/deactivate': () => [200, { ...users[1], isActive: false }] });
    await screen.findByRole('table');
    const opener = within(row('Viewer Two')).getByRole('button', { name: 'Deactivate Viewer Two' });
    opener.focus();
    await click(opener);
    expect(within(dialog()).getByText('Deactivate \u2068Viewer Two\u2069? They will not be able to log in.')).toBeTruthy();   // BUG-06
    expect(document.activeElement).toBe(within(dialog()).getByRole('button', { name: 'Cancel' }));
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' });
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
    expect(s.calls.filter((c) => c.method === 'POST')).toHaveLength(0);

    await click(opener);
    await click(within(dialog()).getByRole('button', { name: 'Deactivate' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('User deactivated.');
  });

  test('deactivate refused by BR-18: MSG-24 in the dialog', async () => {
    start({ 'POST /api/users/2/deactivate': () => [409, { error: { type: 'rule', code: 'MSG-24' } }] });
    await screen.findByRole('table');
    await click(within(row('Viewer Two')).getByRole('button', { name: 'Deactivate Viewer Two' }));
    await click(within(dialog()).getByRole('button', { name: 'Deactivate' }));
    expect(within(dialog()).getByRole('alert').textContent).toBe('Not allowed: the system must keep at least one active Admin.');
  });

  test('reactivate: at once, no confirmation (DQ-08) -> MSG-38', async () => {
    const s = start({ 'POST /api/users/3/reactivate': () => [200, { ...users[2], isActive: true }] });
    await screen.findByRole('table');
    await click(within(row('Old Three')).getByRole('button', { name: 'Reactivate Old Three' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(s.calls.some((c) => c.path === '/api/users/3/reactivate')).toBe(true);
    expect(screen.getByRole('status').textContent).toContain('User reactivated.');
  });
});
