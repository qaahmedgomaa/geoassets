import { useTranslation } from 'react-i18next';

// C-39 Footer (CR-05, DGA footer, light): the app name only — no government logo, registration number or links (D-114).
export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="footer">
      <div className="footer-content">
        <span>{t('app')}</span>
      </div>
    </footer>
  );
}
