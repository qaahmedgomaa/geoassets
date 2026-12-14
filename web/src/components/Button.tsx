import type { ButtonHTMLAttributes } from 'react';

// C-01 Button (design-system.md): primary · secondary · danger · link. Busy = spinner, aria-busy and disabled (DR-22).
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  busy?: boolean;
}

export function Button({ variant = 'secondary', busy = false, type = 'button', className, disabled, ...rest }: ButtonProps) {
  const classes = ['btn', variant === 'secondary' ? '' : variant, className ?? ''].filter(Boolean).join(' ');
  return <button {...rest} type={type} className={classes} disabled={disabled || busy} aria-busy={busy || undefined} />;
}
