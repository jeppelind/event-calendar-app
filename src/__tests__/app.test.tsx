import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { useLocales } from 'expo-localization';
import { renderRouter } from 'expo-router/testing-library';
import { useColorScheme } from 'react-native';

import { useSettings } from '@/data/settings';
import { SettingsScreen } from '@/features/settings/SettingsScreen';
import i18n from '@/i18n';
import { darkColors, lightColors } from '@/theme/colors';
import { mockApi } from '@/testing/mockApi';

jest.mock('expo-localization', () => ({
  ...jest.requireActual('expo-localization'),
  useLocales: jest.fn(),
}));
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(),
}));

const phone = ({ language = 'sv', scheme = 'light' }) => {
  jest.mocked(useLocales).mockReturnValue([{ languageCode: language }] as never);
  jest.mocked(useColorScheme).mockReturnValue(scheme as 'light' | 'dark');
};

const openSettings = async () => {
  await renderRouter('./src/app');
  await fireEvent.press(screen.getAllByRole('button', { name: 'Inställningar' })[0]);
};

beforeEach(async () => {
  phone({});
  mockApi([]);
  useSettings.setState({ appearance: 'system', language: 'system' });
  await act(() => i18n.changeLanguage('sv'));
});

test('opens on Kommande and switches to Året', async () => {
  await renderRouter('./src/app');
  expect(screen.getByRole('tab', { name: 'Kommande' })).toBeSelected();

  await fireEvent.press(screen.getByRole('tab', { name: 'Året' }));
  expect(screen.getByRole('tab', { name: 'Året' })).toBeSelected();
  expect(screen.getByRole('header', { name: String(new Date().getFullYear()) })).toBeOnTheScreen();
});

test('appearance changes at once', async () => {
  await openSettings();
  const title = () => screen.getByRole('header', { name: 'Inställningar' });
  expect(title()).toHaveStyle({ color: lightColors.text });
  expect(
    within(screen.getByLabelText('Utseende')).getByRole('radio', { checked: true }),
  ).toHaveAccessibleName('System');

  await fireEvent.press(screen.getByRole('radio', { name: 'Mörkt' }));
  expect(title()).toHaveStyle({ color: darkColors.text });
  expect(screen.getByText('Appen är alltid mörk.')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('radio', { name: 'Ljust' }));
  expect(title()).toHaveStyle({ color: lightColors.text });
});

test('follows a phone in dark mode', async () => {
  phone({ scheme: 'dark' });
  await openSettings();
  expect(screen.getByRole('header', { name: 'Inställningar' })).toHaveStyle({
    color: darkColors.text,
  });
});

test('language changes at once, and each language is written in its own', async () => {
  await openSettings();
  await fireEvent.press(screen.getByRole('radio', { name: 'English' }));
  expect(screen.getByRole('header', { name: 'Settings' })).toBeOnTheScreen();
  expect(screen.getByRole('radio', { name: 'Svenska' })).toBeOnTheScreen();
  expect(within(screen.getByLabelText('Language')).getAllByRole('radio')).toHaveLength(3);
});

test('a phone in a language the app lacks gets English', async () => {
  phone({ language: 'de' });
  await renderRouter('./src/app');
  expect(screen.getByRole('tab', { name: 'Upcoming' })).toBeOnTheScreen();
});

test('the language setting is hidden while the app has one language', async () => {
  await renderRouter({
    index: () => <SettingsScreen availableLanguages={[{ code: 'sv', name: 'Svenska' }]} />,
  });
  expect(screen.getByText('Utseende')).toBeOnTheScreen();
  expect(screen.queryByText('Språk')).toBeNull();
});
