import type { ComponentPropsWithRef, ReactNode } from 'react';
import { FieldError, type FieldErrorValue } from './FieldError';

// C-05 FormField + TextField: label (with * when required) linked to the input, error under it (aria-invalid,
// aria-describedby), required announced (aria-required). Never a placeholder as the only label.
export interface TextFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'id'> {
  id: string;
  label: string;
  error?: FieldErrorValue | null;
  /** Shown under the field, before the error (e.g. the C-09 counter "n / 100"); read with the field. */
  hint?: ReactNode;
}

export function TextField({ id, label, error, hint, required, className, ...rest }: TextFieldProps) {
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  const describedBy = [hint ? hintId : '', error ? errId : ''].filter(Boolean).join(' ') || undefined;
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
        aria-describedby={describedBy}
      />
      {hint && (
        <div className="hint counter" id={hintId}>
          {hint}
        </div>
      )}
      <FieldError id={errId} error={error} />
    </>
  );
}
