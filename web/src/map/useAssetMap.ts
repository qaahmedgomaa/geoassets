import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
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
      .catch(() => {
        if (!cancelled) setState('error');
      });
    return () => {
      cancelled = true;
      map.current = null;
      created?.destroy();
    };
  }, [container, mode, label, language, attempt]);

  const retry = useCallback(() => {
    setState('loading');
    setAttempt((n) => n + 1);
  }, []);

  return { state, map, mounted, retry };
}
