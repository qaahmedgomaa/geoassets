import { useTranslation } from 'react-i18next';

// C-26 LoadingState (DR-34): announced politely.
export function LoadingState() {
  const { t } = useTranslation();
  return (
    <p className="hint" role="status">
      {t('loading')}
    </p>
  );
}
