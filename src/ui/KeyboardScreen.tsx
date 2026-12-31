import { useEffect, useState, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * A whole screen with text fields. It keeps its content above the keyboard, and inside the phone's
 * safe area at the top and bottom.
 */
export const KeyboardScreen = ({ children }: { children: ReactNode }) => {
  const { top, bottom } = useSafeAreaInsets();
  const Space = Platform.OS === 'ios' ? IosSpace : AndroidSpace;
  return (
    <View style={[styles.screen, { paddingTop: top, paddingBottom: bottom }]}>
      <Space>{children}</Space>
    </View>
  );
};

const IosSpace = ({ children }: { children: ReactNode }) => (
  <KeyboardAvoidingView behavior="padding" style={styles.screen}>
    {children}
  </KeyboardAvoidingView>
);

/**
 * KeyboardAvoidingView goes by the keyboard's position, and made the space twice on an Android
 * phone. This goes by the keyboard's height, less what Android has already taken off the screen.
 */
const AndroidSpace = ({ children }: { children: ReactNode }) => {
  const window = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const [height, setHeight] = useState<number>();
  // Without the phone's navigation bar, which the safe area covers.
  const [keyboard, setKeyboard] = useState(0);

  useEffect(() => {
    const listeners = [
      Keyboard.addListener('keyboardDidShow', (event) => setKeyboard(event.endCoordinates.height)),
      Keyboard.addListener('keyboardDidHide', () => setKeyboard(0)),
    ];
    return () => listeners.forEach((listener) => listener.remove());
  }, []);

  const taken = height === undefined ? 0 : Math.max(window.height - top - bottom - height, 0);
  return (
    <View
      testID="keyboard-space"
      onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
      style={[styles.screen, { paddingBottom: Math.max(keyboard - taken, 0) }]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({ screen: { flex: 1 } });
