import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { App } from '../../web/src/app/App';

afterEach(cleanup);

// T-01 / T-08: the whole app renders with router, i18n and frame.
test('App renders the frame and the skip link', () => {
  render(<App />);
  expect(screen.getByRole('main')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'تخطي إلى المحتوى' })).toBeTruthy();
});
