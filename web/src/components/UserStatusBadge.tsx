import { useTranslation } from 'react-i18next';

// C-13 UserStatusBadge (DR-27): pill with a symbol (✓ / –, from CSS) and text.
export function UserStatusBadge({ active }: { active: boolean }) {
  const { t } = useTranslation();
  return <span className={active ? 'ustat on' : 'ustat off'}>{t(active ? 'active' : 'inactive')}</span>;
}
