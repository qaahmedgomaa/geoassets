import type { ComponentPropsWithRef } from 'react';
import { FieldError, type FieldErrorValue } from './FieldError';

// C-05 FormField + TextField: label (with * when required) linked to the input, error under it (aria-invalid,
// aria-describedby), required announced (aria-required). Never a placeholder as the only label.
export interface TextFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'id'> {
  id: string;
  label: string;
  error?: FieldErrorValue | null;
}

export function TextField({ id, label, error, required, className, ...rest }: TextFieldProps) {
  const errId = `${id}-err`;
  return (
    <>
      <label htmlFor={id}>
        {label} {required && <span className="req" aria-hidden="true">*</span>}
      </label>
      <input
        type="text"
        {...rest}
        id={id}
        className={[error ? 'invalid' : '', className ?? ''].filter(Boolean).join(' ') || undefined}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId : undefined}
      />
      <FieldError id={errId} error={error} />
    </>
  );
}
