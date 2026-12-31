import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { Button } from './Button';
import { useAnnounce } from './useAnnounce';

type Props = { title: string; onRetry: () => void };

/** Nothing is saved, and the fetch failed (spec 9.1 and 9.4). */
export const LoadError = ({ title, onRetry }: Props) => {
  const { t } = useTranslation();
  useAnnounce(`${title}. ${t('error_hint')}`);
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.full}>
      <AppText variant="messageHeading" style={styles.centered}>
        {title}
      </AppText>
      <AppText variant="description" style={[styles.centered, styles.hint]}>
        {t('error_hint')}
      </AppText>
      <Button label={t('retry')} onPress={onRetry} />
    </View>
  );
};

const styles = StyleSheet.create({
  full: { paddingTop: 150, paddingHorizontal: 32, alignItems: 'center' },
  centered: { textAlign: 'center' },
  hint: { marginTop: 12, marginBottom: 22 },
});
