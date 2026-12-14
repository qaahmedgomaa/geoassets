import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { TOAST_MS, ToastProvider, useToast } from '../../../web/src/components/Toast';
import { setLang } from '../../../web/src/i18n';

// C-21 Toast (5.9, DC-01): one live region; closes after ~5 s; the timer pauses on hover / focus; ✕ closes.
function Trigger() {
  const toast = useToast();
  return <button onClick={() => toast('MSG-36')}>go</button>;
}

beforeEach(async () => {
  await setLang('en');
  vi.useFakeTimers();
  render(
    <ToastProvider>
      <Trigger />
    </ToastProvider>,
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test('closes by itself after about 5 s', () => {
  act(() => screen.getByText('go').click());
  const host = screen.getByRole('status');
  expect(host.getAttribute('aria-live')).toBe('polite');
  expect(host.textContent).toContain('User created.');
  act(() => vi.advanceTimersByTime(TOAST_MS - 100));
  expect(host.textContent).toContain('User created.');
  act(() => vi.advanceTimersByTime(200));
  expect(host.textContent).toBe('');
});

test('timer pauses while the pointer is over it; ✕ closes at once', () => {
  act(() => screen.getByText('go').click());
  const toast = screen.getByRole('status').querySelector('.toast')!;
  fireEvent.mouseEnter(toast);
  act(() => vi.advanceTimersByTime(TOAST_MS * 2));
  expect(screen.getByRole('status').textContent).toContain('User created.');
  act(() => screen.getByRole('button', { name: 'Close message' }).click());
  expect(screen.getByRole('status').textContent).toBe('');
});
