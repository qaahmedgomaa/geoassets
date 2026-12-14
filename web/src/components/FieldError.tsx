import { useTranslation } from 'react-i18next';
import type { MessageKey } from '../i18n';

// C-23 FieldError: message under the field, linked with aria-describedby (DR-42).
export interface FieldErrorValue {
  code: MessageKey;
  params?: Record<string, string | number>;
}

export function FieldError({ id, error }: { id: string; error?: FieldErrorValue | null }) {
  const { t } = useTranslation();
  if (!error) return null;
  const translate = t as unknown as (key: string, options?: Record<string, string | number>) => string;
  return (
    <div className="err" id={id}>
      {translate(error.code, error.params)}
    </div>
  );
}
