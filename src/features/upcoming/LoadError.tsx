import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';
import { FilledButton } from '@/ui/FilledButton';
import { useAnnounce } from '@/ui/useAnnounce';

type Props = { onRetry: () => void };

/** Nothing has been fetched, and the first fetch failed. */
export const LoadError = ({ onRetry }: Props) => {
  const { t } = useTranslation();
  useAnnounce(`${t('error_events')}. ${t('error_hint')}`);
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.full}>
      <AppText variant="messageHeading" style={styles.centered}>
        {t('error_events')}
      </AppText>
      <AppText variant="description" style={[styles.centered, styles.hint]}>
        {t('error_hint')}
      </AppText>
      <FilledButton label={t('retry')} onPress={onRetry} />
    </View>
  );
};

/** The list is there, but more of it couldn't be fetched. */
export const LoadMoreError = ({ onRetry }: Props) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  useAnnounce(t('error_more'));
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.more, { backgroundColor: colors.quiet }]}
    >
      <AppText variant="message">{t('error_more')}</AppText>
      <FilledButton label={t('retry')} onPress={onRetry} />
    </View>
  );
};

const styles = StyleSheet.create({
  full: { paddingTop: 150, paddingHorizontal: 32, alignItems: 'center' },
  centered: { textAlign: 'center' },
  hint: { marginTop: 12, marginBottom: 22 },
  more: { marginTop: 26, padding: layout.sideMargin, gap: 14, alignItems: 'flex-start' },
});
