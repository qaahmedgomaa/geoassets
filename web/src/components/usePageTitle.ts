import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

/** Sets the browser tab title "{page} — GeoAssets" in the current language (catalog key pageTitle). */
export function usePageTitle(page: string): void {
  const { t } = useTranslation();
  const title = t('pageTitle', { page });
  useEffect(() => {
    document.title = title;
  }, [title]);
}
