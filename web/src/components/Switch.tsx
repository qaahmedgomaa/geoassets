import type { ComponentPropsWithRef } from 'react';

// C-41 Switch (CR-05, DGA switch look): native checkbox with role="switch". Component library only — no GeoAssets
// screen has an on / off setting today (no behaviour change, D-121).
export function Switch({ label, ...rest }: Omit<ComponentPropsWithRef<'input'>, 'type' | 'role'> & { label: string }) {
  return (
    <label className="switch">
      <input type="checkbox" role="switch" {...rest} />
      <span>{label}</span>
    </label>
  );
}
