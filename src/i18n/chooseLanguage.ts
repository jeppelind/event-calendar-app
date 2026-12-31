import type { LanguageCode } from './index';

/**
 * Spec 12.4: the choice in Inställningar, otherwise the phone's language, otherwise English, and
 * Swedish for as long as the app has no English.
 */
export const chooseLanguage = (
  choice: string,
  phone: string | null | undefined,
  available: readonly LanguageCode[],
): LanguageCode => {
  const find = (code: string | null | undefined) => available.find((language) => language === code);
  return find(choice) ?? find(phone) ?? find('en') ?? 'sv';
};
