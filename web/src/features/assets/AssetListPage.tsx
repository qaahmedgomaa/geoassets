import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useApiQuery } from '../../api/useApiQuery';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { FilterBar } from '../../components/FilterBar';
import { LoadingState } from '../../components/LoadingState';
import { Pager } from '../../components/Pager';
import { SegmentedControl } from '../../components/SegmentedControl';
import { StatusBadge } from '../../components/StatusBadge';
import { usePageTitle } from '../../components/usePageTitle';
import { isoToDisplay } from '../../lib/dates';
import { activeCount, filtersQuery, readFilters, type Filters } from '../../lib/filters';
import { assetsApi, type AssetListItem } from './api';
import type { AssetsBackState } from './AssetDetailsPage';

// SCR-03 Assets — List view (REQ-AST-03, -08, -09; DQ-02): search and filters in the URL (shared with the Map view,
// Back works), 20 per page newest first (server), table on >= 600 px with a link on the number (DR-23), cards on
// phones with a link on the name. Empty: MSG-13 (+ Add asset for Admin); no results: MSG-14 + Clear filters.
export function AssetListPage({ canAdd }: { canAdd: boolean }) {
  const { t, i18n } = useTranslation();
  usePageTitle(t('assets'));
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { filters, page } = readFilters(params);
  const query = filtersQuery(filters, page);
  const list = useApiQuery((signal) => assetsApi.list(query, signal), [query]);
  const cats = useApiQuery((signal) => assetsApi.categories(signal));
  const categories = cats.state.status === 'success' ? cats.state.data : [];

  const go = (f: Filters, p = 1) => setParams(new URLSearchParams(filtersQuery(f, p)));
  // Details: "Back to assets" (and the list after a delete) return to this list with its search and filters.
  const back: AssetsBackState = { back: `/assets${query}` };
  const open = (id: number) => navigate(`/assets/${id}`, { state: back });
  const catName = (a: AssetListItem) => (i18n.language === 'ar' ? a.category.nameAr : a.category.nameEn);
  const date = (iso: string) => <span className="num" dir="ltr">{isoToDisplay(iso)}</span>;
  const addAsset = canAdd && (
    <Link className="btn primary" to="/assets/new">
      {t('mAdd')}
    </Link>
  );

  return (
    <>
      <Breadcrumbs items={[{ label: t('assets') }]} />
      <div className="row title-row">
        <h1 className="spacer">{t('assets')}</h1>
        <SegmentedControl
          items={[
            { to: `/assets${filtersQuery(filters)}`, label: t('vList'), current: true },
            { to: `/assets/map${filtersQuery(filters)}`, label: t('vMap'), current: false },
          ]}
        />
        {addAsset}
      </div>
      <FilterBar key={filtersQuery(filters)} filters={filters} categories={categories} onApply={(f) => go(f)} />
      {list.state.status === 'loading' && <LoadingState />}
      {list.state.status === 'error' && <ErrorState onRetry={list.reload} />}
      {list.state.status === 'success' && list.state.data.total === 0 && (
        activeCount(filters) === 0 ? (
          <EmptyState message={t('MSG-13')} action={addAsset} />
        ) : (
          <EmptyState message={t('MSG-14')} action={<Button onClick={() => go({ q: '', categoryId: '', status: '', from: '', to: '' })}>{t('clear')}</Button>} />
        )
      )}
      {list.state.status === 'success' && list.state.data.total > 0 && (
        <>
          <p className="hint" aria-live="polite">
            {t('count', { n: list.state.data.total })}
          </p>
          <table className="only-desktop">
            <thead>
              <tr>
                <th scope="col">{t('number')}</th>
                <th scope="col">{t('name')}</th>
                <th scope="col">{t('category')}</th>
                <th scope="col">{t('status')}</th>
                <th scope="col">{t('regDate')}</th>
              </tr>
            </thead>
            <tbody>
              {list.state.data.items.map((a) => (
                <tr key={a.id} className="click" onClick={() => open(a.id)}>
                  <td>
                    <Link className="rowlink num" dir="ltr" to={`/assets/${a.id}`} state={back} onClick={(e) => e.stopPropagation()}>
                      {a.assetNumber}
                    </Link>
                  </td>
                  <td>
                    <bdi>{a.name}</bdi>
                  </td>
                  <td>
                    <bdi>{catName(a)}</bdi>
                  </td>
                  <td>
                    <StatusBadge status={a.status} />
                  </td>
                  <td>{date(a.registrationDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="only-mobile cards">
            {list.state.data.items.map((a) => (
              <li key={a.id} className="item click" onClick={() => open(a.id)}>
                <div className="row">
                  <strong className="spacer">
                    <Link className="rowlink" to={`/assets/${a.id}`} state={back} onClick={(e) => e.stopPropagation()}>
                      <bdi>{a.name}</bdi>
                    </Link>
                  </strong>
                  <StatusBadge status={a.status} />
                </div>
                <div className="hint">
                  <span className="num" dir="ltr">{a.assetNumber}</span> · <bdi>{catName(a)}</bdi> · {date(a.registrationDate)}
                </div>
              </li>
            ))}
          </ul>
          <Pager page={list.state.data.page} totalPages={list.state.data.totalPages} onPage={(p) => go(filters, p)} />
        </>
      )}
    </>
  );
}
