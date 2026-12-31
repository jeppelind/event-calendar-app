import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { DeviceEventEmitter, Dimensions, Platform, StyleSheet, Text } from 'react-native';

import { KeyboardScreen } from './KeyboardScreen';

let mockInsets = { top: 0, bottom: 0 };
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => mockInsets }));

const window = { ...Dimensions.get('window'), height: 900 };
const keyboard = { endCoordinates: { height: 316, screenX: 0, screenY: 0, width: 400 } };

const show = (bottom: number) => {
  mockInsets = { top: 40, bottom };
  return render(
    <KeyboardScreen>
      <Text>Namn</Text>
    </KeyboardScreen>,
  );
};
const layout = (height: number) =>
  fireEvent(screen.getByTestId('keyboard-space'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 400, height } },
  });
const emit = (name: string) => act(async () => void DeviceEventEmitter.emit(name, keyboard));
const space = () => StyleSheet.flatten(screen.getByTestId('keyboard-space').props.style).paddingBottom;

beforeEach(() => {
  jest.replaceProperty(Platform, 'OS', 'android');
  Dimensions.set({ window, screen: window });
});
afterEach(() => jest.restoreAllMocks());

test('makes space for the keyboard when Android keeps the size of the screen', async () => {
  await show(24);
  await layout(836);
  expect(space()).toBe(0);
  await emit('keyboardDidShow');
  expect(space()).toBe(316);
  await emit('keyboardDidHide');
  expect(space()).toBe(0);
});

test('adds nothing when Android has already made the screen shorter', async () => {
  await show(0);
  await layout(520);
  await emit('keyboardDidShow');
  expect(space()).toBe(0);
});
