import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';

// C-33 MapView, error state (DR-07, BUG-13): the map frame stays (striped placeholder) with a neutral card centred in
// it: MSG-29 and "Try again"; SCR-04 adds "Use the list" as an equal button (DR-15). Same for every map (SCR-04, -05, -06).
export function MapError({ variant, onRetry, list }: { variant: 'full' | 'small' | 'pick'; onRetry: () => void; list?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className={`map ${variant} map-failed`}>
      <div className="overlay-msg" role="alert">
        <p>{t('MSG-29')}</p>
        <div className="row actions">
          <Button onClick={onRetry}>{t('tryAgain')}</Button>
          {list}
        </div>
      </div>
    </div>
  );
}
