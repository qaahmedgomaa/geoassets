import { useEffect, useEffectEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { LatLng } from '../map/types';
import { useAssetMap } from '../map/useAssetMap';
import { ErrorState } from './ErrorState';
import { formatLatLng } from './LocationPicker';

// C-33 MapView, small variant (SCR-05): one pin at the asset's location, read-only (no picking). Map not loaded:
// MSG-29 + Try again; the coordinates are shown as text either way.
export function SmallMap({ at }: { at: LatLng }) {
  const { t } = useTranslation();
  const el = useRef<HTMLDivElement>(null);
  const coords = formatLatLng(at) ?? '';
  const { state, map, mounted, retry } = useAssetMap(el, 'view', `${t('location')}: ${coords}`);
  const show = useEffectEvent((m: NonNullable<typeof map.current>) => m.showLocation(at));

  useEffect(() => {
    if (state === 'ready' && map.current) show(map.current);
  }, [state, map, mounted, at.lat, at.lng]);

  return (
    <>
      {state === 'error' && <ErrorState message="MSG-29" onRetry={retry} />}
      <div ref={el} className={state === 'error' ? 'map small hidden' : 'map small'} aria-busy={state === 'loading' || undefined} />
    </>
  );
}
