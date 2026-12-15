import { useState, type ComponentPropsWithRef } from 'react';
import { useTranslation } from 'react-i18next';
import { FieldError, type FieldErrorValue } from './FieldError';

// C-06 PasswordField (design 5.6c, DR-19): masked by default; the toggle at the field's end shows / hides it, its
// name follows the action (Show / Hide password) with aria-pressed. maskSignal: change it to mask again (after submit).
// Direction follows the language like the prototype (BUG-04 #63): never force LTR here, or the padding and the toggle
// end up on opposite sides in Arabic.
export interface PasswordFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'id' | 'type'> {
  id: string;
  label: string;
  error?: FieldErrorValue | null;
  maskSignal?: number;
}

function Eye({ off }: { off: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" />}
    </svg>
  );
}

export function PasswordField({ id, label, error, required, maskSignal = 0, ...rest }: PasswordFieldProps) {
  const { t } = useTranslation();
  const [shown, setShown] = useState(false);
  const [lastSignal, setLastSignal] = useState(maskSignal);
  if (lastSignal !== maskSignal) {
    setLastSignal(maskSignal); // masked again after submit (5.6c)
    setShown(false);
  }
  const errId = `${id}-err`;
  const toggleLabel = t(shown ? 'hidePw' : 'showPw');
  return (
    <>
      <label htmlFor={id}>
        {label} {required && <span className="req" aria-hidden="true">*</span>}
      </label>
      <div className="pw">
        <input
          {...rest}
          id={id}
          type={shown ? 'text' : 'password'}
          className={error ? 'invalid' : undefined}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
        />
        <button
          type="button"
          className="pw-toggle"
          aria-controls={id}
          aria-pressed={shown}
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={() => setShown((s) => !s)}
        >
          <Eye off={shown} />
        </button>
      </div>
      <FieldError id={errId} error={error} />
    </>
  );
}
