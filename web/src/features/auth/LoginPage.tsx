import { useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../../api/client';
import { Banner } from '../../components/Banner';
import { Footer } from '../../components/Footer';
import { Button } from '../../components/Button';
import type { FieldErrorValue } from '../../components/FieldError';
import { LanguageSwitch } from '../../components/LanguageSwitch';
import { PasswordField } from '../../components/PasswordField';
import { TextField } from '../../components/TextField';
import { usePageTitle } from '../../components/usePageTitle';
import type { MessageKey } from '../../i18n';
import { useSession } from '../../app/session';
import { authApi } from './api';

// SCR-01 Login (design.md, FLOW-01): username any letter case (BR-22), password masked with a toggle (DR-19),
// MSG-01 per empty field, MSG-03 / MSG-04 as a banner (does not say which field is wrong), MSG-05 when a session
// ended, busy while checking. No sign-up and no "forgot password" (BR-10).
type Errors = { username?: FieldErrorValue; password?: FieldErrorValue };

export function LoginPage({ sessionEnded }: { sessionEnded: boolean }) {
  const { t } = useTranslation();
  const { signedIn } = useSession();
  usePageTitle(t('loginTitle'));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState<MessageKey | null>(sessionEnded ? 'MSG-05' : null);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [maskSignal, setMaskSignal] = useState(0);
  const userRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);

  const validate = (u: string, p: string): Errors => ({
    ...(u.trim() ? {} : { username: { code: 'MSG-01' } }),
    ...(p ? {} : { password: { code: 'MSG-01' } }),
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setMaskSignal((n) => n + 1); // masked again after "Log in" (5.6c)
    setBanner(null);
    setSubmitted(true);
    const found = validate(username, password);
    setErrors(found);
    if (found.username) return userRef.current?.focus();
    if (found.password) return passRef.current?.focus();

    setBusy(true);
    try {
      signedIn(await authApi.login(username, password));
    } catch (err) {
      const code = err instanceof ApiError ? err.code : undefined;
      if (code === 'MSG-03' || code === 'MSG-04') {
        setPassword(''); // fields not cleared, except the password
        setBanner(code);
      } else if (err instanceof ApiError && err.fields.length > 0) {
        setErrors(Object.fromEntries(err.fields.map((f) => [f.field, { code: f.code as MessageKey }])));
      } else {
        setBanner('MSG-28');
      }
    } finally {
      setBusy(false);
    }
  };

  const recheck = (field: keyof Errors) => {
    // after the first submit, a field is checked again when leaving it (design 5.6)
    if (!submitted) return;
    const found = validate(username, password);
    setErrors((prev) => ({ ...prev, [field]: found[field] }));
  };

  return (
    <>
    <header className="topbar">
      <span className="brand">
        <span className="brand-mark" aria-hidden="true">
          G
        </span>
        <span>{t('app')}</span>
      </span>
    </header>
    <main className="login-wrap" id="main" tabIndex={-1}>
      <div className="card">
        <div className="row title-row">
          <h1 className="spacer">{t('loginTitle')}</h1>
          <LanguageSwitch />
        </div>
        {banner && <Banner kind={banner === 'MSG-05' ? 'info' : 'error'}>{t(banner)}</Banner>}
        <form onSubmit={submit} noValidate>
          <TextField
            ref={userRef}
            id="login-username"
            label={t('username')}
            required
            dir="ltr"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            error={errors.username}
            onChange={(e) => setUsername(e.target.value)}
            onBlur={() => recheck('username')}
          />
          <PasswordField
            ref={passRef}
            id="login-password"
            label={t('password')}
            required
            autoComplete="current-password"
            value={password}
            error={errors.password}
            maskSignal={maskSignal}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => recheck('password')}
          />
          <div className="actions">
            <Button type="submit" variant="primary" className="full" busy={busy}>
              {t('loginBtn')}
            </Button>
          </div>
        </form>
      </div>
    </main>
    <Footer />
    </>
  );
}
