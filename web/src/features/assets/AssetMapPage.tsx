import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { useApiQuery } from '../../api/useApiQuery';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { MapError } from '../../components/MapError';
import { FilterBar } from '../../components/FilterBar';
import { SegmentedControl } from '../../components/SegmentedControl';
import { STATUSES, StatusBadge } from '../../components/StatusBadge';
import { usePageTitle } from '../../components/usePageTitle';
import { activeCount, EMPTY_FILTERS, filtersQuery, readFilters, type Filters } from '../../lib/filters';
import type { MapAsset, ScreenPoint } from '../../map/types';
import { useAssetMap } from '../../map/useAssetMap';
import { assetsApi, type MapData } from './api';
import type { AssetsBackState } from './AssetDetailsPage';

// SCR-04 Assets — Map view (REQ-MAP-02 … -05; NFR-04, NFR-06): the same filter bar as the List view (values in the
// URL, shared), the legend as a row above the map (DR-06), every matching active asset as a marker (status colour +
// shape), clustered when zoomed out; initial view Saudi Arabia. A marker opens the popup (C-36): number, name,
// category, status, thumbnail or MSG-31, "View details" — no Edit / Delete for any role (REQ-MAP-04 AC2). Next to the
// marker from 600 px, a bottom sheet on phones. It closes on the same marker, Escape or when the map moves.
// Empty: MSG-13 over the map; no results: MSG-14 + Clear filters; map not loaded: MSG-29 + Try again + "Use the list"
// (DR-15).
type MapItem = MapData['items'][number];
export function AssetMapPage({ canAdd }: { canAdd: boolean }) {
  const { t, i18n } = useTranslation();
  usePageTitle(`${t('assets')} — ${t('vMap')}`);
  const [params, setParams] = useSearchParams();
  const { filters } = readFilters(params);
  const query = filtersQuery(filters);
  const data = useApiQuery((signal) => assetsApi.map(query, signal), [query]);
  const cats = useApiQuery((signal) => assetsApi.categories(signal));
  const el = useRef<HTMLDivElement>(null);
  const { state, map, mounted, retry } = useAssetMap(el, 'view', `${t('assets')} — ${t('vMap')}`, {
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
  }, [state, map, mounted, data.state, cats.state, i18n.language]);

  // C-36 popup: one at a time; the element that had focus (the marker button) gets it back on Escape.
  const [popup, setPopup] = useState<{ item: MapItem; at: ScreenPoint } | null>(null);
  const opener = useRef<Element | null>(null);
  const open = useEffectEvent((id: number, at: ScreenPoint) => {
    if (popup?.item.id === id) return setPopup(null);
    const item = data.state.status === 'success' ? data.state.data.items.find((a) => a.id === id) : undefined;
    opener.current = document.activeElement;
    setPopup(item ? { item, at } : null);
  });
  const moved = useEffectEvent(() => setPopup(null));
  useEffect(() => {
    if (state !== 'ready') return;
    map.current?.onAssetOpen((id, at) => open(id, at));
    map.current?.onViewChange(() => moved());
  }, [state, map, mounted]);
  const popupEl = useRef<HTMLDivElement>(null);
  // From 600 px: beside the marker (the side with room), vertically centred on it, always inside the map; measured
  // after render (its height depends on the name). Phones: a bottom sheet (CSS), the position is ignored.
  useLayoutEffect(() => {
    const box = popupEl.current;
    const mapBox = el.current;
    if (!box || !mapBox || !popup) return;
    const { x, y } = popup.at;
    const w = box.offsetWidth;
    const h = box.offsetHeight;
    const left = x + 16 + w <= mapBox.clientWidth - 8 ? x + 16 : Math.max(8, x - 16 - w);
    const top = Math.max(8, Math.min(y - h / 2, mapBox.clientHeight - h - 8));
    box.style.left = `${Math.round(left)}px`;                       // CSSOM: allowed by the CSP
    box.style.top = `${Math.round(top)}px`;
    box.focus({ preventScroll: true });                             // next to the visible marker; the page stays put
  }, [popup]);
  const closeByKey = () => {
    setPopup(null);
    if (opener.current instanceof HTMLElement && opener.current.isConnected) opener.current.focus();
  };
  const go = (f: Filters) => {
    setPopup(null);
    setParams(new URLSearchParams(filtersQuery(f)));
  };
  const back: AssetsBackState = { back: `/assets/map${query}` };
  const catName = (c: number) => {
    const cat = cats.state.status === 'success' ? cats.state.data.find((x) => x.id === c) : undefined;
    return cat ? (i18n.language === 'ar' ? cat.nameAr : cat.nameEn) : '';
  };

  const total = data.state.status === 'success' ? data.state.data.total : null;
  return (
    <>
      <Breadcrumbs items={[{ label: t('assets') }]} />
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
      <FilterBar key={query} filters={filters} categories={cats.state.status === 'success' ? cats.state.data : []} onApply={go} />
      {data.state.status === 'error' && <ErrorState onRetry={data.reload} />}
      {state !== 'error' && total !== null && total > 0 && (
        <p className="hint" aria-live="polite">
          {t('count', { n: total })}
        </p>
      )}
      {state === 'error' && (
        <MapError
          variant="full"
          onRetry={retry}
          list={
            <Link className="btn" to={`/assets${query}`}>
              {t('useList')}
            </Link>
          }
        />
      )}
      {state !== 'error' && (
        <div className="legend" role="group" aria-labelledby="legend-title">
          <strong id="legend-title">{t('legend')}</strong>
          {STATUSES.map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
        </div>
      )}
      <div className={state === 'error' ? 'map-wrap hidden' : 'map-wrap'}>
        <div ref={el} className="map full" aria-busy={state === 'loading' || data.state.status === 'loading' || undefined} />
        {popup && (
          <div
            ref={popupEl}
            className="popup"
            role="dialog"
            aria-label={popup.item.n}
            tabIndex={-1}
            onKeyDown={(e) => {
              if (e.key === 'Escape') closeByKey();
            }}
          >
            <div className="thumb">
              {popup.item.img ? (
                <img src={assetsApi.thumbnailUrl({ id: popup.item.id, imageVersion: popup.item.img })} alt={t('photoOf', { name: popup.item.name })} />
              ) : (
                <span>{t('MSG-31')}</span>
              )}
            </div>
            <div className="num" dir="ltr">
              {popup.item.n}
            </div>
            <strong>
              <bdi>{popup.item.name}</bdi>
            </strong>
            <div>
              <bdi>{catName(popup.item.c)}</bdi>
            </div>
            <StatusBadge status={popup.item.s} />
            <Link to={`/assets/${popup.item.id}`} state={back}>
              {t('details')}
            </Link>
          </div>
        )}
        {total === 0 && (
          <div className="map-overlay">
            {activeCount(filters) === 0 ? (
              <EmptyState message={t('MSG-13')} />
            ) : (
              <EmptyState message={t('MSG-14')} action={<Button onClick={() => go(EMPTY_FILTERS)}>{t('clear')}</Button>} />
            )}
          </div>
        )}
      </div>
    </>
  );
}
