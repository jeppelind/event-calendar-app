import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { FilledButton } from './FilledButton';
import { useAnnounce } from './useAnnounce';

type Props = { onRetry: () => void; busy: boolean };

/** Saved events are on screen, and they couldn't be updated (spec 9.1). */
export const OfflineBanner = ({ onRetry, busy }: Props) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const title = t('offline_title');
  const text = t('offline_text');
  useAnnounce(`${title} ${text}`);

  // Spec 12.5: the button goes below a text that needs more than three lines beside it.
  const [tooTight, setTooTight] = useState<string>();
  const space = [width, fontScale, text].join();
  const stacked = tooTight === space;

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.banner, stacked && styles.stacked, { backgroundColor: colors.quiet }]}
    >
      <AppText
        variant="banner"
        style={!stacked && styles.beside}
        onTextLayout={({ nativeEvent }) => {
          if (nativeEvent.lines.length > 3) setTooTight(space);
        }}
      >
        <AppText variant="bannerStrong">{title}</AppText> {text}
      </AppText>
      <FilledButton small busy={busy} label={t('retry')} onPress={onRetry} />
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    minHeight: 68,
    paddingVertical: 12,
    paddingHorizontal: layout.sideMargin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stacked: { flexDirection: 'column', alignItems: 'flex-start' },
  beside: { flex: 1 },
});
