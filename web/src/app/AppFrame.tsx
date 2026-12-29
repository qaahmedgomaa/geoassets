import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import type { MessageKey } from '../i18n';
import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { LanguageSwitch } from '../components/LanguageSwitch';
import { Footer } from '../components/Footer';
import { SkipLink } from '../components/SkipLink';
import type { SessionUser } from './session';

// Main menu: design.md 1.2. Admin-only items are hidden for the Viewer (BR-12); the server refuses them anyway.
interface MenuItem {
  to: string;
  label: MessageKey;
  adminOnly?: boolean;
}

export const MENU: readonly MenuItem[] = [
  { to: '/', label: 'mDash' },
  { to: '/assets', label: 'mList' },
  { to: '/assets/map', label: 'mMap' },
  { to: '/assets/new', label: 'mAdd', adminOnly: true },
  { to: '/categories', label: 'mCats' },
  { to: '/users', label: 'mUsers', adminOnly: true },
];

export interface AppFrameProps {
  user: SessionUser | null;
  onLogout?: () => void;
  children: ReactNode;
}

// C-30 TopBar (DGA header) + C-31 SideNav / Drawer (DGA side panel) + C-25 SkipLink + C-39 Footer (CR-05).
// Below 1024 px the menu is a drawer from the start side.
export function AppFrame({ user, onLogout, children }: AppFrameProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const isAdmin = user?.role === 'ADMIN';

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) menuButton.current?.focus(); // DR-29: focus back to the menu button
  };

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus(); // DR-29: opening moves focus to the close button
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <SkipLink />
      <header className="topbar">
        <IconButton
          ref={menuButton}
          className="menu-btn"
          icon="☰"
          label={t('menu')}
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen(true)}
        />
        <span className="brand">
          <span className="brand-mark" aria-hidden="true">
            G
          </span>
          <span>{t('app')}</span>
        </span>
        {user && (
          <span className="who">
            <bdi>{user.fullName}</bdi>
            <span>{t(isAdmin ? 'rAdmin' : 'rViewer')}</span>
          </span>
        )}
        <LanguageSwitch className="lang-top" />
        {onLogout && (
          <Button className="logout-top" onClick={onLogout}>
            {t('logout')}
          </Button>
        )}
      </header>
      <div className="layout">
        <div className={open ? 'backdrop open' : 'backdrop'} onClick={() => close(true)} aria-hidden="true" />
        <nav id="main-menu" className={open ? 'side open' : 'side'} aria-label={t('menu')}>
          <div className="drawer-close">
            <IconButton ref={closeButton} icon="✕" label={t('closeMenu')} onClick={() => close(true)} />
          </div>
          {MENU.filter((m) => isAdmin || !m.adminOnly).map((m) => (
            <NavLink key={m.to} to={m.to} end onClick={() => setOpen(false)}>
              {t(m.label)}
            </NavLink>
          ))}
          <div className="drawer-extra">
            {user && (
              <div className="hint">
                <bdi>{user.fullName}</bdi>
              </div>
            )}
            <LanguageSwitch asLink />
            {onLogout && (
              <button type="button" className="side-action" onClick={onLogout}>
                {t('logout')}
              </button>
            )}
          </div>
        </nav>
        <div className="main-col">
          <main className="content" id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </div>
      </div>
    </>
  );
}
