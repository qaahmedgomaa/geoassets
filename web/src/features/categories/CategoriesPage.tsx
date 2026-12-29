import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApiQuery } from '../../api/useApiQuery';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { useToast } from '../../components/Toast';
import { usePageTitle } from '../../components/usePageTitle';
import { categoriesApi, type CategoryItem } from './api';
import { CategoryFormDialog } from './CategoryFormDialog';
import { isolate } from '../../lib/bidi';

// SCR-07 Categories (REQ-CAT-01 ... 04): Admin adds (DLG-03), renames (DLG-03 filled), deletes (DLG-04, MSG-19 when in
// use, BR-11); the Viewer only reads (no buttons, BR-12). Table on >= 600 px: Arabic name · English name · actions;
// phone cards: name in the UI language, the other one smaller. Empty: "No categories yet." (C-27).
type Open = { kind: 'form'; category: CategoryItem | null } | { kind: 'delete'; category: CategoryItem } | null;

export function CategoriesPage({ canManage }: { canManage: boolean }) {
  const { t, i18n } = useTranslation();
  usePageTitle(t('catsTitle'));
  const toast = useToast();
  const { state, reload, refresh } = useApiQuery((signal) => categoriesApi.list(signal));
  const [open, setOpen] = useState<Open>(null);
  const ar = i18n.language === 'ar';
  const local = (c: CategoryItem) => (ar ? c.nameAr : c.nameEn);
  const arCell = (c: CategoryItem) => (
    <td key="ar">
      <bdi lang="ar" dir="rtl">{c.nameAr}</bdi>
    </td>
  );
  const enCell = (c: CategoryItem) => (
    <td key="en">
      <bdi lang="en" dir="ltr">{c.nameEn}</bdi>
    </td>
  );

  const actions = (c: CategoryItem) =>
    canManage && (
      <div className="row">
        <Button onClick={() => setOpen({ kind: 'form', category: c })} aria-label={`${t('rename')} ${local(c)}`}>
          {t('rename')}
        </Button>
        <Button variant="danger" onClick={() => setOpen({ kind: 'delete', category: c })} aria-label={`${t('del')} ${local(c)}`}>
          {t('del')}
        </Button>
      </div>
    );

  return (
    <>
      <Breadcrumbs items={[{ label: t('catsTitle') }]} />
      <div className="row title-row">
        <h1 className="spacer">{t('catsTitle')}</h1>
        {canManage && (
          <Button variant="primary" onClick={() => setOpen({ kind: 'form', category: null })}>
            {t('addCat')}
          </Button>
        )}
      </div>
      {state.status === 'loading' && <LoadingState />}
      {state.status === 'error' && <ErrorState onRetry={reload} />}
      {state.status === 'success' && state.data.length === 0 && (
        <div className="card">
          <p>{t('noCatsYet')}</p>
        </div>
      )}
      {state.status === 'success' && state.data.length > 0 && (
        <>
          <table className="only-desktop">
            <thead>
              <tr>
                {/* BUG-11: the name in the page language first, as on mobile */}
                {ar ? <th scope="col">{t('nameAr')}</th> : <th scope="col">{t('nameEn')}</th>}
                {ar ? <th scope="col">{t('nameEn')}</th> : <th scope="col">{t('nameAr')}</th>}
                {canManage && <th scope="col">{t('actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {state.data.map((c) => (
                <tr key={c.id}>
                  {ar ? arCell(c) : enCell(c)}
                  {ar ? enCell(c) : arCell(c)}
                  {canManage && <td>{actions(c)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="only-mobile cards">
            {state.data.map((c) => (
              <li key={c.id} className="item">
                <strong lang={ar ? 'ar' : 'en'}>{local(c)}</strong>
                {/* BUG-15: the line keeps the page side (under the first name); only the name's direction is isolated. */}
                <div className="hint">
                  <bdi lang={ar ? 'en' : 'ar'} dir={ar ? 'ltr' : 'rtl'}>
                    {ar ? c.nameEn : c.nameAr}
                  </bdi>
                </div>
                {actions(c)}
              </li>
            ))}
          </ul>
        </>
      )}
      {open?.kind === 'form' && (
        <CategoryFormDialog
          category={open.category}
          onClose={() => setOpen(null)}
          onSaved={(created) => {
            setOpen(null);
            toast(created ? 'MSG-33' : 'MSG-34');
            refresh();
          }}
        />
      )}
      {open?.kind === 'delete' && (
        <ConfirmDialog
          title={t('delCatTitle')}
          message={t('MSG-20', { name: isolate(local(open.category)) })}
          confirmLabel={t('del')}
          ruleCodes={['MSG-19']}
          onClose={() => setOpen(null)}
          onConfirm={async () => {
            await categoriesApi.remove(open.category.id);
            setOpen(null);
            toast('MSG-35');
            refresh();
          }}
        />
      )}
    </>
  );
}
