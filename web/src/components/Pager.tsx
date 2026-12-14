import { useTranslation } from 'react-i18next';
import { Button } from './Button';

// C-19 Pager (DQ-02): Previous · "Page x of y" · Next; Previous disabled on the first page, Next on the last.
export function Pager({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (page: number) => void }) {
  const { t } = useTranslation();
  if (totalPages < 1) return null;
  return (
    <nav className="row pager" aria-label={t('page', { p: page, n: totalPages })}>
      <Button disabled={page <= 1} onClick={() => onPage(page - 1)}>
        {t('prev')}
      </Button>
      <span>{t('page', { p: page, n: totalPages })}</span>
      <Button disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        {t('next')}
      </Button>
    </nav>
  );
}
