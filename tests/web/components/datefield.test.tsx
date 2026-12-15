import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { DateField } from '../../../web/src/components/DateField';
import { setLang } from '../../../web/src/i18n';

// C-07 DateField (5.6b, DC-02): typed DD/MM/YYYY, LTR; the browser calendar is only a picker behind the field.
function Harness() {
  const [v, setV] = useState('15/11/2026');
  return <DateField id="d" label="From date" value={v} onChange={setV} />;
}

beforeEach(() => setLang('en'));
afterEach(cleanup);

test('field is LTR with the DD/MM/YYYY placeholder; the native date input is hidden from keyboard and screen readers', () => {
  render(<Harness />);
  const field = screen.getByLabelText('From date') as HTMLInputElement;
  expect(field.dir).toBe('ltr');
  expect(field.placeholder).toBe('DD/MM/YYYY');
  expect(field.getAttribute('aria-keyshortcuts')).toBe('Alt+ArrowDown F4');
  const native = document.querySelector('input[type=date]')!;
  expect(native.getAttribute('tabindex')).toBe('-1');
  expect(native.getAttribute('aria-hidden')).toBe('true');
});

test('opening the calendar pre-sets the typed date; a picked date is written as DD/MM/YYYY', () => {
  render(<Harness />);
  const native = document.querySelector('input[type=date]') as HTMLInputElement;
  const showPicker = vi.fn();
  native.showPicker = showPicker;
  fireEvent.keyDown(screen.getByLabelText('From date'), { key: 'F4' });
  expect(showPicker).toHaveBeenCalledOnce();
  expect(native.value).toBe('2026-11-15');
  fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
  expect(showPicker).toHaveBeenCalledTimes(2);
  fireEvent.change(native, { target: { value: '2026-12-03' } });
  expect((screen.getByLabelText('From date') as HTMLInputElement).value).toBe('03/12/2026');
});

test('BUG-09: the calendar\'s "Clear" empties the field', () => {
  render(<Harness />);
  const native = document.querySelector('input[type=date]') as HTMLInputElement;
  fireEvent.change(native, { target: { value: '2026-12-03' } });
  expect((screen.getByLabelText('From date') as HTMLInputElement).value).toBe('03/12/2026');
  fireEvent.change(native, { target: { value: '' } });
  expect((screen.getByLabelText('From date') as HTMLInputElement).value).toBe('');
});
