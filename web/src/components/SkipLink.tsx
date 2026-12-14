import { useTranslation } from 'react-i18next';

// C-25 SkipLink (DR-28): first focusable element; moves focus to the main area.
export function SkipLink({ target = 'main' }: { target?: string }) {
  const { t } = useTranslation();
  return (
    <a
      className="skip"
      href={`#${target}`}
      onClick={(e) => {
        e.preventDefault();
        document.getElementById(target)?.focus();
      }}
    >
      {t('skip')}
    </a>
  );
}
