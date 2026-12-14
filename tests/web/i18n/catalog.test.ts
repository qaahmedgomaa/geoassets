import { describe, expect, test } from 'vitest';
import ar from '../../../web/src/i18n/ar.json';
import en from '../../../web/src/i18n/en.json';

// TC-14 (NFR-02, P-10): catalog parity - same keys, same placeholders, MSG-01 ... MSG-40 present.
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const arCat: Record<string, string> = ar;
const enCat: Record<string, string> = en;

describe('TC-14 catalog parity', () => {
  test('both languages have the same keys', () => {
    expect(Object.keys(arCat).sort()).toEqual(Object.keys(enCat).sort());
  });

  test('every message MSG-01 ... MSG-40 exists in both languages', () => {
    for (let n = 1; n <= 40; n++) {
      const key = `MSG-${String(n).padStart(2, '0')}`;
      expect(enCat[key], key).toBeTruthy();
      expect(arCat[key], key).toBeTruthy();
    }
  });

  test('placeholders are the same in Arabic and English', () => {
    for (const key of Object.keys(enCat)) {
      expect(placeholders(arCat[key] ?? ''), key).toEqual(placeholders(enCat[key] ?? ''));
    }
  });

  test('no empty text and no HTML in any value (NFR-07)', () => {
    for (const cat of [arCat, enCat]) {
      for (const [key, value] of Object.entries(cat)) {
        expect(value.trim(), key).not.toBe('');
        expect(value, key).not.toMatch(/<\/?[a-z][^>]*>/i);
      }
    }
  });
});
