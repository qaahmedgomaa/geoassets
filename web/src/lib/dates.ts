// Dates on screen are DD/MM/YYYY (NFR-04, DR-12); the API uses YYYY-MM-DD (technical-spec 5.6).

export type DateFieldError = { field: 'from' | 'to'; code: 'MSG-15' | 'MSG-39' };

const DISPLAY = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function isRealDate(y: number, m: number, d: number): boolean {
  if (m < 1 || m > 12 || d < 1) return false;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate(); // last day of month m
  return d <= days;
}

/** "01/11/2026" → "2026-11-01"; anything else (31/02, 1/1/26, ISO text) → null. */
export function displayToIso(text: string): string | null {
  const m = DISPLAY.exec(text.trim());
  if (!m) return null;
  const [, dd = '', mm = '', yyyy = ''] = m;
  return isRealDate(Number(yyyy), Number(mm), Number(dd)) ? `${yyyy}-${mm}-${dd}` : null;
}

/** "2026-11-01" → "01/11/2026"; invalid → null. */
export function isoToDisplay(iso: string): string | null {
  const m = ISO.exec(iso);
  if (!m) return null;
  const [, yyyy = '', mm = '', dd = ''] = m;
  return isRealDate(Number(yyyy), Number(mm), Number(dd)) ? `${dd}/${mm}/${yyyy}` : null;
}

/** Validates a from / to pair as typed (empty = no limit). MSG-39 invalid date, MSG-15 from after to. */
export function rangeError(from: string, to: string): DateFieldError | null {
  const f = from.trim() === '' ? '' : displayToIso(from);
  if (f === null) return { field: 'from', code: 'MSG-39' };
  const t = to.trim() === '' ? '' : displayToIso(to);
  if (t === null) return { field: 'to', code: 'MSG-39' };
  if (f !== '' && t !== '' && f > t) return { field: 'from', code: 'MSG-15' };
  return null;
}
