import { useTranslation } from 'react-i18next';

// C-12 StatusBadge (2.3, BR-02): shape + text, never colour alone; wraps between words only (DR-39).
export type AssetStatus = 'GOOD' | 'NEEDS_MAINTENANCE' | 'OUT_OF_SERVICE';
export const STATUSES: readonly AssetStatus[] = ['GOOD', 'NEEDS_MAINTENANCE', 'OUT_OF_SERVICE'];

const VIEW = {
  GOOD: { cls: 's-good', key: 'good' },
  NEEDS_MAINTENANCE: { cls: 's-maint', key: 'maint' },
  OUT_OF_SERVICE: { cls: 's-out', key: 'out' },
} as const;

export function StatusBadge({ status }: { status: AssetStatus }) {
  const { t } = useTranslation();
  const v = VIEW[status];
  return (
    <span className={`badge ${v.cls}`}>
      <span className="shape" aria-hidden="true" />
      <span>{t(v.key)}</span>
    </span>
  );
}
