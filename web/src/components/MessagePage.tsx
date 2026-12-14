import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { MessageKey } from '../i18n';
import { usePageTitle } from './usePageTitle';

// C-29 MessagePage (SCR-09): a whole page for a stop - MSG-16 asset not found, MSG-17 access denied,
// MSG-40 page not found (DR-51, P-10). One way back.
export interface MessagePageProps {
  message: Extract<MessageKey, 'MSG-16' | 'MSG-17' | 'MSG-40'>;
  backTo: string;
  backLabel: Extract<MessageKey, 'back' | 'backDash'>;
}

export function MessagePage({ message, backTo, backLabel }: MessagePageProps) {
  const { t } = useTranslation();
  usePageTitle(t(message));
  return (
    <section className="card">
      <h1>{t(message)}</h1>
      <Link className="btn primary" to={backTo}>
        {t(backLabel)}
      </Link>
    </section>
  );
}
