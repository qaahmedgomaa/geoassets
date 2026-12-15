import type { ReactNode } from 'react';
import { Route, Routes } from 'react-router';
import { MessagePage } from '../components/MessagePage';
import { AssetDetailsPage } from '../features/assets/AssetDetailsPage';
import { AssetFormPage } from '../features/assets/AssetFormPage';
import { AssetMapPage } from '../features/assets/AssetMapPage';
import { AssetListPage } from '../features/assets/AssetListPage';
import { CategoriesPage } from '../features/categories/CategoriesPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { UsersPage } from '../features/users/UsersPage';
import type { SessionUser } from './session';

// Front-end routes: technical-spec 1.5, in one file. Each screen is added by its task (T-21 form, T-22 map).
// Until then a path shows MSG-40. Guards only hide: the server refuses.
export function AppRoutes({ user }: { user: SessionUser }) {
  const adminOnly = (page: ReactNode) =>
    user.role === 'ADMIN' ? page : <MessagePage message="MSG-17" backTo="/" backLabel="backDash" />;
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/assets" element={<AssetListPage canAdd={user.role === 'ADMIN'} />} />
      <Route path="/assets/map" element={<AssetMapPage canAdd={user.role === 'ADMIN'} />} />
      <Route path="/assets/new" element={adminOnly(<AssetFormPage />)} />
      <Route path="/assets/:id/edit" element={adminOnly(<AssetFormPage />)} />
      <Route path="/assets/:id" element={<AssetDetailsPage isAdmin={user.role === 'ADMIN'} />} />
      <Route path="/categories" element={<CategoriesPage canManage={user.role === 'ADMIN'} />} />
      <Route path="/users" element={adminOnly(<UsersPage ownId={user.id} />)} />
      <Route path="*" element={<MessagePage message="MSG-40" backTo="/" backLabel="backDash" />} />
    </Routes>
  );
}
