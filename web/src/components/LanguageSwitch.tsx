import { useTranslation } from 'react-i18next';
import { useUnsavedGuard } from '../app/unsaved';
import { otherLang, setLang } from '../i18n';

// C-03 LanguageSwitch: labelled with the other language in its own script, lang set to it (DR-44); no flags.
// With unsaved changes in a form, DLG-07 asks first (DQ-05, T-21).
export interface LanguageSwitchProps {
  className?: string;
  asLink?: boolean;
}

export function LanguageSwitch({ className, asLink = false }: LanguageSwitchProps) {
  const { t, i18n } = useTranslation();
  const target = otherLang(i18n.language);
  const guard = useUnsavedGuard();
  const onClick = () => guard(() => void setLang(target));
  return (
    <button type="button" lang={target} className={asLink ? 'side-action' : ['btn', className ?? ''].join(' ').trim()} onClick={onClick}>
      {t('otherLang')}
    </button>
  );
}
