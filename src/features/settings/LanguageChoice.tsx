import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { useSettings } from '@/data/settings';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';
import { Icon } from '@/ui/Icon';

type Props = { languages: readonly { code: string; name: string }[] };

/** Spec 8.2. */
export const LanguageChoice = ({ languages }: Props) => {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const chosen = useSettings((state) => state.language);
  const setLanguage = useSettings((state) => state.setLanguage);
  const choices = [
    { value: 'system', name: t('language_system'), spokenIn: i18n.language },
    ...languages.map(({ code, name }) => ({ value: code, name, spokenIn: code })),
  ];

  return (
    <>
      <View accessibilityRole="radiogroup" accessibilityLabel={t('language')} style={styles.list}>
        {choices.map(({ value, name, spokenIn }) => {
          const selected = value === chosen;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLanguage={spokenIn}
              onPress={() => setLanguage(value)}
              style={[styles.choice, selected && { backgroundColor: colors.selected }]}
            >
              <AppText variant={selected ? 'choiceSelected' : 'choice'} style={styles.name}>
                {name}
              </AppText>
              {selected && <Icon name="check" size={20} strokeWidth={3} />}
            </Pressable>
          );
        })}
      </View>
      <AppText variant="note" color={colors.textMuted} style={styles.note}>
        {t('language_events')} {t('settings_stored')}
      </AppText>
    </>
  );
};

const inset = 12;

const styles = StyleSheet.create({
  list: { marginHorizontal: -inset },
  choice: {
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: inset,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: { flex: 1 },
  note: { marginTop: 10 },
});
