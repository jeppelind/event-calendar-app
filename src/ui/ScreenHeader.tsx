import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useIsEditor } from '@/data/session';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { IconButton } from './IconButton';
import { ScreenTitle } from './ScreenTitle';

/** The gear to Inställningar, a plus for editors, and what a view in the bottom menu has before it. */
export const HeaderBar = ({ children }: { children: ReactNode }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const isEditor = useIsEditor();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: top }]}>
      {children}
      {isEditor && (
        <IconButton
          icon="add"
          size={26}
          label={t('event_add')}
          onPress={() => router.push('/new')}
        />
      )}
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

type Props = {
  title: string;
  /** A button beside the gear. */
  action?: { label: string; onPress: () => void };
};

export const ScreenHeader = ({ title, action }: Props) => {
  const { colors } = useTheme();
  return (
    <HeaderBar>
      <ScreenTitle style={styles.title}>{title}</ScreenTitle>
      {action && (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          style={[styles.action, { backgroundColor: colors.ongoingButton }]}
        >
          <AppText variant="button" color={colors.onOngoingButton}>
            {action.label}
          </AppText>
        </Pressable>
      )}
    </HeaderBar>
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
  action: {
    minHeight: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
    marginEnd: 4,
    justifyContent: 'center',
  },
  title: { flex: 1, paddingVertical: 10 },
});
