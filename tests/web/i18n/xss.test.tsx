import { render } from '@testing-library/react';
import { useTranslation } from 'react-i18next';
import { describe, expect, test } from 'vitest';
import { i18n, type MessageKey } from '../../../web/src/i18n';

// TC-19 (NFR-07): translated messages with user text are rendered as text, never as HTML.
const payload = '<img src=x onerror=alert(1)>';

function Message({ k, values }: { k: MessageKey; values: Record<string, string> }) {
  const { t } = useTranslation();
  const translate = t as unknown as (key: string, options: Record<string, string>) => string; // any key, any values
  return <p>{translate(k, values)}</p>;
}

describe('TC-19 i18n does not render HTML', () => {
  for (const lang of ['ar', 'en'] as const) {
    test.each<[MessageKey, Record<string, string>]>([
      ['MSG-11', { number: 'GA-000001', name: payload }],
      ['MSG-20', { name: payload, n: '3' }],
      ['MSG-25', { name: payload }],
    ])(`${lang}: %s shows the payload as text`, async (key, values) => {
      await i18n.changeLanguage(lang);
      const { container } = render(<Message k={key} values={values} />);
      expect(container.querySelector('img')).toBeNull();
      expect(container.textContent).toContain(payload);
    });
  }
});
