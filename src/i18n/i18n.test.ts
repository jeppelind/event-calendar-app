import { chooseLanguage } from './chooseLanguage';
import i18n, { languages, resources } from './index';

describe('translation files', () => {
  test('have the same keys', () => {
    // Languages may have different plural forms, so those endings don't count.
    const keys = Object.values(resources).map(({ translation }) =>
      [
        ...new Set(
          Object.keys(translation).map((key) => key.replace(/_(zero|one|two|few|many|other)$/, '')),
        ),
      ].sort(),
    );
    keys.forEach((other) => expect(other).toEqual(keys[0]));
  });

  test('have the same placeholders and no empty texts', () => {
    const placeholders = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort();
    const sv: Record<string, string> = resources.sv.translation;
    const en: Record<string, string> = resources.en.translation;
    Object.keys(sv).forEach((key) => {
      expect(en[key]).toBeTruthy();
      expect(placeholders(en[key])).toEqual(placeholders(sv[key]));
    });
  });
});

describe('plural forms for 1, 2 and 5', () => {
  const texts = (language: 'sv' | 'en') =>
    [1, 2, 5].map((count) => i18n.t('starts_in', { count, lng: language }));

  test('Swedish', () => expect(texts('sv')).toEqual(['Om 1 dag', 'Om 2 dagar', 'Om 5 dagar']));
  test('English', () => expect(texts('en')).toEqual(['In 1 day', 'In 2 days', 'In 5 days']));

  test('every language has plural rules without the phone’s own', () => {
    // React Native's engine has neither of these, but Node does.
    const { PluralRules, Locale } = Intl;
    try {
      Object.assign(Intl, { PluralRules: undefined, Locale: undefined });
      jest.isolateModules(() => {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        require('./plurals');
        expect(Intl.PluralRules).not.toBe(PluralRules);
        languages.forEach(({ code }) => {
          expect(Intl.PluralRules.supportedLocalesOf(code)).toEqual([code]);
          const rules = new Intl.PluralRules(code);
          expect([1, 2, 5].map((n) => rules.select(n))).toEqual(['one', 'other', 'other']);
        });
      });
    } finally {
      Object.assign(Intl, { PluralRules, Locale });
    }
  });
});

describe('choice of language', () => {
  test('follows the phone', () => {
    expect(chooseLanguage('system', 'sv', ['sv', 'en'])).toBe('sv');
    expect(chooseLanguage('system', 'en', ['sv', 'en'])).toBe('en');
  });

  test('a choice in Inställningar wins over the phone', () => {
    expect(chooseLanguage('sv', 'en', ['sv', 'en'])).toBe('sv');
  });

  test('a language the app lacks gives English, or Swedish until English exists', () => {
    expect(chooseLanguage('system', 'de', ['sv', 'en'])).toBe('en');
    expect(chooseLanguage('system', 'de', ['sv'])).toBe('sv');
    expect(chooseLanguage('system', null, ['sv', 'en'])).toBe('en');
    expect(chooseLanguage('fi', 'sv', ['sv', 'en'])).toBe('sv');
  });
});
