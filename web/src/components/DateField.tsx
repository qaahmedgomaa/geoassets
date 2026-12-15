import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { displayToIso, isoToDisplay } from '../lib/dates';

// C-07 DateField (design 5.6b, DR-12, DC-02): a text field that always shows and takes DD/MM/YYYY (LTR in both
// languages); the browser's own calendar is only the picker behind it (hidden date input, not focusable). A click on
// the field or the calendar button, or Alt+↓ / F4 in the field, opens the calendar pre-set to the typed date.
export interface DateFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
}

export function DateField({ id, label, value, onChange, invalid = false, describedBy, disabled = false }: DateFieldProps) {
  const { t, i18n } = useTranslation();
  const picker = useRef<HTMLInputElement>(null);

  const open = () => {
    const native = picker.current;
    if (!native || disabled) return;
    native.value = displayToIso(value) ?? '';
    try {
      native.showPicker();
    } catch {
      /* no picker in this browser (or not allowed now): typing still works */
    }
  };

  return (
    <>
      <label htmlFor={id}>{label}</label>
      <div className="datefield" dir="ltr">
        <input
          type="text"
          id={id}
          dir="ltr"
          inputMode="numeric"
          maxLength={10}
          placeholder={t('dateFmt')}
          autoComplete="off"
          value={value}
          disabled={disabled}
          className={invalid ? 'invalid' : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? describedBy : undefined}
          aria-haspopup="dialog"
          aria-keyshortcuts="Alt+ArrowDown F4"
          onChange={(e) => onChange(e.target.value)}
          onClick={open}
          onKeyDown={(e) => {
            if ((e.altKey && e.key === 'ArrowDown') || e.key === 'F4') {
              e.preventDefault();
              open();
            }
          }}
        />
        <input
          ref={picker}
          type="date"
          className="date-native"
          tabIndex={-1}
          aria-hidden="true"
          lang={i18n.language === 'ar' ? 'ar-SA-u-ca-gregory' : 'en-GB'}
          onChange={(e) => {
            if (e.target.value === '') return onChange('');          // BUG-09: the calendar's "Clear" empties the field
            const shown = isoToDisplay(e.target.value);
            if (shown) onChange(shown);
          }}
        />
        <button type="button" className="date-btn" aria-label={t('calOpen')} title={t('calOpen')} disabled={disabled} onClick={open}>
          <span aria-hidden="true">📅</span>
        </button>
      </div>
    </>
  );
}
