import type { TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Props = Omit<TabTriggerSlotProps, 'ref'> & {
  ref?: ComponentProps<typeof Pressable>['ref'];
  icon: IconName;
  label: string;
};

/** A button in the bottom menu. `isFocused` comes from the router. */
export const MenuButton = ({ icon, label, isFocused = false, href, ...props }: Props) => {
  const { colors } = useTheme();
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={[styles.button, isFocused && { backgroundColor: colors.selected }]}
    >
      <Icon name={icon} size={22} />
      <AppText
        variant={isFocused ? 'menuSelected' : 'menu'}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={12 / 13}
      >
        {label}
      </AppText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: layout.menuButton,
    borderRadius: 18,
    gap: 2,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
