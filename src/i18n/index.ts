import './plurals';

import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import sv from './locales/sv.json';

/** Every language the app has, by its own name. Names are not translated (spec 8.2). */
export const languages = [
  { code: 'sv', name: 'Svenska' },
  { code: 'en', name: 'English' },
] as const;

export type LanguageCode = (typeof languages)[number]['code'];

export const defaultNS = 'translation';
export const resources = { sv: { translation: sv }, en: { translation: en } };

const i18n = createInstance();

i18n.use(initReactI18next).init({
  lng: 'sv',
  fallbackLng: 'sv',
  defaultNS,
  resources,
  // Everything is bundled, so texts are ready before the first frame.
  initAsync: false,
  interpolation: { escapeValue: false },
});

export default i18n;
