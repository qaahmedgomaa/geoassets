import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { ApiError } from '../../api/client';
import { useApiQuery } from '../../api/useApiQuery';
import { useUnsavedChanges } from '../../app/unsaved';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { ErrorState } from '../../components/ErrorState';
import { FieldError, type FieldErrorValue } from '../../components/FieldError';
import { LoadingState } from '../../components/LoadingState';
import { LocationPicker } from '../../components/LocationPicker';
import { MessagePage } from '../../components/MessagePage';
import { ReadOnlyField } from '../../components/ReadOnlyField';
import { SelectField } from '../../components/SelectField';
import type { AssetStatus } from '../../components/StatusBadge';
import { TextField } from '../../components/TextField';
import { useToast } from '../../components/Toast';
import { usePageTitle } from '../../components/usePageTitle';
import type { MessageKey } from '../../i18n';
import { isoToDisplay } from '../../lib/dates';
import type { LatLng } from '../../map/types';
import type { AssetsBackState } from './AssetDetailsPage';
import { assetsApi, type AssetDetails, type AssetInput, type CategoryRef, type NearbyHit } from './api';

// SCR-06 Add / Edit asset (design 4.8; REQ-AST-01, -02, -05, -07, REQ-MAP-01, REQ-MAP-06; F-04, F-05, F-06).
// Add: no asset number or registration date (DR-10); Edit: both read-only (BR-01, BR-14). Save sequence: fields
// (all errors at once, focus on the first) → server (MSG-06 Saudi Arabia, nearby 409 → DLG-01, BR-07 … BR-09, BR-21)
// → details with MSG-10 (add) / MSG-30 (edit). No categories → MSG-27 (DQ-09). Unsaved changes → DLG-07 (DQ-05).
// Camera capture and "My location" are Could (F-11): not built.
const NAME_MAX = 100;
const NOTES_MAX = 1000;
const IMAGE_MAX = 5 * 1024 * 1024; // BR-03
const IMAGE_TYPES = ['image/jpeg', 'image/png'];
const STATUSES: { value: AssetStatus; key: 'good' | 'maint' | 'out' }[] = [
  { value: 'GOOD', key: 'good' },
  { value: 'NEEDS_MAINTENANCE', key: 'maint' },
  { value: 'OUT_OF_SERVICE', key: 'out' },
];
const len = (s: string) => [...s].length;

type Field = 'name' | 'category' | 'status' | 'notes' | 'location' | 'image';
type Errors = Partial<Record<Field, FieldErrorValue>>;
const ORDER: Field[] = ['name', 'category', 'status', 'notes', 'location', 'image']; // form order (first error gets focus)
const FOCUS: Record<Field, string> = {
  name: 'f-name', category: 'f-cat', status: 'f-status', notes: 'f-notes', location: 'loc-map', image: 'f-img',
};
const SERVER_FIELD: Record<string, Field> = {
  name: 'name', categoryId: 'category', status: 'status', notes: 'notes', location: 'location', image: 'image', file: 'image',
};

type Image =
  | { kind: 'none' }
  | { kind: 'saved'; url: string }
  | { kind: 'new'; uploadId: string; preview: string };

export function AssetFormPage() {
  const { id: raw } = useParams();
  if (raw === undefined) return <Loader id={null} />;
  if (!/^\d+$/.test(raw)) return <MessagePage message="MSG-40" backTo="/" backLabel="backDash" />;
  return <Loader key={raw} id={Number(raw)} />;
}

function Loader({ id }: { id: number | null }) {
  const { t } = useTranslation();
  const location = useLocation();
  const back = (location.state as AssetsBackState | null)?.back ?? '/assets';
  const cats = useApiQuery((signal) => assetsApi.categories(signal), []);
  const asset = useApiQuery((signal) => (id === null ? Promise.resolve(null) : assetsApi.get(id, signal)), [id]);
  const [version, setVersion] = useState(0); // "Discard" on a language switch starts the form again
  const restart = useCallback(() => setVersion((v) => v + 1), []);
  usePageTitle(t(id === null ? 'addTitle' : 'editTitle'));

  if (cats.state.status === 'loading' || asset.state.status === 'loading') return <LoadingState />;
  if (asset.state.status === 'error') {
    if (asset.state.error.status === 404) return <MessagePage message="MSG-16" backTo={back} backLabel="back" />;
    return <ErrorState onRetry={asset.reload} />;
  }
  if (cats.state.status === 'error') return <ErrorState onRetry={cats.reload} />;
  if (id === null && cats.state.data.length === 0) {
    return (
      <>
        <Breadcrumbs items={[{ label: t('assets'), to: back }, { label: t('addTitle') }]} />
        <h1>{t('addTitle')}</h1>
        <div className="card">
          <p>{t('MSG-27')}</p>
          <Link to="/categories">{t('goCats')}</Link>
        </div>
      </>
    );
  }
  return <AssetForm key={version} asset={asset.state.data} categories={cats.state.data} back={back} onRestart={restart} />;
}

