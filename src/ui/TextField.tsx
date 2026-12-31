import type { Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { typography } from '@/theme/typography';
import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { useAnnounce } from './useAnnounce';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  /** What is wrong with the text, shown below the field. */
  problem?: string;
  ref?: Ref<TextInputInstance>;
};

export const TextField = ({ label, problem, multiline, ref, ...props }: Props) => {
  const { dark, colors } = useTheme();
  return (
    <View>
      {/* The field itself has the label for screen readers. */}
      <AppText
        variant="fieldLabel"
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={styles.label}
      >
        {label}
      </AppText>
      <TextInput
        {...props}
        ref={ref}
        multiline={multiline}
        accessibilityLabel={label}
        keyboardAppearance={dark ? 'dark' : 'light'}
        selectionColor={colors.text}
        style={[
          typography.field,
          styles.field,
          multiline && styles.multiline,
          { color: colors.text, borderColor: colors.fieldBorder },
        ]}
      />
      {problem !== undefined && <Problem text={problem} />}
    </View>
  );
};

const Problem = ({ text }: { text: string }) => {
  useAnnounce(text);
  return (
    <AppText variant="bannerStrong" accessibilityLiveRegion="polite" style={styles.problem}>
      {text}
    </AppText>
  );
};

const styles = StyleSheet.create({
  label: { marginBottom: 6 },
  field: {
    minHeight: 50,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  multiline: { minHeight: 74, textAlignVertical: 'top' },
  problem: { marginTop: 6 },
});
