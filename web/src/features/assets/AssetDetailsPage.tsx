import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useApiQuery } from '../../api/useApiQuery';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { MessagePage } from '../../components/MessagePage';
import { SmallMap } from '../../components/SmallMap';
import { formatLatLng } from '../../components/LocationPicker';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../components/Toast';
import { usePageTitle } from '../../components/usePageTitle';
import { isoToDisplay } from '../../lib/dates';
import { assetsApi, type AssetDetails } from './api';
import { isolate } from '../../lib/bidi';

/** Router state from the list: where "Back to assets" goes (the list with its search and filters). */
export interface AssetsBackState {
  back: string;
}

// SCR-05 Asset details (REQ-AST-04, BR-04): all data of one active asset; image or "No image" (MSG-31); small map
// (MSG-29 + Try again if it cannot load; the rest is still shown). Admin: Edit (→ SCR-06, T-21) and Delete (DLG-02,
// MSG-11, focus on Cancel) → list with MSG-12 (REQ-AST-06). Not found or archived → MSG-16 (REQ-AST-04 AC3).
export function AssetDetailsPage({ isAdmin }: { isAdmin: boolean }) {
  const { id: raw } = useParams();
  const id = /^\d+$/.test(raw ?? '') ? Number(raw) : null;
  if (id === null) return <MessagePage message="MSG-40" backTo="/" backLabel="backDash" />;
  return <Details key={id} id={id} isAdmin={isAdmin} />;
}

function Details({ id, isAdmin }: { id: number; isAdmin: boolean }) {
  const { t } = useTranslation();
  const location = useLocation();
  const back = (location.state as AssetsBackState | null)?.back ?? '/assets';
  const query = useApiQuery((signal) => assetsApi.get(id, signal), [id]);
  const { state } = query;
  usePageTitle(state.status === 'success' ? state.data.name : t('assets'));

  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') {
    if (state.error.status === 404) return <MessagePage message="MSG-16" backTo={back} backLabel="back" />;
    return <ErrorState onRetry={query.reload} />;
  }
  return <View asset={state.data} isAdmin={isAdmin} back={back} />;
}

function View({ asset: a, isAdmin, back }: { asset: AssetDetails; isAdmin: boolean; back: string }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const [deleting, setDeleting] = useState(false);
  const arrow = i18n.language === 'ar' ? '→' : '←';
  const actions = (
    <>
      <Link className="btn" to={`/assets/${a.id}/edit`} state={{ back }}>
        {t('edit')}
      </Link>
      <Button variant="danger" onClick={() => setDeleting(true)}>
        {t('del')}
      </Button>
    </>
  );

  return (
    <>
      <Breadcrumbs items={[{ label: t('assets'), to: back }, { label: a.name }]} />
      <Link to={back} className="back">
        <span aria-hidden="true">{arrow}</span> {t('back')}
      </Link>
      <div className="row title-row details-title">
        <h1 className="spacer">
          <bdi>{a.name}</bdi>
        </h1>
        <StatusBadge status={a.status} />
        {isAdmin && <span className="row only-desktop">{actions}</span>}
      </div>
      <div className="grid2">
        <div className="card">
          <dl className="dl">
            <dt>{t('number')}</dt>
            <dd>
              <span className="num" dir="ltr">
                {a.assetNumber}
              </span>
            </dd>
            <dt>{t('name')}</dt>
            <dd>
              <bdi>{a.name}</bdi>
            </dd>
            <dt>{t('category')}</dt>
            <dd>
              <bdi>{i18n.language === 'ar' ? a.category.nameAr : a.category.nameEn}</bdi>
            </dd>
            <dt>{t('status')}</dt>
            <dd>
              <StatusBadge status={a.status} />
            </dd>
            <dt>{t('coords')}</dt>
            <dd>
              <span dir="ltr">{formatLatLng({ lat: a.latitude, lng: a.longitude })}</span>
            </dd>
            <dt>{t('notes')}</dt>
            <dd className="notes">{a.notes ? <bdi>{a.notes}</bdi> : t('none')}</dd>
            <dt>{t('regDate')}</dt>
            <dd>
              <span className="num" dir="ltr">
                {isoToDisplay(a.registrationDate)}
              </span>
            </dd>
          </dl>
        </div>
        <div>
          <div className="photo">
            {a.hasImage ? <img src={assetsApi.imageUrl(a)} alt={t('photoOf', { name: a.name })} /> : <span>{t('MSG-31')}</span>}
          </div>
          <SmallMap at={{ lat: a.latitude, lng: a.longitude }} />
        </div>
      </div>
      {isAdmin && <div className="row only-mobile bottom-actions">{actions}</div>}
      {deleting && (
        <ConfirmDialog
          title={t('delAssetTitle')}
          message={t('MSG-11', { number: isolate(a.assetNumber), name: isolate(a.name) })}
          confirmLabel={t('del')}
          ruleCodes={['MSG-16']}
          onConfirm={async () => {
            await assetsApi.remove(a.id);
            toast('MSG-12');
            void navigate(back);
          }}
          onClose={() => setDeleting(false)}
        />
      )}
    </>
  );
}
