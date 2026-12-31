import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { useAnnounce } from '@/ui/useAnnounce';

type Props = { onRetry: () => void };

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
      <Button label={t('retry')} onPress={onRetry} />
    </View>
  );
};

const styles = StyleSheet.create({
  more: { marginTop: 26, padding: layout.sideMargin, gap: 14, alignItems: 'flex-start' },
});
