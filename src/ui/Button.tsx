import type { Ref } from 'react';
import {
  Pressable,
  StyleSheet,
  type HostInstance,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import type { TypographyKey } from '@/theme/typography';
import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

const sizes = {
  small: { height: 44, padding: 16, icon: 20, text: 'buttonSmall' },
  normal: { height: 48, padding: 22, icon: 20, text: 'button' },
  large: { height: 56, padding: 22, icon: 24, text: 'buttonLarge' },
} as const satisfies Record<string, { text: TypographyKey } & Record<string, unknown>>;

type Props = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  size?: keyof typeof sizes;
  outlined?: boolean;
  /** What the button started is still going on. */
  busy?: boolean;
  /** The text colour of the surface the button is on, and the surface's own. */
  color?: string;
  onColor?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<HostInstance>;
};

export const Button = ({
  label,
  onPress,
  icon,
  size = 'normal',
  outlined = false,
  busy = false,
  color,
  onColor,
  style,
  ref,
}: Props) => {
  const { colors } = useTheme();
  const { height, padding, icon: iconSize, text } = sizes[size];
  const fill = color ?? colors.text;
  const ink = outlined ? fill : (onColor ?? colors.background);
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityState={{ busy, disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          minHeight: height,
          borderRadius: height / 2,
          paddingHorizontal: icon ? 10 : padding,
          borderColor: fill,
          backgroundColor: outlined ? undefined : fill,
        },
        style,
        (pressed || busy) && styles.dimmed,
      ]}
    >
      {icon && <Icon name={icon} size={iconSize} color={ink} />}
      <AppText variant={text} color={ink} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    borderWidth: 2,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: { flexShrink: 1 },
  dimmed: { opacity: 0.7 },
});
