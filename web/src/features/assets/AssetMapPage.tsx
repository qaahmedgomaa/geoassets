import { useEffect, useEffectEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useApiQuery } from '../../api/useApiQuery';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { SegmentedControl } from '../../components/SegmentedControl';
import { usePageTitle } from '../../components/usePageTitle';
import { activeCount, EMPTY_FILTERS, filtersQuery, readFilters } from '../../lib/filters';
import type { MapAsset } from '../../map/types';
import { useAssetMap } from '../../map/useAssetMap';
import { assetsApi } from './api';

// SCR-04 Assets — Map view (REQ-MAP-02, -03, -05; NFR-04, NFR-06), T-22 part: the same search and filters as the List
// view (from the URL, shared), every matching active asset as a marker (status colour + shape), clustered when zoomed
// out; initial view Saudi Arabia. Empty: MSG-13 over the map; no results: MSG-14 + Clear filters; map not loaded:
// MSG-29 + Try again + "Use the list" (DR-15). Popup, legend and the filter bar on this page: T-23.
export function AssetMapPage({ canAdd }: { canAdd: boolean }) {
  const { t, i18n } = useTranslation();
  usePageTitle(`${t('assets')} — ${t('vMap')}`);
  const [params, setParams] = useSearchParams();
  const { filters } = readFilters(params);
  const query = filtersQuery(filters);
  const data = useApiQuery((signal) => assetsApi.map(query, signal), [query]);
  const cats = useApiQuery((signal) => assetsApi.categories(signal));
  const el = useRef<HTMLDivElement>(null);
  const { state, map, retry } = useAssetMap(el, 'view', `${t('assets')} — ${t('vMap')}`, {
    status: { GOOD: t('good'), NEEDS_MAINTENANCE: t('maint'), OUT_OF_SERVICE: t('out') },
    cluster: (n) => t('count', { n }),
  });

  const items: MapAsset[] | null =
    data.state.status === 'success' && cats.state.status !== 'loading'
      ? data.state.data.items.map((a) => {
          const c = cats.state.status === 'success' ? cats.state.data.find((x) => x.id === a.c) : undefined;
          return { id: a.id, assetNumber: a.n, name: a.name, categoryName: c ? (i18n.language === 'ar' ? c.nameAr : c.nameEn) : '',
            status: a.s, lat: a.lat, lng: a.lng };
        })
      : null;
  const show = useEffectEvent(() => {
    if (map.current && items) map.current.showAssets(items);
  });
  // Markers follow the map state, the loaded data and the language (category names).
  useEffect(() => {
    if (state === 'ready') show();
  }, [state, map, data.state, cats.state, i18n.language]);
  // T-23 replaces this with the popup (REQ-MAP-04); until then a marker opens the details page.
  const navigate = useNavigate();
  const open = useEffectEvent((id: number) => void navigate(`/assets/${id}`, { state: { back: `/assets/map${query}` } }));
  useEffect(() => {
    if (state === 'ready') map.current?.onAssetOpen((id) => open(id));
  }, [state, map]);

  const total = data.state.status === 'success' ? data.state.data.total : null;
  return (
    <>
      <div className="row title-row">
        <h1 className="spacer">{t('assets')}</h1>
        <SegmentedControl
          items={[
            { to: `/assets${query}`, label: t('vList'), current: false },
            { to: `/assets/map${query}`, label: t('vMap'), current: true },
          ]}
        />
        {canAdd && (
          <Link className="btn primary" to="/assets/new">
            {t('mAdd')}
          </Link>
        )}
      </div>
      {data.state.status === 'error' && <ErrorState onRetry={data.reload} />}
      {total !== null && total > 0 && (
        <p className="hint" aria-live="polite">
          {t('count', { n: total })}
        </p>
      )}
      {state === 'error' && (
        <div className="map-error">
          <ErrorState message="MSG-29" onRetry={retry} />
          <Link to={`/assets${query}`}>{t('useList')}</Link>
        </div>
      )}
      <div className={state === 'error' ? 'map-wrap hidden' : 'map-wrap'}>
        <div ref={el} className="map full" aria-busy={state === 'loading' || data.state.status === 'loading' || undefined} />
        {total === 0 && (
          <div className="map-overlay">
            {activeCount(filters) === 0 ? (
              <EmptyState message={t('MSG-13')} />
            ) : (
              <EmptyState message={t('MSG-14')} action={<Button onClick={() => setParams(new URLSearchParams(filtersQuery(EMPTY_FILTERS)))}>{t('clear')}</Button>} />
            )}
          </div>
        )}
      </div>
    </>
  );
}
