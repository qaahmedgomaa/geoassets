import type { ReactNode } from 'react';

// C-22 Banner: error (role=alert), info and warning (role=status).
export function Banner({ kind, children }: { kind: 'error' | 'info' | 'warning'; children: ReactNode }) {
  return (
    <div className={`banner ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
