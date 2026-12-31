import type { InfiniteData } from '@tanstack/react-query';

import { byStart, type CalendarEvent } from '@/domain/event';
import { yearsTouched } from '@/domain/year';

import { ApiError, createEvent, deleteEvent, updateEvent, type EventInput } from './api';
import { queryClient } from './queryClient';
import { readSaved, save } from './saved';
import { pageSize } from './useUpcoming';

type Pages = InfiniteData<CalendarEvent[], number>;

/** The event as the app last saw it, in Kommande or in a year. */
export const findEvent = (id: string): CalendarEvent | undefined =>
  [
    ...(queryClient.getQueryData<Pages>(['upcoming'])?.pages ?? []),
    ...queryClient
      .getQueriesData<CalendarEvent[]>({ queryKey: ['year'] })
      .map(([, events]) => events ?? []),
  ]
    .flat()
    .find((event) => event.id === id);

const updateUpcoming = (id: string, event?: CalendarEvent) => {
  const data = queryClient.getQueryData<Pages>(['upcoming']);
  if (!data) return;
  const hasMore = data.pages.at(-1)?.length === pageSize;
  const lastLoaded = data.pages.flat().sort(byStart).at(-1);
  const pages = data.pages.map((page) => page.filter((other) => other.id !== id));
  // A later event comes with its own page.
  const isLoaded = !hasMore || (lastLoaded && event && byStart(event, lastLoaded) <= 0);
  if (event && isLoaded) pages[pages.length - 1] = [...pages[pages.length - 1], event];
  const next = { ...data, pages };
  queryClient.setQueryData(['upcoming'], next);
  save('upcoming', next);
};

const updateYears = (id: string, old?: CalendarEvent, event?: CalendarEvent) => {
  const touched = event ? yearsTouched(event) : [];
  const left = old ? yearsTouched(old) : [];
  const known = queryClient.getQueryData<number[]>(['years']) ?? readSaved<number[]>('years');
  const years = [...new Set([...(known ?? []), ...left, ...touched])].sort((a, b) => a - b);
  for (const year of years) {
    const events =
      queryClient.getQueryData<CalendarEvent[]>(['year', year]) ??
      readSaved<CalendarEvent[]>(`year-${year}`);
    if (!events) continue;
    const next = events.filter((other) => other.id !== id);
    if (event && touched.includes(year)) next.push(event);
    next.sort(byStart);
    queryClient.setQueryData(['year', year], next);
    save(`year-${year}`, next);
  }
  if (!known) return;
  queryClient.setQueryData(['years'], years);
  save('years', years);
};

/** Shows a change everywhere at once, and then fetches what is on screen again. */
const applyChange = async (id: string, event?: CalendarEvent) => {
  // An answer that was already on its way doesn't have the change.
  await queryClient.cancelQueries();
  const old = findEvent(id);
  updateUpcoming(id, event);
  updateYears(id, old, event);
  queryClient.invalidateQueries();
};

const problemOf = (error: unknown) =>
  error instanceof ApiError && error.code === 'UNAUTHENTICATED' ? 'signedOut' : 'failed';

/** `gone` when someone else has deleted the event. */
export const saveEvent = async (
  input: EventInput,
  id?: string,
): Promise<'saved' | 'gone' | 'signedOut' | 'failed'> => {
  try {
    const event = id === undefined ? await createEvent(input) : await updateEvent(id, input);
    await applyChange(event?.id ?? id!, event);
    return event ? 'saved' : 'gone';
  } catch (error) {
    return problemOf(error);
  }
};

export const removeEvent = async (id: string): Promise<'deleted' | 'signedOut' | 'failed'> => {
  try {
    await deleteEvent(id);
    await applyChange(id);
    return 'deleted';
  } catch (error) {
    return problemOf(error);
  }
};
