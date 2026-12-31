import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AccessibilityInfo,
  AppState,
  Linking,
  Pressable,
  StyleSheet,
  View,
  type HostInstance,
} from 'react-native';

import { hasAccess, openInCalendar, saveToCalendar, useIsSaved } from '@/data/calendar';
import { useIsEditor } from '@/data/session';
import type { Day } from '@/domain/days';
import type { CalendarEvent } from '@/domain/event';
import { ShareSheet } from '@/features/share/ShareSheet';
import { AppText } from '@/ui/AppText';
import { focusAfterSheet } from '@/ui/BottomSheet';
import { Button } from '@/ui/Button';
import { useAnnounce } from '@/ui/useAnnounce';

import { EditorActions } from './EditorActions';

type Props = {
  event: CalendarEvent;
  today: Day;
  /** The colours of the open row or block. */
  color: string;
  background: string;
};

/** The buttons in an open event (spec 5.5 and 5.6). */
export const EventActions = ({ event, today, color, background }: Props) => {
  const { t } = useTranslation();
  const saved = useIsSaved(event.id);
  const isEditor = useIsEditor();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<'denied' | 'calendar_failed' | 'calendar_open_failed'>();
  const [sharing, setSharing] = useState(false);
  const shareButton = useRef<HostInstance>(null);

  const pressCalendar = async () => {
    setBusy(true);
    setProblem(undefined);
    const result = saved ? await openInCalendar(event) : await saveToCalendar(event);
    if (result === 'saved') AccessibilityInfo.announceForAccessibility(t('calendar_saved'));
    if (result === 'denied') setProblem(result);
    if (result === 'failed') setProblem(saved ? 'calendar_open_failed' : 'calendar_failed');
    setBusy(false);
  };

  // The message goes away when access has been given in the phone's settings.
  useEffect(() => {
    if (problem !== 'denied') return;
    const subscription = AppState.addEventListener('change', async (state) => {
      if (state === 'active' && (await hasAccess())) setProblem(undefined);
    });
    return () => subscription.remove();
  }, [problem]);

  const closeSheet = () => {
    setSharing(false);
    focusAfterSheet(shareButton);
  };

  return (
    <>
      <View style={styles.buttons}>
        <Button
          icon={saved ? 'calendarSaved' : 'calendarAdd'}
          label={t(saved ? 'calendar_open' : 'calendar_save')}
          busy={busy}
          color={color}
          onColor={background}
          onPress={pressCalendar}
          style={styles.calendar}
        />
        <Button
          ref={shareButton}
          outlined
          icon="share"
          label={t('share')}
          color={color}
          onPress={() => setSharing(true)}
          style={styles.share}
        />
      </View>
      {isEditor && <EditorActions event={event} color={color} />}
      {problem === 'denied' && <Denied color={color} />}
      {problem && problem !== 'denied' && <Failed text={t(problem)} color={color} />}
      {sharing && <ShareSheet event={event} today={today} onClose={closeSheet} />}
    </>
  );
};

const Denied = ({ color }: { color: string }) => {
  const { t } = useTranslation();
  useAnnounce(`${t('calendar_denied_title')} ${t('calendar_denied_text')}`);
  return (
    <View accessibilityLiveRegion="polite" style={styles.problem}>
      <AppText variant="problem" color={color}>
        <AppText variant="problemStrong" color={color}>
          {t('calendar_denied_title')}
        </AppText>{' '}
        {t('calendar_denied_text')}
      </AppText>
      <Pressable
        accessibilityRole="link"
        onPress={() => Linking.openSettings()}
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      >
        <AppText variant="button" color={color} style={styles.linkText}>
          {t('open_settings')}
        </AppText>
      </Pressable>
    </View>
  );
};

const Failed = ({ text, color }: { text: string; color: string }) => {
  useAnnounce(text);
  return (
    <View accessibilityLiveRegion="polite" style={styles.problem}>
      <AppText variant="problemStrong" color={color}>
        {text}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  // The buttons stack at full width when they don't fit beside each other (spec 12.5).
  buttons: { marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  calendar: { flexGrow: 1.6 },
  share: { flexGrow: 1 },
  problem: { marginTop: 16 },
  link: { minHeight: 44, marginTop: 4, alignSelf: 'flex-start', justifyContent: 'center' },
  linkText: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.5 },
});
