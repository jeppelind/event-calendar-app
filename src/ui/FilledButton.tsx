import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';

type Props = {
  label: string;
  onPress: () => void;
  small?: boolean;
  /** What the button started is still going on. */
  busy?: boolean;
};

export const FilledButton = ({ label, onPress, small = false, busy = false }: Props) => {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy, disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        small && styles.small,
        { backgroundColor: colors.text },
        (pressed || busy) && styles.dimmed,
      ]}
    >
      <AppText variant={small ? 'buttonSmall' : 'button'} color={colors.background}>
        {label}
      </AppText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  small: { minHeight: 44, borderRadius: 22, paddingHorizontal: 16 },
  dimmed: { opacity: 0.7 },
});
