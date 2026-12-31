import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View, type HostInstance } from 'react-native';

import type { CalendarEvent } from '@/domain/event';
import { AppText } from '@/ui/AppText';
import { focusAfterSheet } from '@/ui/BottomSheet';
import { Icon } from '@/ui/Icon';

import { DeleteSheet } from './DeleteSheet';

type Props = { event: CalendarEvent; color: string };

/** For editors only, and quieter than the buttons everyone uses (spec 8.3). */
export const EditorActions = ({ event, color }: Props) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const deleteButton = useRef<HostInstance>(null);

  const button = (icon: 'edit' | 'delete', label: string, onPress: () => void) => (
    <Pressable
      ref={icon === 'delete' ? deleteButton : undefined}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon name={icon} size={20} color={color} />
      <AppText variant="button" color={color}>
        {label}
      </AppText>
    </Pressable>
  );

  return (
    <View style={styles.actions}>
      <View style={[styles.line, { backgroundColor: color }]} />
      {button('edit', t('event_edit'), () =>
        router.push({ pathname: '/edit/[id]', params: { id: event.id } }),
      )}
      {button('delete', t('event_delete'), () => setAsking(true))}
      {asking && (
        <DeleteSheet
          event={event}
          onClose={() => {
            setAsking(false);
            focusAfterSheet(deleteButton);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  actions: {
    marginTop: 14,
    paddingTop: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 28,
  },
  line: { position: 'absolute', top: 0, start: 0, end: 0, height: 1, opacity: 0.28 },
  button: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 },
  pressed: { opacity: 0.5 },
});
