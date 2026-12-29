import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

// C-38 Breadcrumbs (CR-05, DGA breadcrumbs pattern): Home > section > current page. Links only to existing screens
// (D-121); the last item is the current page (aria-current, not a link).
export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = useTranslation();
  const all: Crumb[] = [{ label: t('home'), to: '/' }, ...items];
  return (
    <nav className="breadcrumbs" aria-label={t('breadcrumb')}>
      <ol>
        {all.map((c, i) =>
          i === all.length - 1 || !c.to ? (
            <li key={i} aria-current={i === all.length - 1 ? 'page' : undefined}>
              <bdi>{c.label}</bdi>
            </li>
          ) : (
            <li key={i}>
              <Link to={c.to}>
                <bdi>{c.label}</bdi>
              </Link>
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
