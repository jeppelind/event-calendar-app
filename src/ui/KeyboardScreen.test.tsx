import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { DeviceEventEmitter, Platform, StyleSheet, Text } from 'react-native';

import { KeyboardScreen } from './KeyboardScreen';

let mockInsets = { top: 0, bottom: 0 };
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => mockInsets }));

const screenHeight = 900;
const top = 40;
const navigationBar = 24;
/** From the bottom of the screen, so with the navigation bar. */
const keyboardHeight = 340;

const page = (
  <KeyboardScreen>
    <Text>Namn</Text>
  </KeyboardScreen>
);
const paddingOf = (testID: string) =>
  Number(StyleSheet.flatten(screen.getByTestId(testID).props.style).paddingBottom ?? 0);

/** What the phone does after the padding of the outer view has changed. */
const layOut = async () => {
  const height = screenHeight - top - paddingOf('safe-area');
  await fireEvent(screen.getByTestId('keyboard-space'), 'layout', {
    persist: () => {},
    nativeEvent: { layout: { x: 0, y: top, width: 400, height } },
  });
};
/** From the bottom of the screen to the content. */
const space = () => paddingOf('safe-area') + paddingOf('keyboard-space');

const setBottomInset = async (bottom: number) => {
  mockInsets = { top, bottom };
  await screen.rerender(page);
  await layOut();
};

const showKeyboard = async () => {
  const endCoordinates = {
    screenX: 0,
    screenY: screenHeight - keyboardHeight,
    width: 400,
    height: keyboardHeight - navigationBar,
  };
  await act(async () => void DeviceEventEmitter.emit('keyboardDidShow', { endCoordinates }));
  await layOut();
};

beforeEach(async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  mockInsets = { top, bottom: navigationBar };
  await render(page);
  await layOut();
});
afterEach(() => jest.restoreAllMocks());

test('stays above the navigation bar without a keyboard', () => {
  expect(space()).toBe(navigationBar);
});

test('ends at the keyboard', async () => {
  await showKeyboard();
  expect(space()).toBe(keyboardHeight);
});

test.each(['before', 'after'])(
  'ends at the keyboard when the safe area grows with it, %s it is reported',
  async (order) => {
    if (order === 'before') await setBottomInset(keyboardHeight);
    await showKeyboard();
    if (order === 'after') await setBottomInset(keyboardHeight);
    expect(space()).toBe(keyboardHeight);

    await act(async () => void DeviceEventEmitter.emit('keyboardDidHide', {}));
    await setBottomInset(navigationBar);
    expect(space()).toBe(navigationBar);
  },
);
