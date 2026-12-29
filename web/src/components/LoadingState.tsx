import { useTranslation } from 'react-i18next';

// C-26 LoadingState (DR-34) = DGA loading (brand spinner) + text; announced politely.
export function LoadingState() {
  const { t } = useTranslation();
  return (
    <div className="loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{t('loading')}</span>
    </div>
  );
}
