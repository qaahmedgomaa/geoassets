import type { ComponentPropsWithRef } from 'react';
import { FieldError, type FieldErrorValue } from './FieldError';

// C-08 SelectField: native select with label and error (as C-05).
export interface SelectFieldProps extends Omit<ComponentPropsWithRef<'select'>, 'id'> {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  error?: FieldErrorValue | null;
}

export function SelectField({ id, label, options, error, required, ...rest }: SelectFieldProps) {
  const errId = `${id}-err`;
  return (
    <>
      <label htmlFor={id}>
        {label} {required && <span className="req" aria-hidden="true">*</span>}
      </label>
      <select
        {...rest}
        id={id}
        className={error ? 'invalid' : undefined}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId : undefined}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FieldError id={errId} error={error} />
    </>
  );
}
