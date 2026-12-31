import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { categoryOf } from '@/domain/category';
import type { Day } from '@/domain/days';
import { isOneDay, isOngoing, progressOf, type CalendarEvent } from '@/domain/event';
import { useDates } from '@/i18n/useDates';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';

import { Arrow } from './Arrow';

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

/** The large block for an event today, an ongoing one, or the next when nothing is ongoing. */
export const EventBlock = memo(function EventBlock({ event, today, open, onToggle }: Props) {
  const { colors } = useTheme();
  const { leading, trailing, share } = useBlockTexts(event, today);
  const { strong, onStrong } = colors.category[categoryOf(event)];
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
          variant={({ today: 'todayName', next: 'nextName', ongoing: 'ongoingName' } as const)[kind]}
          color={onStrong}
          style={styles[kind]}
        >
          {event.name}
        </AppText>
        {share !== undefined && (
          <View style={styles.bar}>
            <View style={[styles.track, { backgroundColor: onStrong }]} />
            <View
              style={[styles.progress, { backgroundColor: onStrong, width: `${share * 100}%` }]}
            />
          </View>
        )}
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
  bar: { height: 10, borderRadius: 5, overflow: 'hidden', marginTop: 16 },
  track: { ...StyleSheet.absoluteFill, opacity: 0.28 },
  progress: { height: 10, borderRadius: 5 },
  todayDescription: { marginTop: 10 },
  description: { marginTop: 14 },
});
