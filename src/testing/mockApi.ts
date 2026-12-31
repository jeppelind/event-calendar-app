import type { CalendarEvent } from '@/domain/event';

/** Answers getUpcomingEvents with pages from the list, as the API does. Returns the calls. */
export const mockUpcoming = (events: CalendarEvent[]) => {
  const calls: { startIndex: number; endIndex: number; today: string }[] = [];
  globalThis.fetch = jest.fn(async (_url: string, { body }: { body: string }) => {
    const { variables } = JSON.parse(body);
    calls.push(variables);
    const page = events.slice(variables.startIndex, variables.endIndex);
    return { ok: true, status: 200, json: async () => ({ data: { getUpcomingEvents: page } }) };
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
