import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { languages } from '@/i18n';
import { layout } from '@/theme/layout';
import { AppText } from '@/ui/AppText';
import { IconButton } from '@/ui/IconButton';
import { ScreenTitle } from '@/ui/ScreenTitle';

import { AppearanceChoice } from './AppearanceChoice';
import { EditorSection } from './EditorSection';
import { LanguageChoice } from './LanguageChoice';

type Props = { availableLanguages?: readonly { code: string; name: string }[] };

export const SettingsScreen = ({ availableLanguages = languages }: Props) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: top }]}>
      <View style={styles.header}>
        <IconButton icon="back" size={26} label={t('back')} onPress={() => router.back()} />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottom + 32 }]}>
        <ScreenTitle>{t('settings')}</ScreenTitle>
        <AppText variant="sectionHeading" accessibilityRole="header" style={styles.appearance}>
          {t('appearance')}
        </AppText>
        <AppearanceChoice />
        {availableLanguages.length > 1 && (
          <>
            <AppText variant="sectionHeading" accessibilityRole="header" style={styles.language}>
              {t('language')}
            </AppText>
            <LanguageChoice languages={availableLanguages} />
          </>
        )}
        <EditorSection />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingStart: 8, paddingBottom: 12 },
  content: { paddingHorizontal: layout.sideMargin },
  appearance: { marginTop: 34, marginBottom: 16 },
  language: { marginTop: 28, marginBottom: 8 },
});
