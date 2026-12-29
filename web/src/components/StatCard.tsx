// C-15 StatCard = DGA metric (KPI) card (CR-05): label with a decorative icon, one big number. Not clickable (DQ-03).
export function StatCard({ label, value, icon = '▦' }: { label: string; value: number; icon?: string }) {
  return (
    <div className="metric">
      <div className="metric-head">
        <span className="metric-icon" aria-hidden="true">
          {icon}
        </span>
        <span>{label}</span>
      </div>
      <div className="big">{value}</div>
    </div>
  );
}
