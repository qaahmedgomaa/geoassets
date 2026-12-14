import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { DashboardPage } from '../../../web/src/features/dashboard/DashboardPage';
import { setLang } from '../../../web/src/i18n';
import { fakeServer } from '../fakeServer';

// T-24 SCR-02 (REQ-DSH-01 ... 03, DQ-03, DR-01): figures from GET /api/dashboard.
const data = {
  total: 120,
  byStatus: { GOOD: 80, NEEDS_MAINTENANCE: 20, OUT_OF_SERVICE: 20 },
  byCategory: [
    { id: 1, nameAr: 'أشجار', nameEn: 'Trees', count: 70 },
    { id: 2, nameAr: 'إنارة', nameEn: 'Lights', count: 50 },
    { id: 3, nameAr: 'لوحات', nameEn: 'Signs', count: 0 },
  ],
};

const show = () =>
  render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  );
const rows = (heading: string) =>
  [...screen.getByRole('heading', { name: heading }).parentElement!.querySelectorAll('.bar-row')].map((r) => ({
    text: r.querySelector('span')!.textContent,
    count: r.querySelector('b')!.textContent,
    width: (r.querySelector('.bar i') as HTMLElement).style.width,
  }));

beforeEach(() => setLang('en'));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SCR-02 dashboard', () => {
  test('total, three statuses and every category with proportional bars', async () => {
    fakeServer({ 'GET /api/dashboard': () => [200, data] });
    show();
    expect(await screen.findByText('120')).toBeTruthy();
    expect(rows('Assets by status')).toEqual([
      { text: 'Good', count: '80', width: `${(80 / 120) * 100}%` },
      { text: 'Needs maintenance', count: '20', width: `${(20 / 120) * 100}%` },
      { text: 'Out of service', count: '20', width: `${(20 / 120) * 100}%` },
    ]);
    expect(rows('Assets by category').map((r) => [r.text, r.count, r.width])).toEqual([
      ['Trees', '70', `${(70 / 120) * 100}%`],
      ['Lights', '50', `${(50 / 120) * 100}%`],
      ['Signs', '0', '0%'],
    ]);
    expect(document.title).toBe('Dashboard — GeoAssets');
  });

  test('counts are not clickable (DQ-03)', async () => {
    fakeServer({ 'GET /api/dashboard': () => [200, data] });
    show();
    await screen.findByText('120');
    expect(screen.queryAllByRole('link')).toHaveLength(0);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  test('category names follow the language (Q-17)', async () => {
    await setLang('ar');
    fakeServer({ 'GET /api/dashboard': () => [200, data] });
    show();
    await screen.findByText('120');
    expect(rows('الأصول حسب التصنيف').map((r) => r.text)).toEqual(['أشجار', 'إنارة', 'لوحات']);
  });

  test('empty: total 0, statuses 0 with empty bars, no categories shows —', async () => {
    fakeServer({ 'GET /api/dashboard': () => [200, { total: 0, byStatus: { GOOD: 0, NEEDS_MAINTENANCE: 0, OUT_OF_SERVICE: 0 }, byCategory: [] }] });
    show();
    expect(await screen.findByText('0', { selector: '.big' })).toBeTruthy();
    expect(rows('Assets by status').map((r) => [r.count, r.width])).toEqual([['0', '0%'], ['0', '0%'], ['0', '0%']]);
    expect(screen.getByText('—')).toBeTruthy();
  });

  test('loading, then server error shows MSG-28 with Try again, which loads again', async () => {
    let fail = true;
    fakeServer({ 'GET /api/dashboard': () => (fail ? [500, { error: { type: 'server', code: 'MSG-28' } }] : [200, data]) });
    show();
    expect(screen.getByRole('status').textContent).toBe('Loading…');
    expect((await screen.findByRole('alert')).textContent).toContain('Something went wrong. Try again.');
    fail = false;
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    });
    expect(await screen.findByText('120')).toBeTruthy();
  });
});
