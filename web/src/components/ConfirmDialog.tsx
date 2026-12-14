import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../api/client';
import type { MessageKey } from '../i18n';
import { Banner } from './Banner';
import { Button } from './Button';
import { Dialog } from './Dialog';

// C-32 Dialog, confirm variant (DLG-02, DLG-04, DLG-06): danger action + safe default (focus on Cancel); a refused
// action shows its rule message (e.g. MSG-19, MSG-24) in the dialog; other failures MSG-28. 401 is handled by the
// session (login + MSG-05).
export interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  /** Rule messages the server may answer with; shown as they are. */
  ruleCodes: MessageKey[];
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export function ConfirmDialog({ title, message, confirmLabel, ruleCodes, onConfirm, onClose }: ConfirmDialogProps) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<MessageKey | null>(null);

  const confirm = async () => {
    setBusy(true);
    setBanner(null);
    try {
      await onConfirm();
    } catch (err) {
      const code = err instanceof ApiError ? (err.code as MessageKey | undefined) : undefined;
      if (code && ruleCodes.includes(code)) setBanner(code);
      else if (!(err instanceof ApiError && err.status === 401)) setBanner('MSG-28');
      setBusy(false);
    }
  };

  return (
    <Dialog
      title={title}
      onCancel={onClose}
      busy={busy}
      initialFocus="[data-safe]"
      actions={
        <>
          <Button variant="danger" busy={busy} onClick={() => void confirm()}>
            {confirmLabel}
          </Button>
          <Button data-safe onClick={onClose} disabled={busy}>
            {t('cancel')}
          </Button>
        </>
      }
    >
      {banner && <Banner kind="error">{t(banner)}</Banner>}
      <p>{message}</p>
    </Dialog>
  );
}
