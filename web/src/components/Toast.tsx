import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { MessageKey } from '../i18n';

// C-21 Toast (design 5.9, DC-01, DC-03): success only (errors are never toasts). One persistent host with
// role=status / aria-live=polite outside the page, so each message is announced once. Top centre of the content
// area, below the page title row; closes after ~5 s, the timer pauses on hover or focus; ✕ closes at once.
interface ToastMessage {
  id: number;
  key: MessageKey;
  params?: Record<string, string | number>;
  pos: { top: number; left: number };
}

const ToastContext = createContext<((key: MessageKey, params?: Record<string, string | number>) => void) | null>(null);
export const TOAST_MS = 5000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<ToastMessage | null>(null);
  const next = useRef(0);
  const show = useCallback((key: MessageKey, params?: Record<string, string | number>) => {
    next.current += 1;
    setMessage({ id: next.current, key, params, pos: placement() });
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <ToastHost message={message} onClose={() => setMessage(null)} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast outside ToastProvider');
  return show;
}

/** Below the sticky header and below the row of the page title (DC-03), centred on the content area. */
function placement(): { top: number; left: number } {
  const header = document.querySelector('.topbar')?.getBoundingClientRect();
  const main = document.getElementById('main')?.getBoundingClientRect();
  const titleRow = document.querySelector('#main h1')?.parentElement?.getBoundingClientRect();
  const h1 = document.querySelector('#main h1')?.getBoundingClientRect();
  const below = Math.max(header?.bottom ?? 0, titleRow && h1 && titleRow.height < 120 ? titleRow.bottom : (h1?.bottom ?? 0));
  return {
    top: Math.max(8, below + 8),
    left: main ? main.left + main.width / 2 : window.innerWidth / 2,
  };
}

function ToastHost({ message, onClose }: { message: ToastMessage | null; onClose: () => void }) {
  const { t } = useTranslation();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!message || paused) return;
    const timer = window.setTimeout(onClose, TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [message, paused, onClose]);

  const translate = t as unknown as (key: string, options?: Record<string, string | number>) => string;
  return (
    <div
      id="toast-host"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      style={message ? { top: `${message.pos.top}px`, left: `${message.pos.left}px` } : undefined}
    >
      {message && (
        <div
          className="toast"
          key={message.id}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <span className="toast-msg">{translate(message.key, message.params)}</span>
          <button type="button" className="toast-close" aria-label={t('closeMsg')} title={t('closeMsg')} onClick={onClose}>
            <span aria-hidden="true">✕</span>
          </button>
        </div>
      )}
    </div>
  );
}
