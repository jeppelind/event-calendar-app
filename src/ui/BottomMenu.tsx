import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

export const BottomMenu = ({ children, ...props }: ViewProps & { children?: ReactNode }) => {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      {...props}
      accessibilityRole="tablist"
      style={[
        styles.menu,
        { backgroundColor: colors.background, paddingBottom: Math.max(bottom, layout.menuBottom) },
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  menu: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: layout.menuTop,
    paddingHorizontal: layout.sideMargin,
  },
});
