import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type HostInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

import type { Day } from '@/domain/days';
import type { CalendarEvent } from '@/domain/event';
import { useDates } from '@/i18n/useDates';
import { layout } from '@/theme/layout';
import { backdrop } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { IconButton } from '@/ui/IconButton';
import { useReducedMotion } from '@/ui/useReducedMotion';

import { ShareCard } from './ShareCard';

type Props = { event: CalendarEvent; today: Day; onClose: () => void };

export const ShareSheet = ({ event, today, onClose }: Props) => {
  const { t } = useTranslation();
  const dates = useDates();
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const card = useRef<HostInstance>(null);
  const title = useRef<HostInstance>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<'copied' | 'share_failed'>();

  const report = (key: 'copied' | 'share_failed') => {
    setMessage(key);
    AccessibilityInfo.announceForAccessibility(t(key));
  };

  const shareCard = async () => {
    setBusy(true);
    try {
      const image = await captureRef(card, { format: 'png', result: 'tmpfile' });
      await Sharing.shareAsync(image, { mimeType: 'image/png', UTI: 'public.png' });
      onClose();
    } catch {
      report('share_failed');
      setBusy(false);
    }
  };

  const copy = async () => {
    const lines = [event.name, dates.dateAndYear(event), event.description];
    await Clipboard.setStringAsync(lines.filter(Boolean).join('\n'));
    report('copied');
  };

  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={onClose}
      onShow={() => {
        if (title.current) AccessibilityInfo.sendAccessibilityEvent(title.current, 'focus');
      }}
    >
      <View style={styles.screen}>
        <Pressable
          testID="outside"
          accessible={false}
          importantForAccessibility="no"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: backdrop }]}
        />
        <View
          accessibilityViewIsModal
          style={[styles.sheet, { backgroundColor: colors.sheet, marginTop: top + 8 }]}
        >
          <ScrollView
            alwaysBounceVertical={false}
            contentContainerStyle={[styles.content, { paddingBottom: bottom + 28 }]}
          >
            <View style={styles.header}>
              <AppText
                ref={title}
                variant="monthHeading"
                accessibilityRole="header"
                style={styles.title}
              >
                {t('share_title')}
              </AppText>
              <IconButton
                icon="close"
                size={24}
                label={t('close')}
                onPress={onClose}
                style={[styles.round, { backgroundColor: colors.quiet }]}
              />
            </View>
            <View style={styles.preview}>
              <ShareCard ref={card} event={event} today={today} />
            </View>
            <AppText variant="note" style={styles.note}>
              {t(message ?? 'share_text')}
            </AppText>
            <View style={styles.buttons}>
              <Button
                size="large"
                icon="share"
                label={t('share_card')}
                busy={busy}
                onPress={shareCard}
                style={styles.share}
              />
              <IconButton
                icon="copy"
                size={24}
                label={t('copy_text')}
                onPress={copy}
                style={[styles.copy, { borderColor: colors.text }]}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'flex-end' },
  sheet: { flexShrink: 1, borderTopStartRadius: 28, borderTopEndRadius: 28, overflow: 'hidden' },
  content: { paddingTop: 20, paddingHorizontal: layout.sideMargin },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1 },
  round: { borderRadius: 24 },
  preview: { marginTop: 14, alignItems: 'center' },
  note: { marginTop: 14, textAlign: 'center' },
  buttons: { marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  share: { flex: 1 },
  copy: { width: 56, height: 56, borderRadius: 28, borderWidth: 2 },
});
