import type { ReactNode, RefObject } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type HostInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { backdrop } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

import { useReducedMotion } from './useReducedMotion';

type Props = {
  /** Gets the focus of a screen reader when the sheet opens. */
  title: RefObject<HostInstance | null>;
  onClose: () => void;
  children: ReactNode;
};

/** A sheet over the screen. A tap outside closes it, and so does the phone's back button. */
export const BottomSheet = ({ title, onClose, children }: Props) => {
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={onClose}
      onShow={() => {
        if (title.current) AccessibilityInfo.sendAccessibilityEvent(title.current, 'focus');
      }}
    >
      <View style={styles.screen}>
        <Pressable
          testID="outside"
          accessible={false}
          importantForAccessibility="no"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: backdrop }]}
        />
        <View
          accessibilityViewIsModal
          style={[styles.sheet, { backgroundColor: colors.sheet, marginTop: top + 8 }]}
        >
          <ScrollView
            alwaysBounceVertical={false}
            contentContainerStyle={[styles.content, { paddingBottom: bottom + 28 }]}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

/** Moves the focus back to the button that opened a sheet. */
export const focusAfterSheet = (button: RefObject<HostInstance | null>) => {
  // Once the sheet is gone. Until then the phone keeps the focus inside it.
  setTimeout(() => {
    if (button.current) AccessibilityInfo.sendAccessibilityEvent(button.current, 'focus');
  }, 500);
};

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'flex-end' },
  sheet: { flexShrink: 1, borderTopStartRadius: 28, borderTopEndRadius: 28, overflow: 'hidden' },
  content: { paddingTop: 20, paddingHorizontal: layout.sideMargin },
});
