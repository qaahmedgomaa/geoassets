import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../../api/client';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import type { FieldErrorValue } from '../../components/FieldError';
import { TextField } from '../../components/TextField';
import type { MessageKey } from '../../i18n';
import { categoriesApi, type CategoryItem } from './api';

// DLG-03 "Add category" / "Rename category": Arabic and English names, each required, <= 50, unique in its
// language ignoring letter case (MSG-18 from the server, BR-15). Arabic name RTL, English name LTR (C-05).
type Field = 'nameAr' | 'nameEn';
const MAX = 50;
const codePoints = (s: string) => [...s].length;

export function CategoryFormDialog({ category, onClose, onSaved }: {
  category: CategoryItem | null;
  onClose: () => void;
  onSaved: (created: boolean) => void;
}) {
  const { t } = useTranslation();
  const [names, setNames] = useState<Record<Field, string>>({ nameAr: category?.nameAr ?? '', nameEn: category?.nameEn ?? '' });
  const [errors, setErrors] = useState<Partial<Record<Field, FieldErrorValue>>>({});
  const [banner, setBanner] = useState<MessageKey | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (busy) return;
    setBanner(null);
    const found: Partial<Record<Field, FieldErrorValue>> = {};
    for (const f of ['nameAr', 'nameEn'] as const) {
      const v = names[f].trim();
      if (!v) found[f] = { code: 'MSG-01' };
      else if (codePoints(v) > MAX) found[f] = { code: 'MSG-02', params: { n: MAX } };
    }
    setErrors(found);
    const firstBad = (['nameAr', 'nameEn'] as const).find((f) => found[f]);
    if (firstBad) {
      document.getElementById(`cat-${firstBad}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      if (category) await categoriesApi.rename(category.id, names.nameAr.trim(), names.nameEn.trim());
      else await categoriesApi.create(names.nameAr.trim(), names.nameEn.trim());
      onSaved(!category);
    } catch (err) {
      if (err instanceof ApiError && err.fields.length > 0) {
        setErrors(Object.fromEntries(err.fields.map((f) => [f.field, { code: f.code as MessageKey, params: f.params }])));
        document.getElementById(`cat-${err.fields[0]!.field}`)?.focus();
      } else if (!(err instanceof ApiError && err.status === 401)) {
        setBanner('MSG-28');
      }
    } finally {
      setBusy(false);
    }
  };

  const field = (f: Field, label: MessageKey, dir: 'rtl' | 'ltr') => (
    <TextField id={`cat-${f}`} label={t(label)} required dir={dir} lang={f === 'nameAr' ? 'ar' : 'en'} value={names[f]}
      error={errors[f]} autoComplete="off" onChange={(e) => setNames((n) => ({ ...n, [f]: e.target.value }))} />
  );

  return (
    <Dialog
      title={t(category ? 'renameCat' : 'addCat')}
      onCancel={onClose}
      busy={busy}
      actions={
        <>
          <Button type="submit" form="cat-form" variant="primary" busy={busy}>
            {t('save')}
          </Button>
          <Button onClick={onClose} disabled={busy}>
            {t('cancel')}
          </Button>
        </>
      }
    >
      {banner && <Banner kind="error">{t(banner)}</Banner>}
      <form id="cat-form" onSubmit={submit} noValidate>
        {field('nameAr', 'nameAr', 'rtl')}
        {field('nameEn', 'nameEn', 'ltr')}
      </form>
    </Dialog>
  );
}