function AssetForm({ asset, categories, back, onRestart }: {
  asset: AssetDetails | null;
  categories: CategoryRef[];
  back: string;
  onRestart: () => void;
}) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const [name, setName] = useState(asset?.name ?? '');
  const [category, setCategory] = useState(asset ? String(asset.category.id) : '');
  const [status, setStatus] = useState<string>(asset?.status ?? '');
  const [notes, setNotes] = useState(asset?.notes ?? '');
  const [point, setPoint] = useState<LatLng | null>(asset ? { lat: asset.latitude, lng: asset.longitude } : null);
  const [image, setImage] = useState<Image>(
    asset?.hasImage ? { kind: 'saved', url: assetsApi.thumbnailUrl(asset) } : { kind: 'none' },
  );
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState<MessageKey | null>(null);
  const [busy, setBusy] = useState(false);
  const [nearby, setNearby] = useState<NearbyHit[] | null>(null);
  const [dirty, setDirty] = useState(false);
  const { dialog: unsavedDialog, allowLeave } = useUnsavedChanges(dirty, onRestart);
  const fileInput = useRef<HTMLInputElement>(null);

  const preview = image.kind === 'new' ? image.preview : null;
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const changed = <T,>(set: (v: T) => void, field?: Field) => (v: T) => {
    set(v);
    setDirty(true);
    if (field) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const focusFirst = (found: Errors) => {
    const first = ORDER.find((f) => found[f]);
    if (first) document.getElementById(FOCUS[first])?.focus();
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = { code: 'MSG-01' };
    else if (len(name.trim()) > NAME_MAX) e.name = { code: 'MSG-02', params: { n: NAME_MAX } };
    if (!category) e.category = { code: 'MSG-01' };
    if (!status) e.status = { code: 'MSG-01' };
    if (len(notes.trim()) > NOTES_MAX) e.notes = { code: 'MSG-02', params: { n: NOTES_MAX } };
    if (!point) e.location = { code: 'MSG-07' };
    return e;
  };

  const chooseImage = async (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = ''; // the same file can be chosen again
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type) || file.size > IMAGE_MAX) {
      setErrors((e) => ({ ...e, image: { code: 'MSG-08' } }));
      return;
    }
    setUploading(true);
    try {
      const { uploadId } = await assetsApi.upload(file);
      setImage({ kind: 'new', uploadId, preview: URL.createObjectURL(file) });
      setErrors((e) => ({ ...e, image: undefined }));
      setDirty(true);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 400 || err.status === 413)) setErrors((e) => ({ ...e, image: { code: 'MSG-08' } }));
      else if (!(err instanceof ApiError && err.status === 401)) setBanner('MSG-28');
    } finally {
      setUploading(false);
    }
  };

  const save = async (confirmNearby: boolean) => {
    if (busy || uploading) return;
    setBanner(null);
    const found = validate();
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      focusFirst(found);
      return;
    }
    const input: AssetInput = {
      name: name.trim(),
      categoryId: Number(category),
      status: status as AssetStatus,
      latitude: point!.lat,
      longitude: point!.lng,
      notes: notes.trim() || null,
    };
    if (image.kind === 'new') input.imageUploadId = image.uploadId;
    if (asset?.hasImage && image.kind === 'none') input.removeImage = true;
    if (confirmNearby) input.confirmNearby = true;
    setBusy(true);
    try {
      const result = asset ? await assetsApi.update(asset.id, input) : await assetsApi.create(input);
      allowLeave();
      toast(asset ? 'MSG-30' : 'MSG-10');
      void navigate(`/assets/${result.id}`, { state: { back } satisfies AssetsBackState });
    } catch (err) {
      setBusy(false);
      if (!(err instanceof ApiError)) {
        setBanner('MSG-28');
        return;
      }
      if (err.status === 409 && err.type === 'nearby') {
        setNearby((err.body as { error: { nearby: NearbyHit[] } }).error.nearby);
      } else if (err.fields.length > 0) {
        const server: Errors = {};
        for (const f of err.fields) {
          const field = SERVER_FIELD[f.field];
          if (field) server[field] = { code: f.code as MessageKey, params: f.params };
        }
        if (server.image) setImage({ kind: 'none' }); // the upload expired: choose the photo again
        setErrors(server);
        focusFirst(server);
      } else if (err.status === 404) {
        setBanner('MSG-16');
      } else if (err.status !== 401) {
        setBanner('MSG-28');
      }
    }
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    void save(false);
  };

  const catName = (c: CategoryRef) => (i18n.language === 'ar' ? c.nameAr : c.nameEn);
  const cancelTo = asset ? `/assets/${asset.id}` : back;

  return (
    <>
      <Breadcrumbs
        items={
          asset
            ? [{ label: t('assets'), to: back }, { label: asset.name, to: `/assets/${asset.id}` }, { label: t('editTitle') }]
            : [{ label: t('assets'), to: back }, { label: t('addTitle') }]
        }
      />
      <h1>{t(asset ? 'editTitle' : 'addTitle')}</h1>
      {banner && <Banner kind="error">{t(banner)}</Banner>}
      <form onSubmit={submit} noValidate aria-busy={busy || undefined}>
        <div className="grid2 form-grid">
          <div className="card">
            {asset && (
              <>
                <ReadOnlyField id="f-number" label={t('number')} value={asset.assetNumber} />
                <ReadOnlyField id="f-date" label={t('regDate')} value={isoToDisplay(asset.registrationDate) ?? asset.registrationDate} />
              </>
            )}
            <TextField id="f-name" label={t('name')} required value={name} error={errors.name} autoComplete="off"
              hint={t('chars', { n: len(name), max: NAME_MAX })} onChange={(e) => changed(setName, 'name')(e.target.value)} />
            <SelectField id="f-cat" label={t('category')} required value={category} error={errors.category}
              options={[{ value: '', label: t('choose') }, ...categories.map((c) => ({ value: String(c.id), label: catName(c) }))]}
              onChange={(e) => changed(setCategory, 'category')(e.target.value)} />
            <SelectField id="f-status" label={t('status')} required value={status} error={errors.status}
              options={[{ value: '', label: t('choose') }, ...STATUSES.map((s) => ({ value: s.value, label: t(s.key) }))]}
              onChange={(e) => changed(setStatus, 'status')(e.target.value)} />
            <label htmlFor="f-notes">{t('notes')}</label>
            <textarea id="f-notes" value={notes} rows={4} className={errors.notes ? 'invalid' : undefined}
              aria-invalid={errors.notes ? true : undefined}
              aria-describedby={errors.notes ? 'f-notes-count f-notes-err' : 'f-notes-count'}
              onChange={(e) => changed(setNotes, 'notes')(e.target.value)} />
            <div className="hint counter" id="f-notes-count">
              {t('chars', { n: len(notes), max: NOTES_MAX })}
            </div>
            <FieldError id="f-notes-err" error={errors.notes} />
          </div>
          <div className="card">
            <LocationPicker value={point} onChange={changed(setPoint, 'location')} error={errors.location} />
            <div className="label" id="f-img-label">
              {t('image')}
            </div>
            {image.kind !== 'none' && (
              <>
                <div className="photo form-photo">
                  <img src={image.kind === 'new' ? image.preview : image.url} alt={t('photoOf', { name: name.trim() })} />
                </div>
                <div className="row">
                  <Button onClick={() => { setImage({ kind: 'none' }); setDirty(true); }} disabled={busy}>
                    {t('removeImg')}
                  </Button>
                </div>
              </>
            )}
            <div className="file-upload">
            <div className="row file-row">
              <input ref={fileInput} type="file" id="f-img" className="file-input" accept="image/jpeg,image/png"
                aria-describedby={errors.image ? 'f-img-hint f-img-err' : 'f-img-hint'} aria-invalid={errors.image ? true : undefined}
                disabled={busy || uploading} onChange={(e) => void chooseImage(e)} />
              <label htmlFor="f-img" className={uploading ? 'btn file-btn' : 'btn file-btn'} aria-busy={uploading || undefined}>
                {t('photo')}
              </label>
            </div>
            <p className="hint" id="f-img-hint">
              {t('imgHint')}
            </p>
            </div>
            <FieldError id="f-img-err" error={errors.image} />
          </div>
        </div>
        <div className="row form-actions">
          <Button type="submit" variant="primary" busy={busy} disabled={uploading}>
            {t('save')}
          </Button>
          <Button onClick={() => void navigate(cancelTo, { state: { back } satisfies AssetsBackState })} disabled={busy}>
            {t('cancel')}
          </Button>
        </div>
      </form>
      {nearby && (
        <Dialog
          title={t('MSG-09-title')}
          onCancel={() => setNearby(null)}
          initialFocus="[data-safe]"
          actions={
            <>
              <Button variant="primary" onClick={() => { setNearby(null); void save(true); }}>
                {t('saveAnyway')}
              </Button>
              <Button data-safe onClick={() => setNearby(null)}>
                {t('cancel')}
              </Button>
            </>
          }
        >
          <p>{t('MSG-09')}</p>
          <table className="nearby">
            <thead>
              <tr>
                <th scope="col">{t('number')}</th>
                <th scope="col">{t('name')}</th>
                <th scope="col">{t('distance')}</th>
              </tr>
            </thead>
            <tbody>
              {nearby.map((h) => (
                <tr key={h.id}>
                  <td>
                    <span className="num" dir="ltr">{h.assetNumber}</span>
                  </td>
                  <td>
                    <bdi>{h.name}</bdi>
                  </td>
                  <td>{t('meters', { n: Math.round(h.distanceM) })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Dialog>
      )}
      {unsavedDialog}
    </>
  );
}
