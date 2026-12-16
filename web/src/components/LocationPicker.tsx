import { useEffect, useEffectEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { LatLng } from '../map/types';
import { useAssetMap } from '../map/useAssetMap';
import { Button } from './Button';
import { MapError } from './MapError';
import { FieldError, type FieldErrorValue } from './FieldError';
import { ReadOnlyField } from './ReadOnlyField';

// C-37 LocationPicker (REQ-MAP-01, DQ-04, DR-18): the location is set on the map only — click / tap places the pin,
// a second click moves it, the pin can be dragged; keyboard: arrows pan, + / − zoom, Enter or "Set location here"
// puts the pin under the centre crosshair. Coordinates are shown read-only (6 decimals). Errors: MSG-07 (no location),
// MSG-06 (outside Saudi Arabia, from the server, BR-16); map not loaded: MSG-29 + Try again (cannot save, C-33).
// #loc-map takes the focus when the location is the first field with an error (SCR-06).
export interface LocationPickerProps {
  value: LatLng | null;
  onChange: (p: LatLng) => void;
  error?: FieldErrorValue | null;
}

export function formatLatLng(p: LatLng | null): string | null {
  return p ? `${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}` : null;
}

export function LocationPicker({ value, onChange, error }: LocationPickerProps) {
  const { t } = useTranslation();
  const el = useRef<HTMLDivElement>(null);
  const { state, map, mounted, retry } = useAssetMap(el, 'pick', `${t('location')}. ${t('mapHint')}`);
  const picked = useEffectEvent((p: LatLng) => onChange(p));
  const initial = useEffectEvent(() => value ?? undefined);

  useEffect(() => {
    const m = map.current;
    if (state !== 'ready' || !m) return;
    m.onPicked(picked);
    m.startPicking(initial());
  }, [state, map, mounted]);

  return (
    <div className="picker">
      <div className="label" id="loc-label">
        {t('location')} <span className="req">*</span>
      </div>
      {state === 'error' && <MapError variant="pick" onRetry={retry} />}
      <div className={state === 'error' ? 'map-wrap hidden' : 'map-wrap'}>
        <div
          ref={el}
          id="loc-map"
          tabIndex={-1}
          className={error ? 'map pick invalid' : 'map pick'}
          role="group"
          aria-labelledby="loc-label"
          aria-describedby={error ? 'loc-hint loc-err' : 'loc-hint'}
          aria-busy={state === 'loading' || undefined}
        />
        {state === 'ready' && <span className="crosshair" aria-hidden="true" />}
      </div>
      <p className="hint" id="loc-hint">
        {t('mapHint')} {t('mapKeys')}
      </p>
      {/* BUG-16 (DC-08 rejected): the error directly under the map and its hint, as every other field (C-23). */}
      <FieldError id="loc-err" error={error} />
      <div className="row">
        <Button onClick={() => map.current?.pickCentre()} disabled={state !== 'ready'}>
          {t('setHere')}
        </Button>
      </div>
      <ReadOnlyField id="loc-coords" label={t('coords')} value={formatLatLng(value) ?? t('none')} />
    </div>
  );
}
