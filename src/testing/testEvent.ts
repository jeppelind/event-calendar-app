import type { CalendarEvent } from '@/domain/event';

/** An event for tests. Its id is its name, and it lasts one day unless an end is given. */
export const testEvent = (
  name: string,
  startDay: string,
  endDay = startDay,
  category?: string | null,
): CalendarEvent => ({ id: name, name, description: '', startDay, endDay, category });
