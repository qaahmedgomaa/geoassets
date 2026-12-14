import { useTranslation } from 'react-i18next';
import { Banner } from './Banner';
import { Button } from './Button';

// C-28 ErrorState: MSG-28 in an error banner + "Try again".
export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <Banner kind="error">
      <p>{t('MSG-28')}</p>
      <Button onClick={onRetry}>{t('tryAgain')}</Button>
    </Banner>
  );
}
