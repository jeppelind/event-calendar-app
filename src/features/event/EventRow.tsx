import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { useIsSaved } from '@/data/calendar';
import { categoryOf } from '@/domain/category';
import type { Day } from '@/domain/days';
import type { CalendarEvent } from '@/domain/event';
import { useDates } from '@/i18n/useDates';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';
import { Icon } from '@/ui/Icon';

import { Arrow } from './Arrow';
import { EventActions } from './EventActions';
import { RowFace, useRowDetails } from './RowFace';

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
  const saved = useIsSaved(event.id);
  const category = categoryOf(event);
  const details = useRowDetails(event, today, isNext);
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
      >
        <RowFace name={event.name} details={details} day={shownDay}>
          {saved && <Icon name="calendarSaved" size={22} />}
          <Arrow open={open} color={colors.text} />
        </RowFace>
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
  open: { paddingTop: 2, paddingHorizontal: layout.sideMargin, paddingBottom: 20 },
  description: { marginTop: 6 },
});
