import { describe, expect, test } from 'vitest';
import { activeCount, EMPTY_FILTERS, filtersQuery, fromForm, readFilters, toForm } from '../../../web/src/lib/filters';

// URL ⇄ filters (technical-spec 1.6): ISO dates in the URL, DD/MM/YYYY in the form.
describe('filters', () => {
  test('read from the URL; page 1 when missing or not a number', () => {
    const { filters, page } = readFilters(new URLSearchParams('q=pole&categoryId=2&status=GOOD&from=2026-11-01&page=3'));
    expect(filters).toEqual({ q: 'pole', categoryId: '2', status: 'GOOD', from: '2026-11-01', to: '' });
    expect(page).toBe(3);
    expect(readFilters(new URLSearchParams('page=x')).page).toBe(1);
  });

  test('query string has only set values; page omitted when 1', () => {
    expect(filtersQuery(EMPTY_FILTERS)).toBe('');
    expect(filtersQuery({ ...EMPTY_FILTERS, q: 'نخلة', status: 'GOOD' }, 2)).toBe('?q=%D9%86%D8%AE%D9%84%D8%A9&status=GOOD&page=2');
  });

  test('form dates DD/MM/YYYY ⇄ URL ISO', () => {
    expect(toForm({ ...EMPTY_FILTERS, from: '2026-11-01', to: '2026-11-30' })).toMatchObject({ from: '01/11/2026', to: '30/11/2026' });
    expect(fromForm({ ...EMPTY_FILTERS, q: ' pole ', from: '01/11/2026', to: '30/11/2026' })).toEqual({
      filters: { q: 'pole', categoryId: '', status: '', from: '2026-11-01', to: '2026-11-30' },
    });
  });

  test('MSG-39 on each invalid date; MSG-15 on both when from > to (TC-50)', () => {
    expect(fromForm({ ...EMPTY_FILTERS, from: '31/02/2026', to: '2026-11-30' })).toEqual({ errors: { from: 'MSG-39', to: 'MSG-39' } });
    expect(fromForm({ ...EMPTY_FILTERS, from: '30/11/2026', to: '01/11/2026' })).toEqual({ errors: { from: 'MSG-15', to: 'MSG-15' } });
    expect(fromForm({ ...EMPTY_FILTERS, from: '30/11/2026', to: '30/11/2026' })).toHaveProperty('filters');
  });

  test('active filter count for "Filters (n)" (DR-35)', () => {
    expect(activeCount(EMPTY_FILTERS)).toBe(0);
    expect(activeCount({ ...EMPTY_FILTERS, q: 'a', from: '2026-11-01' })).toBe(2);
  });
});
