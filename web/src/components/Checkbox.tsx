import type { ComponentPropsWithRef } from 'react';

// C-40 Checkbox (CR-05, DGA checkbox look): native checkbox inside its label. Component library only — no GeoAssets
// screen has a checkbox today (no behaviour change, D-121).
export function Checkbox({ label, ...rest }: Omit<ComponentPropsWithRef<'input'>, 'type'> & { label: string }) {
  return (
    <label className="checkbox">
      <input type="checkbox" {...rest} />
      <span>{label}</span>
    </label>
  );
}
