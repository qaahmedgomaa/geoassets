import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../../api/client';
import type { Role } from '../../app/session';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import type { FieldErrorValue } from '../../components/FieldError';
import { PasswordField } from '../../components/PasswordField';
import { ReadOnlyField } from '../../components/ReadOnlyField';
import { SelectField } from '../../components/SelectField';
import { TextField } from '../../components/TextField';
import type { MessageKey } from '../../i18n';
import { usersApi, type UserItem } from './api';

// DLG-05 "Create user" / "Edit user" (design 4.9, FLOW-07). Full name 1-100, username unique ignoring letter case
// (MSG-21, BR-22), password >= 8 (create: required; edit: optional "New password"), role read-only on the own
// account (BR-17). The server decides every rule; the client checks only what it can (required, lengths).
type Field = 'fullName' | 'username' | 'password' | 'role';
type Errors = Partial<Record<Field, FieldErrorValue>>;
const codePoints = (s: string) => [...s].length;

export function UserFormDialog({ user, ownId, onClose, onSaved }: {
  user: UserItem | null;
  ownId: number;
  onClose: () => void;
  onSaved: (created: boolean) => void;
}) {
  const { t } = useTranslation();
  const own = user?.id === ownId;
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(user?.role ?? 'VIEWER');
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState<MessageKey | null>(null);
  const [busy, setBusy] = useState(false);
  const [maskSignal, setMaskSignal] = useState(0);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!fullName.trim()) e.fullName = { code: 'MSG-01' };
    else if (codePoints(fullName.trim()) > 100) e.fullName = { code: 'MSG-02', params: { n: 100 } };
    if (!username.trim()) e.username = { code: 'MSG-01' };
    if (!user && !password) e.password = { code: 'MSG-01' };
    else if (password && codePoints(password) < 8) e.password = { code: 'MSG-22' };
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (busy) return;
    setMaskSignal((n) => n + 1); // masked again on Save (5.6c)
    setBanner(null);
    const found = validate();
    setErrors(found);
    const firstBad = (['fullName', 'username', 'password'] as const).find((f) => found[f]);
    if (firstBad) {
      document.getElementById(`user-${firstBad}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const input = { fullName: fullName.trim(), username: username.trim(), role, password: password || undefined };
      if (user) await usersApi.update(user.id, input, own);
      else await usersApi.create(input);
      onSaved(!user);
    } catch (err) {
      if (err instanceof ApiError && err.fields.length > 0) {
        setErrors(Object.fromEntries(err.fields.map((f) => [f.field, { code: f.code as MessageKey, params: f.params }])));
        document.getElementById(`user-${err.fields[0]!.field}`)?.focus();
      } else if (err instanceof ApiError && (err.code === 'MSG-23' || err.code === 'MSG-24')) {
        setBanner(err.code);
      } else if (!(err instanceof ApiError && err.status === 401)) {
        setBanner('MSG-28');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      title={t(user ? 'editUser' : 'createUser')}
      onCancel={onClose}
      busy={busy}
      actions={
        <>
          <Button type="submit" form="user-form" variant="primary" busy={busy}>
            {t('save')}
          </Button>
          <Button onClick={onClose} disabled={busy}>
            {t('cancel')}
          </Button>
        </>
      }
    >
      {banner && <Banner kind="error">{t(banner)}</Banner>}
      <form id="user-form" onSubmit={submit} noValidate>
        <TextField id="user-fullName" label={t('fullName')} required value={fullName} error={errors.fullName}
          onChange={(e) => setFullName(e.target.value)} autoComplete="off" />
        <TextField id="user-username" label={t('username')} required dir="ltr" value={username} error={errors.username}
          onChange={(e) => setUsername(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
        <PasswordField id="user-password" label={t(user ? 'newPw' : 'password')} required={!user} value={password}
          error={errors.password} maskSignal={maskSignal} autoComplete="new-password" onChange={(e) => setPassword(e.target.value)} />
        {own ? (
          <ReadOnlyField id="user-role" label={t('role')} value={t(role === 'ADMIN' ? 'rAdmin' : 'rViewer')} />
        ) : (
          <SelectField id="user-role" label={t('role')} required value={role} error={errors.role}
            options={[{ value: 'ADMIN', label: t('rAdmin') }, { value: 'VIEWER', label: t('rViewer') }]}
            onChange={(e) => setRole(e.target.value as Role)} />
        )}
      </form>
    </Dialog>
  );
}
