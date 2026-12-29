import type { ReactNode } from 'react';

// C-27 EmptyState: why there is no data, and what to do (optional action).
export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="card empty">
      <p>{message}</p>
      {action}
    </div>
  );
}
