import type { ReactNode } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * A whole screen with text fields. It keeps its content above the keyboard, and inside the phone's
 * safe area at the top and bottom, so nothing inside it may add the safe area again.
 *
 * On Android the safe area at the bottom can include the keyboard while it is open:
 * https://github.com/AppAndFlow/react-native-safe-area-context/pull/823
 * The safe area is therefore outside KeyboardAvoidingView, which then only adds what is missing.
 */
export const KeyboardScreen = ({ children }: { children: ReactNode }) => {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View testID="safe-area" style={[styles.screen, { paddingTop: top, paddingBottom: bottom }]}>
      <KeyboardAvoidingView testID="keyboard-space" behavior="padding" style={styles.screen}>
        {children}
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({ screen: { flex: 1 } });
