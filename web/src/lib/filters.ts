// Search and filters live in the URL query string (technical-spec 1.6, FLOW-05): List and Map share them and the
// Back button works. Dates in the URL are ISO (YYYY-MM-DD), as the API takes them; the form shows DD/MM/YYYY.
import { displayToIso, isoToDisplay } from './dates';

export interface Filters {
  q: string;
  categoryId: string;
  status: string;
  from: string;
  to: string;
}

export const EMPTY_FILTERS: Filters = { q: '', categoryId: '', status: '', from: '', to: '' };
const KEYS = ['q', 'categoryId', 'status', 'from', 'to'] as const;

export function readFilters(params: URLSearchParams): { filters: Filters; page: number } {
  const filters = { ...EMPTY_FILTERS };
  for (const k of KEYS) filters[k] = params.get(k)?.trim() ?? '';
  const page = Number.parseInt(params.get('page') ?? '', 10);
  return { filters, page: Number.isFinite(page) && page > 1 ? page : 1 };
}

/** Query string with only the set values; page omitted when 1. Same string for the page URL and the API call. */
export function filtersQuery(filters: Filters, page = 1): string {
  const params = new URLSearchParams();
  for (const k of KEYS) if (filters[k]) params.set(k, filters[k]);
  if (page > 1) params.set('page', String(page));
  const s = params.toString();
  return s ? `?${s}` : '';
}

/** Number of active filters for "Filters (n)" (DR-35): search counts as one. */
export function activeCount(filters: Filters): number {
  return KEYS.filter((k) => filters[k] !== '').length;
}

/** What the form fields show for the URL values (dates as DD/MM/YYYY). */
export function toForm(filters: Filters): Filters {
  return { ...filters, from: filters.from ? (isoToDisplay(filters.from) ?? '') : '', to: filters.to ? (isoToDisplay(filters.to) ?? '') : '' };
}

export type FilterErrors = Partial<Record<'from' | 'to', 'MSG-15' | 'MSG-39'>>;

/** Form values → URL values, or the date errors (MSG-39 per invalid date; MSG-15 on both when from > to). */
export function fromForm(form: Filters): { filters: Filters } | { errors: FilterErrors } {
  const errors: FilterErrors = {};
  const from = form.from.trim() ? displayToIso(form.from) : '';
  const to = form.to.trim() ? displayToIso(form.to) : '';
  if (from === null) errors.from = 'MSG-39';
  if (to === null) errors.to = 'MSG-39';
  if (from && to && from > to) {
    errors.from = 'MSG-15';
    errors.to = 'MSG-15';
  }
  if (errors.from || errors.to) return { errors };
  return { filters: { ...form, q: form.q.trim(), from: from ?? '', to: to ?? '' } };
}
