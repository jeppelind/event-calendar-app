import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, PixelRatio, StyleSheet, useWindowDimensions, View } from 'react-native';

import { partsOf, type Day } from '@/domain/days';
import type { YearMonth } from '@/domain/year';
import { EventRow } from '@/features/event/EventRow';
import { useDates } from '@/i18n/useDates';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';
import { OfflineBanner } from '@/ui/OfflineBanner';
import { useBannerReveal } from '@/ui/useBannerReveal';

import { MonthRow } from './MonthRow';

type Props = {
  year: number;
  months: YearMonth[];
  today: Day;
  filtered: boolean;
  /** Nothing is saved for the year, and the answer hasn't come. */
  loading: boolean;
  updateFailed: boolean;
  isFetching: boolean;
  onRetry: () => void;
};

type Item = { key: string; month: YearMonth } & (
  | { type: 'month' }
  | { type: 'nothing' }
  | { type: 'event'; index: number }
);

const toItems = (months: readonly YearMonth[], open: ReadonlySet<number>) =>
  months.flatMap((month): Item[] => {
    const name = String(month.month);
    const row: Item = { type: 'month', key: name, month };
    if (!open.has(month.month)) return [row];
    if (month.events.length === 0) return [row, { type: 'nothing', key: `${name}-nothing`, month }];
    return [
      row,
      ...month.events.map(({ event }, index): Item => ({
        type: 'event',
        key: `${name}-${event.id}`,
        month,
        index,
      })),
    ];
  });

const toggled = <T,>(set: ReadonlySet<T>, value: T): ReadonlySet<T> => {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
};

const endMargin = 12;
// On a wide screen the marks would otherwise drift apart.
const widestStep = 14;

/** Spec 6.3 and 6.4. */
export const YearMonths = ({
  year,
  months,
  today,
  filtered,
  loading,
  updateFailed,
  isFetching,
  onRetry,
}: Props) => {
  const { t } = useTranslation();
  const dates = useDates();
  const { colors } = useTheme();
  const { width, fontScale } = useWindowDimensions();

  const [openMonths, setOpenMonths] = useState<ReadonlySet<number>>(new Set());
  // By month and event, because an event can be listed in several months.
  const [openRows, setOpenRows] = useState<ReadonlySet<string>>(new Set());
  const toggleMonth = useCallback(
    (month: number) => setOpenMonths((open) => toggled(open, month)),
    [],
  );
  const toggleRowIn = useMemo(
    () =>
      Array.from(
        { length: 12 },
        (_, index) => (id: string) => setOpenRows((open) => toggled(open, `${index + 1}-${id}`)),
      ),
    [],
  );

  const items = useMemo(() => toItems(months, openMonths), [months, openMonths]);
  const list = useRef<FlatList<Item>>(null);
  const banner = useBannerReveal(list, updateFailed, openMonths.size === 0);

  // Whole pixels, so that no line shows between the days of a bar.
  const nameWidth = 40 * Math.max(1, fontScale);
  const available = (width - layout.sideMargin - nameWidth - endMargin) / 31;
  const ratio = PixelRatio.get();
  const step = Math.min(widestStep, Math.floor(available * ratio) / ratio);

  const renderItem = ({ item }: { item: Item }) => {
    const { month, events } = item.month;
    switch (item.type) {
      case 'month':
        return (
          <MonthRow
            year={year}
            month={item.month}
            nameWidth={nameWidth}
            step={step}
            open={openMonths.has(month)}
            disabled={loading}
            onToggle={toggleMonth}
          />
        );
      case 'nothing':
        return (
          <AppText variant="description" style={styles.nothing}>
            {t(filtered ? 'month_empty_filter' : 'month_empty', {
              month: dates.monthName(year, month),
            })}
          </AppText>
        );
      default: {
        const { event, shownDay } = events[item.index];
        return (
          <View style={item.index === events.length - 1 && styles.last}>
            <EventRow
              event={event}
              today={today}
              shownDay={shownDay}
              open={openRows.has(item.key)}
              onToggle={toggleRowIn[month - 1]}
            />
          </View>
        );
      }
    }
  };

  return (
    <FlatList
      ref={list}
      testID="year"
      style={styles.list}
      data={items}
      extraData={[openMonths, openRows]}
      keyExtractor={({ key }) => key}
      renderItem={renderItem}
      initialNumToRender={12}
      // Keeps the rows on screen in place when new data changes what is above them.
      maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
      onScroll={banner.onScroll}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View onLayout={banner.onLayout}>
          {updateFailed && (
            <View style={styles.banner}>
              <OfflineBanner onRetry={onRetry} busy={isFetching} />
            </View>
          )}
          {loading && (
            <AppText variant="monthName" accessibilityLiveRegion="polite" style={styles.loading}>
              {t('loading_year', { year })}
            </AppText>
          )}
          {!loading && partsOf(today).year === year && (
            <View style={styles.today}>
              <View style={[styles.ring, { borderColor: colors.text }]} />
              <AppText variant="monthName" style={styles.todayText}>
                {t('year_today', { date: dates.dayAndMonth(today) })}
              </AppText>
            </View>
          )}
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { paddingBottom: 16 },
  banner: { marginBottom: 8 },
  loading: { paddingVertical: 5, paddingHorizontal: layout.sideMargin },
  today: {
    minHeight: 30,
    paddingHorizontal: layout.sideMargin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  ring: { width: 14, height: 14, borderRadius: 7, borderWidth: 2.5 },
  todayText: { flexShrink: 1 },
  nothing: { paddingTop: 12, paddingHorizontal: layout.sideMargin, paddingBottom: 24 },
  last: { marginBottom: 10 },
});
