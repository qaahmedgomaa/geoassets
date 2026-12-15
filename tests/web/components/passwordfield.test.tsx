import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { PasswordField } from '../../../web/src/components/PasswordField';
import { setLang } from '../../../web/src/i18n';

// BUG-04 (#63): the password field follows the page direction (prototype pwField), so the toggle and the space kept
// for it are on the same side in Arabic and English. Layout itself is checked in tests/e2e/specs/ui-fields.spec.ts.
beforeEach(() => setLang('ar'));
afterEach(cleanup);

test('the password input does not force a text direction', () => {
  render(<PasswordField id="pw" label="كلمة المرور" />);
  const input = screen.getByLabelText(/كلمة المرور/, { selector: 'input' });
  expect(input.hasAttribute('dir')).toBe(false);
  expect(input.parentElement?.hasAttribute('dir')).toBe(false);
});
