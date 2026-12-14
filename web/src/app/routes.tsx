import { useTranslation } from 'react-i18next';
import { Route, Routes } from 'react-router';
import { MessagePage } from '../components/MessagePage';
import { usePageTitle } from '../components/usePageTitle';

// Front-end routes: technical-spec 1.5, in one file. Each screen is added by its task (T-09 login, T-24 dashboard,
// T-18 list, T-19 details, T-21 form, T-12 categories, T-10 users, T-22 map). Until then a path shows MSG-40.
function DashboardPlaceholder() {
  const { t } = useTranslation();
  usePageTitle(t('mDash'));
  return <h1>{t('mDash')}</h1>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPlaceholder />} />
      <Route path="*" element={<MessagePage message="MSG-40" backTo="/" backLabel="backDash" />} />
    </Routes>
  );
}
