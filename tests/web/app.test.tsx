import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { App } from '../../web/src/app/App';

// T-01: the front-end test chain works (Vitest + jsdom + Testing Library).
test('App renders its root', () => {
  render(<App />);
  expect(screen.getByTestId('app-root')).toBeTruthy();
});
