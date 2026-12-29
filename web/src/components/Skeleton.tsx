// C-42 Skeleton (CR-05, DGA skeleton): placeholder lines while a block loads; hidden from screen readers (the
// C-26 LoadingState announces loading).
export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="skeleton" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className={i === lines - 1 ? 'skeleton-line short' : 'skeleton-line'} />
      ))}
    </div>
  );
}
