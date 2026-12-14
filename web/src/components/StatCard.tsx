// C-15 StatCard: one big number with a label (dashboard total). Not clickable (DQ-03).
export function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="card">
      <div className="hint">{label}</div>
      <div className="big">{value}</div>
    </div>
  );
}
