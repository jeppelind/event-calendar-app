// React Native's JavaScript engine has no Intl.PluralRules, which i18next needs for plural forms.
// Every language in the app needs its own line here.
import '@formatjs/intl-pluralrules/polyfill.js';
import '@formatjs/intl-pluralrules/locale-data/en.js';
import '@formatjs/intl-pluralrules/locale-data/sv.js';
