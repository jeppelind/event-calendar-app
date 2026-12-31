import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import type { Day } from '@/domain/days';
import type { CalendarEvent } from '@/domain/event';

import { fetchUpcoming } from './api';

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
  });

  // The day isn't part of the key, so the list stays on screen while the new day is fetched.
  const { refetch } = query;
  const fetchedDay = useRef(today);
  useEffect(() => {
    if (fetchedDay.current === today) return;
    fetchedDay.current = today;
    refetch();
  }, [today, refetch]);

  return query;
};
