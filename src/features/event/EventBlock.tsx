import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { categoryOf } from '@/domain/category';
import type { Day } from '@/domain/days';
import { isOneDay, isOngoing, progressOf, type CalendarEvent } from '@/domain/event';
import { useDates } from '@/i18n/useDates';
import { fitWord } from '@/theme/fitWord';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';

import { Arrow } from './Arrow';
import { EventActions } from './EventActions';
import { ProgressBar } from './ProgressBar';

type Props = {
  event: CalendarEvent;
  today: Day;
  open: boolean;
  onToggle: (id: string) => void;
};

/** The texts at the top of a block, and the length of its bar when it has one (spec 5.2 and 5.3). */
const useBlockTexts = (event: CalendarEvent, today: Day) => {
  const { t } = useTranslation();
  const dates = useDates();
  if (!isOngoing(event, today)) {
    return {
      leading: isOneDay(event) ? dates.fullDate(event.startDay) : dates.shortRange(event),
      trailing: dates.timeLeft(event, today),
    };
  }
  if (isOneDay(event)) {
    return { leading: t('title_today'), trailing: dates.fullDate(event.startDay) };
  }
  const { leading, trailing, share } = progressOf(event, today);
  return {
    leading:
      leading.key === 'day_of'
        ? t('day_of', { day: leading.day, total: leading.total })
        : t(leading.key),
    trailing:
      trailing.key === 'ends_tomorrow' ? t(trailing.key) : t(trailing.key, { count: trailing.count }),
    share,
  };
};

const nameVariants = { today: 'todayName', next: 'nextName', ongoing: 'ongoingName' } as const;

/** The large block for an event today, an ongoing one, or the next when nothing is ongoing. */
export const EventBlock = memo(function EventBlock({ event, today, open, onToggle }: Props) {
  const { colors } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const { leading, trailing, share } = useBlockTexts(event, today);
  const categoryColors = colors.category[categoryOf(event)];
  const { strong, onStrong } = categoryColors;
  const isToday = isOngoing(event, today) && isOneDay(event);
  const kind = isToday ? 'today' : share === undefined ? 'next' : 'ongoing';
  const showsDescription = event.description !== '' && (isToday || open);

  return (
    <View style={[styles.block, { backgroundColor: strong }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={[leading, trailing, event.name].join(', ')}
        onPress={() => onToggle(event.id)}
      >
        <View style={styles.top}>
          <View style={styles.topTexts}>
            <AppText variant="button" color={onStrong}>
              {leading}
            </AppText>
            <AppText variant="button" color={onStrong}>
              {trailing}
            </AppText>
          </View>
          <Arrow open={open} color={onStrong} />
        </View>
        <AppText
          variant={nameVariants[kind]}
          color={onStrong}
          style={[
            styles[kind],
            fitWord(nameVariants[kind], event.name, width - 2 * layout.sideMargin, fontScale),
          ]}
        >
          {event.name}
        </AppText>
        {share !== undefined && <ProgressBar share={share} colors={categoryColors} />}
      </Pressable>
      {showsDescription && (
        <AppText
          variant={isToday ? 'todayDescription' : 'description'}
          color={onStrong}
          accessibilityLanguage="sv"
          style={isToday ? styles.todayDescription : styles.description}
        >
          {event.description}
        </AppText>
      )}
      {open && (
        <EventActions event={event} today={today} color={onStrong} background={strong} />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  block: {
    marginBottom: layout.rowGap,
    paddingTop: 18,
    paddingHorizontal: layout.sideMargin,
    paddingBottom: 20,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, marginEnd: -4 },
  // The second text moves to its own line when both don't fit (spec 12.5).
  topTexts: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: 8,
  },
  today: { marginTop: 44 },
  next: { marginTop: 40 },
  ongoing: { marginTop: 18 },
  todayDescription: { marginTop: 10 },
  description: { marginTop: 14 },
});
