import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';
import { useCallback, useEffect, useRef } from 'react';

import type { Day } from '@/domain/days';
import type { CalendarEvent } from '@/domain/event';

import { fetchUpcoming } from './api';
import { savedAs } from './saved';

export const pageSize = 25;

/** Positions shift when events end or are added, so pages can overlap. */
export const mergePages = ({ pages }: InfiniteData<CalendarEvent[]>): CalendarEvent[] => [
  ...new Map(pages.flat().map((event) => [event.id, event])).values(),
];

export const useUpcoming = (today: Day) => {
  const query = useInfiniteQuery({
    queryKey: ['upcoming'],
    queryFn: ({ pageParam, signal }) =>
      fetchUpcoming(pageParam, pageParam + pageSize, today, signal),
    initialPageParam: 0,
    getNextPageParam: (page, _pages, start) =>
      page.length < pageSize ? undefined : start + pageSize,
    select: mergePages,
    ...savedAs<InfiniteData<CalendarEvent[], number>>('upcoming'),
  });
  const { refetch, fetchNextPage, hasNextPage, isFetching, isError, isFetchNextPageError } = query;

  // The day isn't part of the key, so the list stays on screen while the new day is fetched.
  const fetchedDay = useRef(today);
  useEffect(() => {
    if (fetchedDay.current === today) return;
    fetchedDay.current = today;
    refetch();
  }, [today, refetch]);

  // More days are only fetched onto a list that is up to date. Positions have shifted since a saved
  // list was fetched, so the next page after it could skip events.
  const canFetchMore = hasNextPage && !isFetching && !isError;
  const wantsMore = useRef(false);
  const fetchMore = useCallback(async () => {
    wantsMore.current = false;
    const { isError: failed } = await fetchNextPage();
    if (failed) wantsMore.current = true;
  }, [fetchNextPage]);
  const loadMore = useCallback(() => {
    wantsMore.current = true;
    if (canFetchMore) fetchMore();
  }, [canFetchMore, fetchMore]);
  useEffect(() => {
    if (canFetchMore && wantsMore.current) fetchMore();
  }, [canFetchMore, fetchMore]);

  return {
    events: query.data,
    /** Nothing has been fetched since the app started, so the events are the saved ones. */
    onlySaved: !query.isFetchedAfterMount,
    isFetching,
    /** The list couldn't be updated. More days are not fetched until it has been. */
    updateFailed: isError && !isFetchNextPageError,
    moreFailed: isFetchNextPageError,
    hasMore: hasNextPage,
    refetch,
    loadMore,
    retryMore: fetchMore,
  };
};
