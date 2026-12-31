import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet, View, type HostInstance } from 'react-native';

import { removeEvent } from '@/data/changes';
import type { CalendarEvent } from '@/domain/event';
import { AppText } from '@/ui/AppText';
import { BottomSheet } from '@/ui/BottomSheet';
import { Button } from '@/ui/Button';
import { ProblemBox } from '@/ui/ProblemBox';

type Props = { event: CalendarEvent; onClose: () => void };

/** Deleting can't be undone, so it always asks first. */
export const DeleteSheet = ({ event, onClose }: Props) => {
  const { t } = useTranslation();
  const router = useRouter();
  const title = useRef<HostInstance>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<'signedOut' | 'failed'>();

  const confirm = async () => {
    setBusy(true);
    setProblem(undefined);
    const result = await removeEvent(event.id);
    setBusy(false);
    if (result !== 'deleted') return setProblem(result);
    // The row and this sheet are gone with the event.
    AccessibilityInfo.announceForAccessibility(t('event_deleted'));
  };

  return (
    <BottomSheet title={title} onClose={onClose}>
      <AppText ref={title} variant="monthHeading" accessibilityRole="header" style={styles.title}>
        {t('delete_question', { name: event.name })}
      </AppText>
      <AppText variant="description" style={styles.text}>
        {t('delete_text')}
      </AppText>
      {problem && (
        <View style={styles.problem}>
          <ProblemBox
            title={t(problem === 'failed' ? 'delete_failed' : 'signed_out_title')}
            text={t(problem === 'failed' ? 'error_hint' : 'signed_out_text')}
          />
        </View>
      )}
      {problem === 'signedOut' ? (
        <Button
          size="large"
          label={t('sign_in')}
          onPress={() => {
            onClose();
            router.push('/sign-in');
          }}
        />
      ) : (
        <Button size="large" label={t('event_delete')} busy={busy} onPress={confirm} />
      )}
      <Button size="large" outlined label={t('cancel')} onPress={onClose} style={styles.cancel} />
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  title: { marginTop: 8 },
  text: { marginTop: 10, marginBottom: 22 },
  problem: { marginBottom: 14 },
  cancel: { marginTop: 8 },
});
