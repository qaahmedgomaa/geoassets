import { useTranslation } from 'react-i18next';
import type { MessageKey } from '../i18n';
import { Banner } from './Banner';
import { Button } from './Button';

// C-28 ErrorState: MSG-28 (or the screen's own message, e.g. MSG-29 for a map) in an error banner + "Try again".
export function ErrorState({ onRetry, message = 'MSG-28' }: { onRetry: () => void; message?: MessageKey }) {
  const { t } = useTranslation();
  return (
    <Banner kind="error">
      <p>{t(message)}</p>
      <Button onClick={onRetry}>{t('tryAgain')}</Button>
    </Banner>
  );
}
