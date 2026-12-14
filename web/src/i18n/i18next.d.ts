import 'i18next';
import type en from './en.json';

// ADR-07 rev 4: a wrong message key fails the type check.
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en };
    keySeparator: false;
    nsSeparator: false;
    returnNull: false;
  }
}
