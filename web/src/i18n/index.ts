import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from './ar.json';
import en from './en.json';

// ADR-07: catalogs from the prototype, bundled (no HTTP back end), prototype placeholders {n} unchanged.
// API errors carry message IDs (MSG-nn) and the front end translates them: the catalog keys are those IDs.
export type Lang = 'ar' | 'en';
export type MessageKey = keyof typeof en;
export const STORAGE_KEY = 'geoassets.lang';

export function storedLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar'; // Arabic by default on first use (DQ-01)
  } catch {
    return 'ar';
  }
}

/** Sets <html lang dir> for the language (ADR-07, design 5.7). */
export function applyDocumentLang(lang: Lang): void {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

export async function setLang(lang: Lang): Promise<void> {
  try {
    localStorage.setItem(STORAGE_KEY, lang); // remembered on this device (Q-21)
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  applyDocumentLang(lang);
  await i18next.changeLanguage(lang);
}

export function otherLang(lang: string): Lang {
  return lang === 'ar' ? 'en' : 'ar';
}

export const i18n = i18next;

void i18next.use(initReactI18next).init({
  resources: { ar: { translation: ar }, en: { translation: en } },
  lng: storedLang(),
  fallbackLng: false,
  keySeparator: false, // keys like "MSG-09-title" are flat
  nsSeparator: false,
  // React escapes text, so i18next must not (NFR-07: values are never HTML). Placeholders as in the prototype.
  interpolation: { prefix: '{', suffix: '}', escapeValue: false },
  returnNull: false,
  initAsync: false,
});
applyDocumentLang(storedLang());
