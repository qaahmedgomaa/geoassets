import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../../api/client';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import type { MessageKey } from '../../i18n';
import { usersApi, type UserItem } from './api';

// DLG-06 "Deactivate user" (confirm variant): MSG-25 with the name; focus on the safe button (Cancel);
// MSG-24 when no active Admin would remain (BR-18).
export function DeactivateDialog({ user, onClose, onDone }: { user: UserItem; onClose: () => void; onDone: () => void }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<MessageKey | null>(null);

  const confirm = async () => {
    setBusy(true);
    setBanner(null);
    try {
      await usersApi.deactivate(user.id);
      onDone();
    } catch (err) {
      const code = err instanceof ApiError ? err.code : undefined;
      if (code === 'MSG-23' || code === 'MSG-24') setBanner(code);
      else if (!(err instanceof ApiError && err.status === 401)) setBanner('MSG-28');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      title={t('deactTitle')}
      onCancel={onClose}
      busy={busy}
      initialFocus="[data-safe]"
      actions={
        <>
          <Button variant="danger" busy={busy} onClick={() => void confirm()}>
            {t('deactivate')}
          </Button>
          <Button data-safe onClick={onClose} disabled={busy}>
            {t('cancel')}
          </Button>
        </>
      }
    >
      {banner && <Banner kind="error">{t(banner)}</Banner>}
      <p>{t('MSG-25', { name: user.fullName })}</p>
    </Dialog>
  );
}
