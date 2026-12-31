import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  useWindowDimensions,
  View,
  type ListViewToken,
} from 'react-native';

import { useToday } from '@/data/useToday';
import { useUpcoming } from '@/data/useUpcoming';
import { buildTimeline } from '@/domain/timeline';
import { EventBlock } from '@/features/event/EventBlock';
import { EventRow } from '@/features/event/EventRow';
import { useDates } from '@/i18n/useDates';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';
import { OfflineBanner } from '@/ui/OfflineBanner';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { useReducedMotion } from '@/ui/useReducedMotion';

import { EmptyDays } from './EmptyDays';
import { toListItems, type ListItem } from './listItems';
import { LoadError, LoadMoreError } from './LoadError';
import { Skeleton, SkeletonRow } from './Skeleton';

const titles = { today: 'title_today', ongoing: 'title_ongoing', next: 'title_next' } as const;

// An item counts as on screen as soon as a sliver of it is.
const viewability = { itemVisiblePercentThreshold: 1 };

export const UpcomingScreen = () => {
  const { t } = useTranslation();
  const dates = useDates();
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const today = useToday();
  const {
    events,
    onlySaved,
    isFetching,
    updateFailed,
    moreFailed,
    hasMore,
    refetch,
    loadMore,
    retryMore,
  } = useUpcoming(today);

  const list = useRef<FlatList<ListItem>>(null);
  const [firstKey, setFirstKey] = useState<string>();
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());
  const [refreshing, setRefreshing] = useState(false);

  const timeline = useMemo(() => buildTimeline(events ?? [], today), [events, today]);
  const items = useMemo(() => toListItems(timeline), [timeline]);
  const headerMonth = items.find(({ key }) => key === firstKey)?.headerMonth;

  // Opening a row never closes another, so the row that was tapped stays where it is.
  const toggle = useCallback((id: string) => {
    setOpenIds((open) => {
      const next = new Set(open);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }, []);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
      if (viewableItems.length > 0) setFirstKey(viewableItems[0].item.key);
    },
    [],
  );

  const refresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Rows on screen stay in place when something appears above them, which would hide the banner from
  // someone at the top of the list. They see it, unless they have opened a row.
  const offset = useRef(0);
  const revealBanner = useRef(false);
  useLayoutEffect(() => {
    revealBanner.current = updateFailed && offset.current <= 0;
  }, [updateFailed]);
  const showBanner = () => {
    if (!revealBanner.current) return;
    revealBanner.current = false;
    if (openIds.size === 0) list.current?.scrollToOffset({ offset: 0, animated: false });
  };

  // A saved list where every event has ended is the same as no saved list.
  if (!events || (items.length === 0 && (onlySaved || updateFailed))) {
    return (
      <>
        <ScreenHeader title={t('nav_upcoming')} />
        {updateFailed && !isFetching ? <LoadError onRetry={refetch} /> : <Skeleton />}
      </>
    );
  }

  const { top, blocks } = timeline;
  const topTitle = top === 'nothing' ? t('nav_upcoming') : t(titles[top]);
  const topButton =
    top === 'today' ? t('title_today') : t('ongoing_count', { count: blocks.length });

  const renderItem = ({ item }: { item: ListItem }) => {
    switch (item.type) {
      case 'block':
        return (
          <EventBlock
            event={item.event}
            today={today}
            open={openIds.has(item.event.id)}
            onToggle={toggle}
          />
        );
      case 'month':
        return (
          <AppText variant="monthHeading" accessibilityRole="header" style={styles.month}>
            {dates.monthHeading(item.year, item.month, item.showYear)}
          </AppText>
        );
      case 'empty':
        return <EmptyDays dates={item.dates} />;
      default:
        return (
          <EventRow
            event={item.event}
            today={today}
            isNext={item.isNext}
            open={openIds.has(item.event.id)}
            onToggle={toggle}
          />
        );
    }
  };

  return (
    <>
      <ScreenHeader
        title={
          headerMonth
            ? dates.monthHeading(headerMonth.year, headerMonth.month, false)
            : topTitle
        }
        action={
          headerMonth && (top === 'today' || top === 'ongoing')
            ? {
                label: topButton,
                onPress: () =>
                  list.current?.scrollToOffset({ offset: 0, animated: !reducedMotion }),
              }
            : undefined
        }
      />
      <FlatList
        ref={list}
        testID="upcoming"
        style={styles.list}
        data={items}
        extraData={openIds}
        keyExtractor={({ key }) => key}
        renderItem={renderItem}
        viewabilityConfig={viewability}
        onViewableItemsChanged={onViewableItemsChanged}
        // Keeps the rows on screen in place when new data changes what is above them.
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        onScroll={({ nativeEvent }) => {
          offset.current = nativeEvent.contentOffset.y;
        }}
        onEndReached={loadMore}
        onEndReachedThreshold={400 / height}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.text}
            colors={[colors.text]}
            progressBackgroundColor={colors.quiet}
          />
        }
        ListHeaderComponent={
          <View onLayout={showBanner}>
            {updateFailed && <OfflineBanner onRetry={refetch} busy={isFetching} />}
          </View>
        }
        ListFooterComponent={
          <Footer
            state={!hasMore ? 'end' : moreFailed || updateFailed ? 'failed' : 'loading'}
            onRetry={updateFailed ? refetch : retryMore}
          />
        }
      />
    </>
  );
};

type FooterProps = { state: 'loading' | 'failed' | 'end'; onRetry: () => void };

const Footer = ({ state, onRetry }: FooterProps) => {
  const { t } = useTranslation();
  if (state === 'failed') return <LoadMoreError onRetry={onRetry} />;
  if (state === 'end') {
    return (
      <AppText variant="message" style={styles.end}>
        {t('list_end')}
      </AppText>
    );
  }
  return (
    <View style={styles.loading}>
      <SkeletonRow />
      <AppText variant="button" style={styles.loadingText}>
        {t('loading_more')}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  list: { flex: 1 },
  month: { paddingTop: 28, paddingHorizontal: layout.sideMargin, paddingBottom: 8 },
  loading: { paddingTop: 26, paddingBottom: 24 },
  loadingText: { marginTop: 10, marginHorizontal: layout.sideMargin },
  end: { paddingTop: 28, paddingHorizontal: layout.sideMargin, paddingBottom: 36 },
});
