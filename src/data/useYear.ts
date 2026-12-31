import { useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';

import { hasCategories } from '@/domain/category';
import type { CalendarEvent } from '@/domain/event';

import { fetchYear, fetchYears } from './api';
import { savedAs } from './saved';

/** The events of a year, and which years have any. Every fetched year stays on the phone (spec 9.4). */
export const useYear = (year: number) => {
  const queryClient = useQueryClient();
  const events = useQuery({
    queryKey: ['year', year],
    queryFn: ({ signal }) => fetchYear(year, signal),
    ...savedAs<CalendarEvent[]>(`year-${year}`),
  });
  const years = useQuery({
    queryKey: ['years'],
    queryFn: ({ signal }) => fetchYears(signal),
    ...savedAs<number[]>('years'),
  });

  // The filters are the same in every year, and are there while a year loads, so one event with a
  // category anywhere is enough.
  const known = [
    ...queryClient.getQueriesData<CalendarEvent[]>({ queryKey: ['year'] }).map(([, data]) => data),
    ...(queryClient.getQueryData<InfiniteData<CalendarEvent[]>>(['upcoming'])?.pages ?? []),
  ];

  return {
    events: events.data,
    /** Undefined when they couldn't be fetched and none are saved. */
    years: years.data ?? (years.isError ? undefined : []),
    showsCategories: known.some((list) => list && hasCategories(list)),
    isFetching: events.isFetching || years.isFetching,
    updateFailed: events.isError || (events.isSuccess && years.isError),
    refetch: () => {
      events.refetch();
      years.refetch();
    },
  };
};
