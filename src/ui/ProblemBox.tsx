import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { useAnnounce } from './useAnnounce';

type Props = { title: string; text: string };

/** Something the person tried didn't work. */
export const ProblemBox = ({ title, text }: Props) => {
  const { colors } = useTheme();
  useAnnounce(`${title} ${text}`);
  return (
    <View accessibilityLiveRegion="polite" style={[styles.box, { backgroundColor: colors.quiet }]}>
      <Icon name="problem" size={22} />
      <AppText variant="problem" style={styles.text}>
        <AppText variant="problemStrong">{title}</AppText> {text}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  text: { flex: 1 },
});
