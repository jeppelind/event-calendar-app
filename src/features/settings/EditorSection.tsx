import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { signOut, useSignedInName } from '@/data/session';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';

/** The only thing about editing that shows when signed out (spec 8.3). */
export const EditorSection = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const name = useSignedInName();
  return (
    <>
      <AppText variant="sectionHeading" accessibilityRole="header" style={styles.heading}>
        {t('editors')}
      </AppText>
      <AppText variant="description" accessibilityLiveRegion="polite" style={styles.text}>
        {name === undefined ? t('sign_in_reason') : t('signed_in_as', { name })}
      </AppText>
      {name === undefined ? (
        <Button
          outlined
          label={t('sign_in')}
          onPress={() => router.push('/sign-in')}
          style={styles.button}
        />
      ) : (
        <Button outlined label={t('sign_out')} onPress={signOut} style={styles.button} />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  heading: { marginTop: 34, marginBottom: 8 },
  text: { marginBottom: 14 },
  button: { alignSelf: 'flex-start' },
});
