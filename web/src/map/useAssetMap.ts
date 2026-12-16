import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { useUnsavedGuard } from '../app/unsaved';
import { reloadPage } from '../lib/reloadPage';
import { createAssetMap } from './loadMap';
import type { AssetMap, MountOptions } from './types';

export type MapState = 'loading' | 'ready' | 'error';

// Mounts one map in a container for the life of the screen; "Try again" mounts it again (C-33 error state, MSG-29).
export function useAssetMap(
  container: RefObject<HTMLDivElement | null>,
  mode: 'view' | 'pick',
  label: string,
  names?: MountOptions['names'],
) {
  const { i18n } = useTranslation();
  const [state, setState] = useState<MapState>('loading');
  const [attempt, setAttempt] = useState(0);
  const map = useRef<AssetMap | null>(null);
  const guard = useUnsavedGuard();
  const retried = useRef(false);                            // "Try again" was pressed on this screen
  // BUG-07: number of the current mount. A language switch or "Try again" mounts a new map while the state stays
  // 'ready'; screens re-run their "show markers / pin" effects on this number, so the new map is never left empty.
  const [mounted, setMounted] = useState(0);
  const language = i18n.language === 'ar' ? 'ar' : 'en';
  // Names follow the language, which already mounts the map again; read at mount time.
  const namesRef = useRef(names);
  useEffect(() => {
    namesRef.current = names;
  });

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    let cancelled = false;
    let created: AssetMap | null = null;
    createAssetMap()
      .then(async (m) => {
        created = m;
        if (cancelled) return;
        await m.mount(el, { language, mode, label, names: namesRef.current });
        if (cancelled) return;
        map.current = m;
        setState('ready');
        setMounted((n) => n + 1);
      })
      .catch(async (e: unknown) => {
        if (cancelled) return;
        setState('error');
        // BUG-12: the in-place retry failed to load the map module. Some browsers (seen in Chrome 138) keep a failed
        // module for the life of the page, so only a page reload loads it again — if the server answers (else the
        // browser would show its offline page) and through the unsaved-changes guard (DLG-07 asks on a changed form).
        if (retried.current && isModuleLoadError(e) && (await serverAnswers()) && !cancelled) guard(reloadPage);
      });
    return () => {
      cancelled = true;
      map.current = null;
      created?.destroy();
    };
  }, [container, mode, label, language, attempt, guard]);

  const retry = useCallback(() => {
    retried.current = true;
    setState('loading');
    setAttempt((n) => n + 1);
  }, []);

  return { state, map, mounted, retry };
}

// A failed dynamic import of the map module (Chromium, Firefox, Safari wording) or of its CSS (Vite).
export function isModuleLoadError(e: unknown) {
  return /dynamically imported module|module script|preload CSS/i.test(e instanceof Error ? e.message : String(e));
}

function serverAnswers() {
  return fetch('/api/health', { cache: 'no-store' }).then(
    (r) => r.ok,
    () => false,
  );
}
