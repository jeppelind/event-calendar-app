import { dayAfter, partsOf, type Day } from './days';
import { byStart, isOneDay, isOngoing, isPast, type CalendarEvent } from './event';

export type TimelineItem =
  | { type: 'event'; event: CalendarEvent; isNext: boolean }
  /** A run of days without events, as dates in the month. */
  | { type: 'empty'; dates: number[] };

export type TimelineMonth = {
  year: number;
  month: number;
  showYear: boolean;
  items: TimelineItem[];
};

export type Timeline = {
  /** What is at the top: a one-day event today, only longer ongoing events, what comes next, or nothing. */
  top: 'today' | 'ongoing' | 'next' | 'nothing';
  blocks: CalendarEvent[];
  months: TimelineMonth[];
};

/** Everything in Kommande, from the events that have loaded (spec 5.1 to 5.8). */
export const buildTimeline = (loaded: readonly CalendarEvent[], today: Day): Timeline => {
  const events = loaded.filter((event) => !isPast(event, today)).sort(byStart);
  const ongoing = events.filter((event) => isOngoing(event, today));
  const coming = events.filter((event) => !isOngoing(event, today));
  const oneDay = ongoing.filter(isOneDay);
  const nextDay = coming.at(0)?.startDay;
  const isNext = (event: CalendarEvent) => event.startDay === nextDay;

  if (ongoing.length > 0) {
    return {
      top: oneDay.length > 0 ? 'today' : 'ongoing',
      blocks: [...oneDay, ...ongoing.filter((event) => !isOneDay(event))],
      months: buildMonths(coming, coming, dayAfter(today), isNext),
    };
  }
  if (nextDay === undefined) return { top: 'nothing', blocks: [], months: [] };
  return {
    top: 'next',
    blocks: coming.filter(isNext),
    // The next events are not repeated in the list, but the days they cover still get no dots.
    months: buildMonths(
      coming.filter((event) => !isNext(event)),
      coming,
      dayAfter(nextDay),
      isNext,
    ),
  };
};

const buildMonths = (
  listed: readonly CalendarEvent[],
  coming: readonly CalendarEvent[],
  firstDay: Day,
  isNext: (event: CalendarEvent) => boolean,
): TimelineMonth[] => {
  const months: TimelineMonth[] = [];
  // Later days may have events that haven't loaded yet, so nothing is drawn after this one.
  const lastDay = listed.at(-1)?.startDay;
  if (lastDay === undefined) return months;

  for (let day = firstDay; day <= lastDay; day = dayAfter(day)) {
    const { year, month, date } = partsOf(day);
    if (months.at(-1)?.month !== month) {
      months.push({ year, month, showYear: months.length === 0 || month === 1, items: [] });
    }
    const { items } = months[months.length - 1];
    const starting = listed.filter((event) => event.startDay === day);
    if (starting.length > 0) {
      items.push(
        ...starting.map((event) => ({ type: 'event' as const, event, isNext: isNext(event) })),
      );
    } else if (!coming.some((event) => event.startDay <= day && day <= event.endDay)) {
      const last = items.at(-1);
      if (last?.type === 'empty') last.dates.push(date);
      else items.push({ type: 'empty', dates: [date] });
    }
  }
  return months;
};
