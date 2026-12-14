import { Link } from 'react-router';

// C-04 SegmentedControl: two joined links (List | Map), the selected one has aria-current="page" (DR-33).
export function SegmentedControl({ items }: { items: { to: string; label: string; current: boolean }[] }) {
  return (
    <span className="seg">
      {items.map((i) => (
        <Link key={i.label} to={i.to} className={i.current ? 'on' : undefined} aria-current={i.current ? 'page' : undefined}>
          {i.label}
        </Link>
      ))}
    </span>
  );
}
