import { daysBetween, partsOf, type Day } from './days';

export type CalendarEvent = {
  id: string;
  name: string;
  description: string;
  /** Both days are included. */
  startDay: Day;
  endDay: Day;
  category?: string | null;
};

export const isOneDay = (event: CalendarEvent) => event.startDay === event.endDay;

export const isPast = (event: CalendarEvent, today: Day) => event.endDay < today;

/** Includes a one-day event today. */
export const isOngoing = (event: CalendarEvent, today: Day) =>
  event.startDay <= today && today <= event.endDay;

export const byStart = (a: CalendarEvent, b: CalendarEvent) => {
  if (a.startDay !== b.startDay) return a.startDay < b.startDay ? -1 : 1;
  if (a.id === b.id) return 0;
  return a.id < b.id ? -1 : 1;
};

/** Which date pattern an event needs: "14 mars", "20–21 maj" or "28 apr–3 maj". */
export const dateShape = (event: CalendarEvent): 'day' | 'withinMonth' | 'acrossMonths' => {
  if (isOneDay(event)) return 'day';
  const start = partsOf(event.startDay);
  const end = partsOf(event.endDay);
  return start.year === end.year && start.month === end.month ? 'withinMonth' : 'acrossMonths';
};

/** The key of a text in the translation files, with its count where it has one. */
export type Phrase =
  | { key: 'title_today' | 'title_ongoing' | 'is_past' | 'starts_tomorrow' }
  | { key: 'starts_in'; count: number };

/** How close an event is, for rows, open rows and the share card (spec 5.4 and 5.5). */
export const timeLeft = (event: CalendarEvent, today: Day): Phrase => {
  if (isPast(event, today)) return { key: 'is_past' };
  if (isOngoing(event, today)) return { key: isOneDay(event) ? 'title_today' : 'title_ongoing' };
  const count = daysBetween(today, event.startDay);
  return count === 1 ? { key: 'starts_tomorrow' } : { key: 'starts_in', count };
};

export type Progress = {
  /** The first day is 1. */
  day: number;
  total: number;
  /** Day ÷ total, for the length of the bar. */
  share: number;
  leading: { key: 'day_first' | 'day_last' } | { key: 'day_of'; day: number; total: number };
  trailing: { key: 'ends_tomorrow' } | { key: 'ends_in' | 'lasted'; count: number };
};

/** The two texts and the bar on the block of a longer event that is ongoing (spec 5.2). */
export const progressOf = (event: CalendarEvent, today: Day): Progress => {
  const total = daysBetween(event.startDay, event.endDay) + 1;
  const day = daysBetween(event.startDay, today) + 1;
  const remaining = total - day;

  let leading: Progress['leading'] = { key: 'day_of', day, total };
  if (day === 1) leading = { key: 'day_first' };
  if (remaining === 0) leading = { key: 'day_last' };

  let trailing: Progress['trailing'] = { key: 'ends_in', count: remaining };
  if (remaining === 1) trailing = { key: 'ends_tomorrow' };
  if (remaining === 0) trailing = { key: 'lasted', count: total };

  return { day, total, share: day / total, leading, trailing };
};

/** A new start day. The end day follows when the event is one day long, or would end before it starts. */
export const withStart = ({ startDay, endDay }: EventDays, day: Day): EventDays => ({
  startDay: day,
  endDay: startDay === endDay || endDay < day ? day : endDay,
});

type EventDays = Pick<CalendarEvent, 'startDay' | 'endDay'>;
