import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../../api/client';
import { useApiQuery } from '../../api/useApiQuery';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { useToast } from '../../components/Toast';
import { UserStatusBadge } from '../../components/UserStatusBadge';
import { usePageTitle } from '../../components/usePageTitle';
import type { MessageKey } from '../../i18n';
import { usersApi, type UserItem } from './api';
import { DeactivateDialog } from './DeactivateDialog';
import { UserFormDialog } from './UserFormDialog';

// SCR-08 Users (REQ-USR-03 ... 05, FLOW-07): Admin only (the route sends a Viewer to SCR-09 MSG-17).
// Table on >= 600 px, cards on phones. Create / Edit -> DLG-05; Deactivate (other active users) -> DLG-06;
// Reactivate at once, no confirmation (DQ-08). No delete (BR-19). Success -> toast (DR-09).
type Open = { kind: 'form'; user: UserItem | null } | { kind: 'deactivate'; user: UserItem } | null;

export function UsersPage({ ownId }: { ownId: number }) {
  const { t } = useTranslation();
  usePageTitle(t('usersTitle'));
  const toast = useToast();
  const { state, reload, refresh } = useApiQuery((signal) => usersApi.list(signal));
  const [open, setOpen] = useState<Open>(null);
  const [banner, setBanner] = useState<MessageKey | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const reactivate = async (u: UserItem) => {
    setBusyId(u.id);
    setBanner(null);
    try {
      await usersApi.reactivate(u.id);
      toast('MSG-38');
      refresh();
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 401)) setBanner(err instanceof ApiError && err.code === 'MSG-23' ? 'MSG-23' : 'MSG-28');
    } finally {
      setBusyId(null);
    }
  };

  const role = (u: UserItem) => t(u.role === 'ADMIN' ? 'rAdmin' : 'rViewer');
  const actions = (u: UserItem) => (
    <div className="row">
      <Button onClick={() => setOpen({ kind: 'form', user: u })} aria-label={`${t('edit')} ${u.fullName}`}>
        {t('edit')}
      </Button>
      {u.id !== ownId && u.isActive && (
        <Button variant="danger" onClick={() => setOpen({ kind: 'deactivate', user: u })} aria-label={`${t('deactivate')} ${u.fullName}`}>
          {t('deactivate')}
        </Button>
      )}
      {!u.isActive && (
        <Button busy={busyId === u.id} onClick={() => void reactivate(u)} aria-label={`${t('reactivate')} ${u.fullName}`}>
          {t('reactivate')}
        </Button>
      )}
    </div>
  );
  const name = (u: UserItem) => (
    <>
      <bdi>{u.fullName}</bdi> {u.id === ownId && <span className="hint">{t('you')}</span>}
    </>
  );

  return (
    <>
      <Breadcrumbs items={[{ label: t('usersTitle') }]} />
      <div className="row title-row">
        <h1 className="spacer">{t('usersTitle')}</h1>
        <Button variant="primary" onClick={() => setOpen({ kind: 'form', user: null })}>
          {t('createUser')}
        </Button>
      </div>
      {banner && <Banner kind="error">{t(banner)}</Banner>}
      {state.status === 'loading' && <LoadingState />}
      {state.status === 'error' && <ErrorState onRetry={reload} />}
      {state.status === 'success' && (
        <>
          <table className="only-desktop">
            <thead>
              <tr>
                <th scope="col">{t('fullName')}</th>
                <th scope="col">{t('username')}</th>
                <th scope="col">{t('role')}</th>
                <th scope="col">{t('status')}</th>
                <th scope="col">{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {state.data.map((u) => (
                <tr key={u.id}>
                  <td>{name(u)}</td>
                  <td>
                    <bdi dir="ltr">{u.username}</bdi>
                  </td>
                  <td>{role(u)}</td>
                  <td>
                    <UserStatusBadge active={u.isActive} />
                  </td>
                  <td>{actions(u)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="only-mobile cards">
            {state.data.map((u) => (
              <li key={u.id} className="item">
                <div className="row">
                  <strong className="spacer">{name(u)}</strong>
                  <UserStatusBadge active={u.isActive} />
                </div>
                <div className="hint">
                  <bdi dir="ltr">{u.username}</bdi> · {role(u)}
                </div>
                {actions(u)}
              </li>
            ))}
          </ul>
        </>
      )}
      {open?.kind === 'form' && (
        <UserFormDialog
          user={open.user}
          ownId={ownId}
          onClose={() => setOpen(null)}
          onSaved={(created) => {
            setOpen(null);
            toast(created ? 'MSG-36' : 'MSG-30');
            refresh();
          }}
        />
      )}
      {open?.kind === 'deactivate' && (
        <DeactivateDialog
          user={open.user}
          onClose={() => setOpen(null)}
          onDone={() => {
            setOpen(null);
            toast('MSG-37');
            refresh();
          }}
        />
      )}
    </>
  );
}
