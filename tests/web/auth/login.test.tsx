import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { App } from '../../../web/src/app/App';
import { setLang } from '../../../web/src/i18n';
import { fakeServer, session, unauthorized } from '../fakeServer';

// T-09 SCR-01 / FLOW-01: REQ-USR-01, REQ-USR-02, DR-19, DQ-06, DQ-07, BR-10, BR-22.
beforeEach(async () => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
  await setLang('en');
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const field = (name: string) => screen.getByLabelText(new RegExp(`^${name}`), { selector: 'input' }) as HTMLInputElement;
const type = (name: string, value: string) => fireEvent.change(field(name), { target: { value } });
const submit = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
  });
};

describe('login and session', () => {
  test('not signed in: any path shows SCR-01 at /login; no sign-up, no forgot password (BR-10)', async () => {
    fakeServer({ 'GET /api/auth/me': () => unauthorized });
    window.history.pushState({}, '', '/users');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeTruthy();
    expect(window.location.pathname).toBe('/login');
    expect(screen.queryByRole('status', { name: '' })?.textContent ?? '').not.toContain('Your session');
    expect(screen.queryByText(/sign up|register|forgot/i)).toBeNull();
    await waitFor(() => expect(document.title).toBe('Log in — GeoAssets')); // set in an effect after the fetch
  });

  test('empty fields: MSG-01 on both, focus on username, nothing sent', async () => {
    const s = fakeServer({ 'GET /api/auth/me': () => unauthorized });
    render(<App />);
    await screen.findByRole('heading', { name: 'Log in' });
    await submit();
    expect(screen.getAllByText('This field is required.')).toHaveLength(2);
    expect(field('Username').getAttribute('aria-invalid')).toBe('true');
    expect(field('Username').getAttribute('aria-describedby')).toBe('login-username-err');
    expect(document.activeElement).toBe(field('Username'));
    expect(s.calls.filter((c) => c.path === '/api/auth/login')).toHaveLength(0);
  });

  // DR-50 (T-27): busy and server-error states of the login.
  test('double submit while checking: one request; the button is busy (disabled) until the answer', async () => {
    let answer: (v: [number, unknown]) => void = () => {};
    const s = fakeServer({
      'GET /api/auth/me': () => unauthorized,
      'POST /api/auth/login': () => new Promise((r) => { answer = r; }),
    });
    render(<App />);
    await screen.findByRole('heading', { name: 'Log in' });
    type('Username', 'admin');
    type('Password', 'Riyadh2026');
    await submit();
    await submit();
    expect(s.calls.filter((c) => c.path === '/api/auth/login')).toHaveLength(1);
    const button = screen.getByRole('button', { name: 'Log in' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    await act(async () => answer([401, { error: { type: 'login', code: 'MSG-03' } }]));
    expect((screen.getByRole('button', { name: 'Log in' }) as HTMLButtonElement).disabled).toBe(false);
  });

  test('server error at login: MSG-28, the form stays usable', async () => {
    fakeServer({ 'GET /api/auth/me': () => unauthorized, 'POST /api/auth/login': () => [500] });
    render(<App />);
    await screen.findByRole('heading', { name: 'Log in' });
    type('Username', 'admin');
    type('Password', 'Riyadh2026');
    await submit();
    expect(await screen.findByText('Something went wrong. Try again.')).toBeTruthy();
    expect(field('Username').value).toBe('admin');
    expect((screen.getByRole('button', { name: 'Log in' }) as HTMLButtonElement).disabled).toBe(false);
  });

  test('wrong credentials: MSG-03 banner, username kept, password cleared', async () => {
    fakeServer({
      'GET /api/auth/me': () => unauthorized,
      'POST /api/auth/login': () => [401, { error: { type: 'login', code: 'MSG-03' } }],
    });
    render(<App />);
    await screen.findByRole('heading', { name: 'Log in' });
    type('Username', 'admin');
    type('Password', 'wrong-pass');
    await submit();
    expect(screen.getByRole('alert').textContent).toBe('Invalid username or password.');
    expect(field('Username').value).toBe('admin');
    expect(field('Password').value).toBe('');
  });

  test('inactive account: MSG-04', async () => {
    fakeServer({
      'GET /api/auth/me': () => unauthorized,
      'POST /api/auth/login': () => [401, { error: { type: 'login', code: 'MSG-04' } }],
    });
    render(<App />);
    await screen.findByRole('heading', { name: 'Log in' });
    type('Username', 'old');
    type('Password', 'whatever1');
    await submit();
    expect(screen.getByRole('alert').textContent).toBe('This account is inactive. Contact the system administrator.');
  });

  test('"ADMIN" logs in (sent as typed, BR-22), lands on the dashboard with name and role', async () => {
    const s = fakeServer({ 'GET /api/auth/me': () => unauthorized, 'POST /api/auth/login': () => [200, session('ADMIN')] });
    render(<App />);
    await screen.findByRole('heading', { name: 'Log in' });
    type('Username', 'ADMIN');
    type('Password', 'Secret-2026');
    await submit();
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeTruthy();
    expect(window.location.pathname).toBe('/');
    expect(s.calls.find((c) => c.path === '/api/auth/login')?.body).toEqual({ username: 'ADMIN', password: 'Secret-2026' });
    expect(screen.getAllByText('مدير النظام').length).toBeGreaterThan(0);
  });

  test('password toggle: Show / Hide with aria-pressed; masked again after Log in (DR-19)', async () => {
    fakeServer({ 'GET /api/auth/me': () => unauthorized, 'POST /api/auth/login': () => [401, { error: { type: 'login', code: 'MSG-03' } }] });
    render(<App />);
    await screen.findByRole('heading', { name: 'Log in' });
    expect(field('Password').type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(field('Password').type).toBe('text');
    expect(screen.getByRole('button', { name: 'Hide password' }).getAttribute('aria-pressed')).toBe('true');
    type('Username', 'a');
    type('Password', 'b');
    await submit();
    expect(field('Password').type).toBe('password');
  });

  test('log out: back to login without MSG-05; Back finds no data', async () => {
    const s = fakeServer({ 'GET /api/auth/me': () => [200, session('ADMIN')], 'POST /api/auth/logout': () => [204] });
    render(<App />);
    await screen.findByRole('heading', { name: 'Dashboard' });
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: 'Log out' })[0]!);
    });
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeTruthy();
    expect(s.calls.find((c) => c.path === '/api/auth/logout')?.headers['X-CSRF-TOKEN']).toBe('tok-1');
    expect(screen.queryByRole('status')).toBeNull();
    await act(async () => {
      window.history.back();
    });
    await waitFor(() => expect(window.location.pathname).toBe('/login'));
    expect(screen.queryByRole('heading', { name: 'Dashboard' })).toBeNull();
  });

  test('session ended on the server (idle timeout or deactivated, DQ-06/07): next request -> login with MSG-05', async () => {
    const { api } = await import('../../../web/src/api/client');
    fakeServer({ 'GET /api/auth/me': () => [200, session('VIEWER')], 'GET /api/categories': () => unauthorized });
    render(<App />);
    await screen.findByRole('heading', { name: 'Dashboard' });
    await act(async () => {
      await api.get('/api/categories').catch(() => {});
    });
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Your session has ended. Please log in again.');
  });

  test('Arabic first visit: login in RTL', async () => {
    await setLang('ar');
    localStorage.clear();
    fakeServer({ 'GET /api/auth/me': () => unauthorized });
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'تسجيل الدخول' })).toBeTruthy();
    expect(document.documentElement.dir).toBe('rtl');
    expect(field('اسم المستخدم').getAttribute('dir')).toBe('ltr'); // usernames are always LTR (C-05)
  });
});
