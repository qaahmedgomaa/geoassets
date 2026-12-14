import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { activeCount, EMPTY_FILTERS, fromForm, toForm, type FilterErrors, type Filters } from '../lib/filters';
import { Banner } from './Banner';
import { Button } from './Button';
import { DateField } from './DateField';
import { STATUSES } from './StatusBadge';

// C-20 FilterBar (shared by List and Map, REQ-MAP-05): search · category · status · from / to · Apply · Clear.
// Desktop one row; phone / tablet a panel behind "Filters (n)" (DR-35, aria-expanded). Dates are checked before the
// filter is applied (MSG-39 / MSG-15 in a banner, only the wrong field(s) marked, filter not applied).
export interface FilterBarProps {
  filters: Filters;
  categories: { id: number; nameAr: string; nameEn: string }[];
  onApply: (filters: Filters) => void;
}

const statusKey = { GOOD: 'good', NEEDS_MAINTENANCE: 'maint', OUT_OF_SERVICE: 'out' } as const;

export function FilterBar({ filters, categories, onApply }: FilterBarProps) {
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState<Filters>(() => toForm(filters));
  const [errors, setErrors] = useState<FilterErrors>({});
  const [open, setOpen] = useState(false);
  const n = activeCount(filters);
  const set = (k: keyof Filters) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const errorCode = errors.from ?? errors.to;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = fromForm(form);
    if ('errors' in result) {
      setErrors(result.errors);
      document.getElementById(result.errors.from ? 'f-from' : 'f-to')?.focus();
      return;
    }
    setErrors({});
    onApply(result.filters);
  };

  return (
    <>
      <div className="row filters-row">
        <Button className="filters-toggle" aria-expanded={open} aria-controls="filters" onClick={() => setOpen((o) => !o)}>
          {n > 0 ? t('filtersN', { n }) : t('filters')}
        </Button>
      </div>
      <form id="filters" className={open ? 'filters open' : 'filters'} onSubmit={submit} noValidate role="search">
        <div className="f-q">
          <label htmlFor="f-q">{t('searchPh')}</label>
          <input type="text" id="f-q" value={form.q} placeholder={t('searchPh')} maxLength={100} onChange={(e) => set('q')(e.target.value)} />
        </div>
        <div>
          <label htmlFor="f-cat">{t('category')}</label>
          <select id="f-cat" value={form.categoryId} onChange={(e) => set('categoryId')(e.target.value)}>
            <option value="">{t('all')}</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {i18n.language === 'ar' ? c.nameAr : c.nameEn}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-status">{t('status')}</label>
          <select id="f-status" value={form.status} onChange={(e) => set('status')(e.target.value)}>
            <option value="">{t('all')}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(statusKey[s])}
              </option>
            ))}
          </select>
        </div>
        <div>
          <DateField id="f-from" label={t('from')} value={form.from} onChange={set('from')} invalid={!!errors.from} describedBy="f-err" />
        </div>
        <div>
          <DateField id="f-to" label={t('to')} value={form.to} onChange={set('to')} invalid={!!errors.to} describedBy="f-err" />
        </div>
        <div className="row f-actions">
          <Button type="submit" variant="primary">
            {t('apply')}
          </Button>
          <Button
            onClick={() => {
              setForm(EMPTY_FILTERS);
              setErrors({});
              onApply(EMPTY_FILTERS);
            }}
          >
            {t('clear')}
          </Button>
        </div>
      </form>
      {errorCode && (
        <div id="f-err">
          <Banner kind="error">{t(errorCode)}</Banner>
        </div>
      )}
    </>
  );
}
