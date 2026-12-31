import { useLocales } from 'expo-localization';
import { useLayoutEffect } from 'react';

import { useSettings } from '@/data/settings';

import { chooseLanguage } from './chooseLanguage';
import i18n, { languages } from './index';

const codes = languages.map(({ code }) => code);

/** Keeps the texts in step with the choice in Inställningar and the phone. Used once, at the root. */
export const useAppLanguage = () => {
  const choice = useSettings((state) => state.language);
  const [phone] = useLocales();
  const language = chooseLanguage(choice, phone.languageCode, codes);

  useLayoutEffect(() => {
    if (i18n.language !== language) i18n.changeLanguage(language);
  }, [language]);
};
