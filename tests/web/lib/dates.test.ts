import { describe, expect, test } from 'vitest';
import { displayToIso, isoToDisplay, rangeError } from '../../../web/src/lib/dates';

// TC-11 (T-15, Refs #25): DD/MM/YYYY strict (DR-12), ISO conversion both ways, from ≤ to (REQ-AST-09 AC4).
describe('dates (TC-11)', () => {
  test('valid DD/MM/YYYY converts to ISO and back', () => {
    expect(displayToIso('01/11/2026')).toBe('2026-11-01');
    expect(displayToIso(' 29/02/2028 ')).toBe('2028-02-29');
    expect(isoToDisplay('2026-11-01')).toBe('01/11/2026');
  });

  test.each(['31/02/2026', '29/02/2026', '1/1/26', '01/1/2026', '32/01/2026', '00/01/2026', '01/13/2026', '2026-11-01', '', 'ab/cd/efgh'])(
    'refuses %j',
    (text) => expect(displayToIso(text)).toBeNull(),
  );

  test('isoToDisplay refuses anything but YYYY-MM-DD', () => {
    expect(isoToDisplay('2026-02-31')).toBeNull();
    expect(isoToDisplay('01/11/2026')).toBeNull();
  });

  test('range: from after to gives MSG-15; invalid dates give MSG-39; empty is allowed', () => {
    expect(rangeError('01/11/2026', '30/11/2026')).toBeNull();
    expect(rangeError('30/11/2026', '30/11/2026')).toBeNull();
    expect(rangeError('01/12/2026', '30/11/2026')).toEqual({ field: 'from', code: 'MSG-15' });
    expect(rangeError('31/02/2026', '')).toEqual({ field: 'from', code: 'MSG-39' });
    expect(rangeError('', '1/1/26')).toEqual({ field: 'to', code: 'MSG-39' });
    expect(rangeError('', '')).toBeNull();
  });
});
