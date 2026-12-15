import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { usersApi, type UserItem } from './api';
import { isolate } from '../../lib/bidi';

// DLG-06 "Deactivate user": MSG-25 with the name; MSG-23 / MSG-24 when refused (BR-17, BR-18).
export function DeactivateDialog({ user, onClose, onDone }: { user: UserItem; onClose: () => void; onDone: () => void }) {
  const { t } = useTranslation();
  return (
    <ConfirmDialog
      title={t('deactTitle')}
      message={t('MSG-25', { name: isolate(user.fullName) })}
      confirmLabel={t('deactivate')}
      ruleCodes={['MSG-23', 'MSG-24']}
      onClose={onClose}
      onConfirm={async () => {
        await usersApi.deactivate(user.id);
        onDone();
      }}
    />
  );
}
