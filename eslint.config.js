const { defineConfig, globalIgnores } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

const noHexColours = {
  selector: 'Literal[value=/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i]',
  message: 'Colours come from src/theme.',
};
const noLeftOrRight = {
  selector:
    'Property[key.name=/^(left|right|(margin|padding)(Left|Right)|border(Top|Bottom)?(Left|Right)(Width|Color|Radius))$/]',
  message: 'Use start and end, so that languages written from right to left work.',
};

module.exports = defineConfig([
  globalIgnores(['dist/*', 'android/*', 'ios/*', '.expo/*']),
  expo,
  { files: ['jest.setup.js'], languageOptions: { globals: { jest: 'readonly' } } },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: { 'no-restricted-syntax': ['error', noHexColours, noLeftOrRight] },
  },
  { files: ['src/__tests__/**'], rules: { 'no-restricted-syntax': ['error', noHexColours] } },
  {
    files: ['src/theme/**'],
    rules: { 'no-restricted-syntax': ['error', noLeftOrRight] },
  },
  {
    files: ['src/domain/**'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['react', 'react-native', 'react-native/*', 'expo-*', '@/data/*', '@/i18n/*'] },
      ],
      'no-restricted-globals': ['error', 'Date'],
    },
  },
]);
