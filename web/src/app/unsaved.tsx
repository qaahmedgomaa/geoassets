import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useBlocker } from 'react-router';
import { Button } from '../components/Button';
import { Dialog } from '../components/Dialog';

// DLG-07 "Unsaved changes" (DQ-05, design 4.9): a form with changes asks before it is left (menu, links, Cancel,
// browser Back) or before the language is switched. "Stay" (default focus) keeps everything; "Discard" leaves, or
// clears the form and switches the language. Leaving uses the router's blocker; the language switch asks here.
interface UnsavedContext {
  /** Runs the action now, or after "Discard" when a form has unsaved changes. */
  guard: (action: () => void) => void;
  register: (dirty: boolean, onDiscard: () => void) => void;
}

const Ctx = createContext<UnsavedContext>({ guard: (action) => action(), register: () => {} });

export function UnsavedDialog({ onStay, onDiscard }: { onStay: () => void; onDiscard: () => void }) {
  const { t } = useTranslation();
  return (
    <Dialog
      title={t('unsavedTitle')}
      onCancel={onStay}
      initialFocus="[data-safe]"
      actions={
        <>
          <Button variant="danger" onClick={onDiscard}>
            {t('discard')}
          </Button>
          <Button data-safe onClick={onStay}>
            {t('stay')}
          </Button>
        </>
      }
    >
      <p>{t('MSG-26')}</p>
    </Dialog>
  );
}

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const form = useRef<{ dirty: boolean; onDiscard: () => void }>({ dirty: false, onDiscard: () => {} });
  const [pending, setPending] = useState<(() => void) | null>(null);
  const guard = useCallback((action: () => void) => {
    if (form.current.dirty) setPending(() => action);
    else action();
  }, []);
  const register = useCallback((dirty: boolean, onDiscard: () => void) => {
    form.current = { dirty, onDiscard };
  }, []);
  const value = useMemo(() => ({ guard, register }), [guard, register]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {pending && (
        <UnsavedDialog
          onStay={() => setPending(null)}
          onDiscard={() => {
            const { onDiscard } = form.current;
            form.current = { dirty: false, onDiscard: () => {} };
            setPending(null);
            onDiscard();
            pending();
          }}
        />
      )}
    </Ctx.Provider>
  );
}

export const useUnsavedGuard = () => useContext(Ctx).guard;

/**
 * For a form: asks before leaving while `dirty`. Returns the dialog to render and `allowLeave`, called just before a
 * navigation that must not ask (after a successful save).
 */
export function useUnsavedChanges(dirty: boolean, onDiscard: () => void) {
  const { register } = useContext(Ctx);
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    dirtyRef.current = dirty;
    register(dirty, onDiscard);
  }, [dirty, onDiscard, register]);
  useEffect(() => () => register(false, () => {}), [register]);

  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    dirtyRef.current && currentLocation.pathname !== nextLocation.pathname);
  const allowLeave = useCallback(() => {
    dirtyRef.current = false;
    register(false, () => {});
  }, [register]);

  const dialog =
    blocker.state === 'blocked' ? <UnsavedDialog onStay={() => blocker.reset()} onDiscard={() => blocker.proceed()} /> : null;
  return { dialog, allowLeave };
}
