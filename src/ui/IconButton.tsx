import { Pressable, StyleSheet } from 'react-native';

import { layout } from '@/theme/layout';

import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  size: number;
  strokeWidth?: number;
  /** Spoken, because the button has no text. */
  label: string;
  onPress: () => void;
};

export const IconButton = ({ icon, size, strokeWidth, label, onPress }: Props) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    style={({ pressed }) => [styles.button, pressed && styles.pressed]}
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
});
