import { useEffect, useEffectEvent, useId, useRef, type ReactNode } from 'react';

// C-32 Dialog (DR-41): role=dialog, aria-modal, title as name; focus starts on the safe button or the first field
// (initialFocus), Tab stays inside, Esc = cancel, focus returns to the opener on close. Phone: bottom sheet (CSS).
export interface DialogProps {
  title: string;
  onCancel: () => void;
  children: ReactNode;
  actions: ReactNode;
  /** CSS selector inside the dialog that gets focus first; default: the first field, else the first button. */
  initialFocus?: string;
  busy?: boolean;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Dialog({ title, onCancel, children, actions, initialFocus, busy = false }: DialogProps) {
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);
  const escape = useEffectEvent(() => {
    if (!busy) onCancel();
  });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const el = box.current!;
    const first =
      (initialFocus ? el.querySelector<HTMLElement>(initialFocus) : null) ??
      el.querySelector<HTMLElement>('input, select, textarea') ??
      el.querySelector<HTMLElement>('button');
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        escape();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const firstItem = items[0]!;
      const lastItem = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === firstItem) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      opener?.focus(); // back to the opener (DR-41)
    };
  }, [initialFocus]);

  return (
    <div className="dim">
      <div ref={box} className="dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId}>{title}</h2>
        {children}
        <div className="actions">{actions}</div>
      </div>
    </div>
  );
}
