import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';

type Props = { label: string; onPress: () => void };

export const FilledButton = ({ label, onPress }: Props) => {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.text },
        pressed && styles.pressed,
      ]}
    >
      <AppText variant="button" color={colors.background}>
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
  pressed: { opacity: 0.7 },
});
