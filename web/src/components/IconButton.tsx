import type { ComponentPropsWithRef } from 'react';

// C-02 IconButton: 44 x 44, the icon is hidden from screen readers, the name is always set (label = tooltip).
export interface IconButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children' | 'aria-label'> {
  label: string;
  icon: string;
}

export function IconButton({ label, icon, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button {...rest} type={type} className={['btn', 'icon', className ?? ''].filter(Boolean).join(' ')} aria-label={label} title={label}>
      <span aria-hidden="true">{icon}</span>
    </button>
  );
}
