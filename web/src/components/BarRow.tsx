import type { ReactNode } from 'react';

// C-16 BarRow: label · count · bar (count / total). Not clickable (DQ-03); the bar is decoration, the count is text.
// The bar length is a CSSOM style property (allowed by CSP style-src 'self'; no style attribute in the HTML).
export function BarRow({ label, count, total }: { label: ReactNode; count: number; total: number }) {
  const percent = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="bar-row">
      <span>{label}</span>
      <b>{count}</b>
      <div className="bar" aria-hidden="true">
        <i style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
