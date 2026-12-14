import { useTranslation } from 'react-i18next';
import { otherLang, setLang } from '../i18n';

// C-03 LanguageSwitch: labelled with the other language in its own script, lang set to it (DR-44); no flags.
// The unsaved-changes check of SCR-06 (DQ-05) is passed in as beforeSwitch by the form (T-21).
export interface LanguageSwitchProps {
  className?: string;
  asLink?: boolean;
  beforeSwitch?: () => boolean;
}

export function LanguageSwitch({ className, asLink = false, beforeSwitch }: LanguageSwitchProps) {
  const { t, i18n } = useTranslation();
  const target = otherLang(i18n.language);
  const onClick = () => {
    if (beforeSwitch && !beforeSwitch()) return;
    void setLang(target);
  };
  return (
    <button type="button" lang={target} className={asLink ? 'side-action' : ['btn', className ?? ''].join(' ').trim()} onClick={onClick}>
      {t('otherLang')}
    </button>
  );
}
