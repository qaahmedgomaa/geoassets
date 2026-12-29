import { useTranslation } from 'react-i18next';
import { useApiQuery } from '../../api/useApiQuery';
import { BarRow } from '../../components/BarRow';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { StatCard } from '../../components/StatCard';
import { STATUSES, StatusBadge } from '../../components/StatusBadge';
import { usePageTitle } from '../../components/usePageTitle';
import { dashboardApi } from './api';

// SCR-02 Dashboard (REQ-DSH-01 ... 03): total, by status, by category; active assets only (BR-04, server).
// Loaded on every visit, so it is right after add / delete. Counts are not clickable (DQ-03).
export function DashboardPage() {
  const { t, i18n } = useTranslation();
  usePageTitle(t('mDash'));
  const { state, reload } = useApiQuery((signal) => dashboardApi.get(signal));

  return (
    <>
      <div className="row title-row">
        <h1 className="spacer">{t('mDash')}</h1>
      </div>
      {state.status === 'loading' && <LoadingState />}
      {state.status === 'error' && <ErrorState onRetry={reload} />}
      {state.status === 'success' && (
        <>
          <StatCard label={t('total')} value={state.data.total} />
          <div className="grid2">
            <section className="card">
              <h2>{t('byStatus')}</h2>
              {STATUSES.map((s) => (
                <BarRow key={s} label={<StatusBadge status={s} />} count={state.data.byStatus[s]} total={state.data.total} />
              ))}
            </section>
            <section className="card">
              <h2>{t('byCat')}</h2>
              {state.data.byCategory.length === 0 ? (
                <p>{t('none')}</p>
              ) : (
                state.data.byCategory.map((c) => (
                  <BarRow
                    key={c.id}
                    label={<bdi>{i18n.language === 'ar' ? c.nameAr : c.nameEn}</bdi>}
                    count={c.count}
                    total={state.data.total}
                  />
                ))
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
