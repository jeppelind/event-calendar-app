declare global {
  var mockStorage: Map<string, string>;
}

const startApp = (): typeof import('./settings') => {
  jest.resetModules();
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('./settings');
};

beforeEach(() => globalThis.mockStorage.clear());

test('follows the phone until something is chosen', () => {
  const { appearance, language } = startApp().useSettings.getState();
  expect({ appearance, language }).toEqual({ appearance: 'system', language: 'system' });
});

test('choices survive a restart, and are there at once', () => {
  const { useSettings } = startApp();
  useSettings.getState().setAppearance('dark');
  useSettings.getState().setLanguage('en');

  const { appearance, language } = startApp().useSettings.getState();
  expect({ appearance, language }).toEqual({ appearance: 'dark', language: 'en' });
});

test('stored values the app doesn’t know are ignored', () => {
  globalThis.mockStorage.set(
    'settings',
    JSON.stringify({ state: { appearance: 'sepia', language: 7 }, version: 0 }),
  );
  const { appearance, language } = startApp().useSettings.getState();
  expect({ appearance, language }).toEqual({ appearance: 'system', language: 'system' });
});
