import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { appearances, useSettings } from '@/data/settings';
import { fitWord } from '@/theme/fitWord';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';
import { Icon } from '@/ui/Icon';

import { AppearancePreview } from './AppearancePreview';

const labels = { system: 'theme_system', light: 'theme_light', dark: 'theme_dark' } as const;
const hints = {
  system: 'theme_system_text',
  light: 'theme_light_text',
  dark: 'theme_dark_text',
} as const;

const widest = 112;
const smallestGap = 7;
const ringSpace = 3;

/** Spec 8.1. The previews are 112 wide, or less where three of them don't fit. */
export const AppearanceChoice = () => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width: screen, fontScale } = useWindowDimensions();
  const chosen = useSettings((state) => state.appearance);
  const setAppearance = useSettings((state) => state.setAppearance);
  const available = (screen - 2 * layout.sideMargin - 2 * smallestGap) / 3;
  const width = Math.min(widest, Math.floor(available));

  return (
    <>
      <View accessibilityRole="radiogroup" accessibilityLabel={t('appearance')} style={styles.row}>
        {appearances.map((appearance) => {
          const selected = appearance === chosen;
          return (
            <Pressable
              key={appearance}
              accessibilityRole="radio"
              accessibilityLabel={t(labels[appearance])}
              accessibilityState={{ checked: selected }}
              onPress={() => setAppearance(appearance)}
              style={{ width }}
            >
              <View style={styles.preview}>
                <AppearancePreview appearance={appearance} width={width - 2 * ringSpace} />
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    {
                      borderRadius: (width * 19) / widest,
                      borderWidth: selected ? 3 : 1,
                      borderColor: selected ? colors.text : colors.emptyDot,
                    },
                  ]}
                />
                {selected && (
                  <View style={[styles.tick, { backgroundColor: colors.text }]}>
                    <Icon name="check" size={18} strokeWidth={3} color={colors.background} />
                  </View>
                )}
              </View>
              <AppText
                variant="label"
                style={[styles.label, fitWord('label', t(labels[appearance]), width, fontScale)]}
              >
                {t(labels[appearance])}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText variant="description" accessibilityLiveRegion="polite" style={styles.hint}>
        {t(hints[chosen])}
      </AppText>
    </>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  preview: { padding: ringSpace },
  tick: {
    position: 'absolute',
    bottom: -14,
    alignSelf: 'center',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { marginTop: 24, textAlign: 'center' },
  hint: { marginTop: 22 },
});
