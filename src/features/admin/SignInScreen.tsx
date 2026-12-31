import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type TextInputInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { signIn, type SignInResult } from '@/data/session';
import { layout } from '@/theme/layout';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { IconButton } from '@/ui/IconButton';
import { ProblemBox } from '@/ui/ProblemBox';
import { ScreenTitle } from '@/ui/ScreenTitle';
import { TextField } from '@/ui/TextField';

const problems = { wrong: 'sign_in_wrong', later: 'try_later', offline: 'error_hint' } as const;

export const SignInScreen = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const passwordField = useRef<TextInputInstance>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Exclude<SignInResult, 'signedIn'>>();

  const submit = async () => {
    if (busy) return;
    setProblem(undefined);
    const address = email.trim();
    if (address === '' || password === '') return setProblem('wrong');
    setBusy(true);
    const result = await signIn(address, password);
    setBusy(false);
    if (result === 'signedIn') router.back();
    else setProblem(result);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: top }]}>
      <View style={styles.header}>
        <IconButton icon="back" size={26} label={t('back')} onPress={() => router.back()} />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: bottom + 32 }]}
      >
        <ScreenTitle>{t('sign_in')}</ScreenTitle>
        <AppText variant="description" style={styles.text}>
          {t('sign_in_text')}
        </AppText>
        <TextField
          label={t('email')}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordField.current?.focus()}
        />
        <View style={styles.password}>
          <TextField
            ref={passwordField}
            label={t('password')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
          />
        </View>
        {problem && (
          <View style={styles.problem}>
            <ProblemBox title={t('sign_in_failed')} text={t(problems[problem])} />
          </View>
        )}
        <Button
          size="large"
          label={t('sign_in')}
          busy={busy}
          onPress={submit}
          style={problem ? styles.afterProblem : styles.button}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingStart: 8, paddingBottom: 12 },
  content: { paddingHorizontal: layout.sideMargin },
  text: { marginTop: 12, marginBottom: 28 },
  password: { marginTop: 18 },
  problem: { marginTop: 20 },
  button: { marginTop: 28 },
  afterProblem: { marginTop: 20 },
});
