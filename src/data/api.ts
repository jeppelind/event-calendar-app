import type { CalendarEvent } from '@/domain/event';

import { authorization } from './session';

/** The API's own code, such as `BAD_USER_INPUT`, or the HTTP status when it sent none. */
export class ApiError extends Error {
  constructor(readonly code: string) {
    super(`The API answered with ${code}`);
    this.name = 'ApiError';
  }
}

type Answer<T> = {
  data?: T | null;
  errors?: { extensions?: { code?: string } }[];
};

const readJson = async <T>(response: Response): Promise<Answer<T> | null> => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

export const request = async <T>(
  query: string,
  variables: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<T> => {
  const response = await fetch(`${process.env.EXPO_PUBLIC_ENDPOINT}/graphql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authorization() },
    body: JSON.stringify({ query, variables }),
    signal,
  });
  // Errors come with status 200, and with 400 when a value doesn't fit the schema (API spec 7).
  const answer = await readJson<T>(response);
  if (answer?.errors?.length) {
    throw new ApiError(answer.errors[0].extensions?.code ?? `HTTP_${response.status}`);
  }
  if (!response.ok || !answer?.data) throw new ApiError(`HTTP_${response.status}`);
  return answer.data;
};

export const eventFields = 'id name description startDay endDay category';

type ApiEvent = Omit<CalendarEvent, 'description'> & { description: string | null };

export const toEvents = (events: readonly (ApiEvent | null)[]): CalendarEvent[] =>
  events
    .filter((event) => event !== null)
    .map((event) => ({ ...event, description: event.description ?? '' }));

export const fetchUpcoming = async (
  startIndex: number,
  endIndex: number,
  today: string,
  signal?: AbortSignal,
) => {
  const { getUpcomingEvents } = await request<{ getUpcomingEvents: (ApiEvent | null)[] | null }>(
    `query Upcoming($startIndex: Int, $endIndex: Int, $today: String) {
      getUpcomingEvents(startIndex: $startIndex, endIndex: $endIndex, today: $today) {
        ${eventFields}
      }
    }`,
    { startIndex, endIndex, today },
    signal,
  );
  return toEvents(getUpcomingEvents ?? []);
};

export const fetchYear = async (year: number, signal?: AbortSignal) => {
  const { getEventsByYear } = await request<{ getEventsByYear: (ApiEvent | null)[] }>(
    `query Year($year: Int!) {
      getEventsByYear(year: $year) {
        ${eventFields}
      }
    }`,
    { year },
    signal,
  );
  return toEvents(getEventsByYear);
};

/** Every year that has an event, lowest first. */
export const fetchYears = async (signal?: AbortSignal) => {
  const { getEventYears } = await request<{ getEventYears: number[] }>(
    'query Years { getEventYears }',
    {},
    signal,
  );
  return getEventYears;
};

export type EventInput = {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  /** Left out, the category stays as it is. `null` is Övrigt. */
  category?: string | null;
};

export const createEvent = async (input: EventInput) => {
  const { createEvent: event } = await request<{ createEvent: ApiEvent }>(
    `mutation Create($input: EventInput) {
      createEvent(input: $input) {
        ${eventFields}
      }
    }`,
    { input },
  );
  return toEvents([event])[0];
};

/** Nothing when the event no longer exists. */
export const updateEvent = async (id: string, input: EventInput) => {
  const { updateEvent: event } = await request<{ updateEvent: ApiEvent | null }>(
    `mutation Update($id: String, $input: EventInput) {
      updateEvent(id: $id, input: $input) {
        ${eventFields}
      }
    }`,
    { id, input },
  );
  return toEvents([event]).at(0);
};

/** Also works when the event was already gone. */
export const deleteEvent = (id: string) =>
  request<{ deleteEvent: number }>(
    'mutation Delete($id: String) { deleteEvent(id: $id) }',
    { id },
  );
