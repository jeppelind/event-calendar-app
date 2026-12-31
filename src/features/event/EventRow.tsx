import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useIsSaved } from '@/data/calendar';
import { categoryOf } from '@/domain/category';
import { partsOf, type Day } from '@/domain/days';
import { isOneDay, type CalendarEvent } from '@/domain/event';
import { categoryNames } from '@/i18n/categoryNames';
import { useDates } from '@/i18n/useDates';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';
import { Icon } from '@/ui/Icon';

import { Arrow } from './Arrow';
import { EventActions } from './EventActions';

type Props = {
  event: CalendarEvent;
  today: Day;
  /** On the next date with events. */
  isNext?: boolean;
  /** The date on the row, when it isn't the first day. */
  shownDay?: Day;
  open: boolean;
  onToggle: (id: string) => void;
};

/** Spec 5.4 and 5.5. Used by both Kommande and Året. */
export const EventRow = memo(function EventRow({
  event,
  today,
  isNext = false,
  shownDay = event.startDay,
  open,
  onToggle,
}: Props) {
  const { t } = useTranslation();
  const dates = useDates();
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const saved = useIsSaved(event.id);
  const category = categoryOf(event);
  const categoryName = categoryNames[category];
  const details = [
    isNext && dates.timeLeft(event, today),
    !isOneDay(event) && dates.shortRange(event),
    categoryName && t(categoryName),
  ]
    .filter(Boolean)
    .join(', ');

  const background = colors.category[category][isNext ? 'next' : 'row'];

  return (
    <View style={[styles.row, { backgroundColor: background }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={[dates.fullDate(shownDay), event.name, details, saved && t('calendar_saved')]
          .filter(Boolean)
          .join(', ')}
        onPress={() => onToggle(event.id)}
        style={styles.button}
      >
        <View style={{ minWidth: 44 * Math.max(1, fontScale) }}>
          <AppText variant="dateNumber">{partsOf(shownDay).date}</AppText>
          <AppText variant="detail" style={styles.weekday}>
            {dates.weekday(shownDay)}
          </AppText>
        </View>
        <View style={styles.texts}>
          <AppText variant="eventName">{event.name}</AppText>
          {details !== '' && (
            <AppText variant="detail" style={styles.details}>
              {details}
            </AppText>
          )}
        </View>
        {saved && <Icon name="calendarSaved" size={22} />}
        <Arrow open={open} color={colors.text} />
      </Pressable>
      {open && (
        <View style={styles.open}>
          {/* The date is on the row above, and so is the time left when this is the next event. */}
          {!isNext && <AppText variant="button">{dates.timeLeft(event, today)}</AppText>}
          {event.description !== '' && (
            <AppText variant="description" accessibilityLanguage="sv" style={styles.description}>
              {event.description}
            </AppText>
          )}
          <EventActions event={event} today={today} color={colors.text} background={background} />
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { marginBottom: layout.rowGap },
  button: {
    minHeight: 66,
    paddingVertical: 9,
    paddingStart: layout.sideMargin,
    paddingEnd: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  weekday: { marginTop: 2 },
  texts: { flex: 1 },
  details: { marginTop: 2 },
  open: { paddingTop: 2, paddingHorizontal: layout.sideMargin, paddingBottom: 20 },
  description: { marginTop: 6 },
});
