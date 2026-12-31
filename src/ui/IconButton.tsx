import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { layout } from '@/theme/layout';

import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  size: number;
  strokeWidth?: number;
  /** Spoken, because the button has no text. */
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const IconButton = ({ icon, size, strokeWidth, label, onPress, disabled = false, style }: Props) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ disabled }}
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [styles.button, style, pressed && styles.pressed, disabled && styles.disabled]}
  >
    <Icon name={icon} size={size} strokeWidth={strokeWidth} />
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    width: layout.iconButton,
    height: layout.iconButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.5 },
  disabled: { opacity: 0.3 },
});
