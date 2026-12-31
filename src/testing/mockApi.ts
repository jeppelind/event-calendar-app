import { partsOf } from '@/domain/days';
import type { CalendarEvent } from '@/domain/event';

/** Answers as the API does, from the list. Returns the calls for upcoming events. */
export const mockApi = (events: CalendarEvent[]) => {
  const calls: { startIndex: number; endIndex: number; today: string }[] = [];
  globalThis.fetch = jest.fn(async (_url: string, { body }: { body: string }) => {
    const { query, variables } = JSON.parse(body);
    const answer = (data: object) => ({ ok: true, status: 200, json: async () => ({ data }) });
    const years = events.map(({ startDay, endDay }) => [startDay, endDay].map((day) => partsOf(day).year));
    if (query.includes('getEventYears')) {
      return answer({ getEventYears: [...new Set(years.flat())].sort() });
    }
    if (query.includes('getEventsByYear')) {
      const touches = (_: unknown, i: number) =>
        years[i][0] <= variables.year && variables.year <= years[i][1];
      return answer({ getEventsByYear: events.filter(touches) });
    }
    calls.push(variables);
    return answer({ getUpcomingEvents: events.slice(variables.startIndex, variables.endIndex) });
  }) as never;
  return calls;
};

export const mockOffline = () => {
  globalThis.fetch = jest.fn(async () => {
    throw new TypeError('Network request failed');
  }) as never;
};

/** Only the date is replaced, so that everything else still runs in real time. */
export const setDate = (date: Date) => {
  jest.useFakeTimers({
    now: date,
    doNotFake: [
      'hrtime',
      'nextTick',
      'performance',
      'queueMicrotask',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'requestIdleCallback',
      'cancelIdleCallback',
      'setImmediate',
      'clearImmediate',
      'setInterval',
      'clearInterval',
      'setTimeout',
      'clearTimeout',
    ],
  });
};
