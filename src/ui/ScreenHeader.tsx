import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { layout } from '@/theme/layout';

import { IconButton } from './IconButton';
import { ScreenTitle } from './ScreenTitle';

/** The header of a view in the bottom menu: its title, and the gear to Inställningar. */
export const ScreenHeader = ({ title }: { title: string }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: top }]}>
      <ScreenTitle style={styles.title}>{title}</ScreenTitle>
      <IconButton
        icon="settings"
        size={25}
        strokeWidth={1.8}
        label={t('settings')}
        onPress={() => router.push('/settings')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.headerContent,
    paddingStart: layout.sideMargin,
    // The gear's touch area reaches into the margin, so the icon itself lines up with it.
    paddingEnd: layout.sideMargin - 12,
  },
  title: { flex: 1, paddingVertical: 10 },
});
