import { categories, categoryOf, type CategoryKey } from './category';
import { daysInMonth, partsOf, toDay, type Day } from './days';
import { byStart, isOneDay, type CalendarEvent } from './event';

export type DayMark = {
  date: number;
  isToday: boolean;
  /** Only in the current year. */
  isPast: boolean;
  /** `hidden` is a day whose events don't match the filter. */
  shape: 'nothing' | 'hidden' | 'circle' | 'bar';
  /** One colour, or two for an upper and a lower half. */
  colors: CategoryKey[];
  /** Where a bar is rounded. */
  starts: boolean;
  ends: boolean;
  /** A one-day event during a longer one. */
  dotOnBar?: CategoryKey;
};

export type YearMonth = {
  month: number;
  days: DayMark[];
  /** What opening the month shows. `shownDay` is the 1st for events from an earlier month. */
  events: { event: CalendarEvent; shownDay: Day }[];
};

const touches = (event: CalendarEvent, from: Day, to: Day) =>
  event.startDay <= to && event.endDay >= from;

export const eventsInYear = (events: readonly CalendarEvent[], year: number) =>
  events.filter((event) => touches(event, toDay(year, 1, 1), toDay(year, 12, 31))).sort(byStart);

/** The number of events on each filter (spec 6.2). */
export const countByCategory = (events: readonly CalendarEvent[], year: number) => {
  const found = eventsInYear(events, year).map(categoryOf);
  return Object.fromEntries(
    categories.map((category) => [category, found.filter((other) => other === category).length]),
  ) as Record<CategoryKey, number>;
};

/** Twelve months with a mark for each day (spec 6.3 and 6.4). */
export const buildYear = (
  events: readonly CalendarEvent[],
  year: number,
  today: Day,
  filter?: CategoryKey,
): YearMonth[] => {
  const all = eventsInYear(events, year);
  const matches = (event: CalendarEvent) => filter === undefined || categoryOf(event) === filter;

  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const length = daysInMonth(year, month);
    const first = toDay(year, month, 1);
    const inMonth = all.filter((event) => touches(event, first, toDay(year, month, length)));
    return {
      month,
      days: Array.from({ length }, (__, i) => markDay(inMonth, matches, toDay(year, month, i + 1), today)),
      events: inMonth.filter(matches).map((event) => ({
        event,
        shownDay: event.startDay < first ? first : event.startDay,
      })),
    };
  });
};

const markDay = (
  events: readonly CalendarEvent[],
  matches: (event: CalendarEvent) => boolean,
  day: Day,
  today: Day,
): DayMark => {
  const { year, date } = partsOf(day);
  const onDay = events.filter((event) => touches(event, day, day));
  const shown = onDay.filter(matches);
  const longer = shown.filter((event) => !isOneDay(event));
  const oneDay = shown.filter(isOneDay);
  const mark: DayMark = {
    date,
    isToday: day === today,
    isPast: day < today && year === partsOf(today).year,
    shape: onDay.length > 0 ? 'hidden' : 'nothing',
    colors: [],
    starts: false,
    ends: false,
  };
  if (longer.length > 0) {
    return {
      ...mark,
      shape: 'bar',
      colors: twoColors(longer),
      starts: longer.every((event) => event.startDay === day),
      ends: longer.every((event) => event.endDay === day),
      ...(oneDay.length > 0 ? { dotOnBar: categoryOf(oneDay[0]) } : null),
    };
  }
  return oneDay.length > 0 ? { ...mark, shape: 'circle', colors: twoColors(oneDay) } : mark;
};

const twoColors = (events: readonly CalendarEvent[]) =>
  [...new Set(events.map(categoryOf))].slice(0, 2);

/**
 * The arrows pass through years without events, from the first year to the last (API spec 5.3).
 * Without a list of years there is nowhere to stop, so both work (spec 9.4).
 */
export const yearArrows = (year: number, yearsWithEvents: readonly number[] | undefined) => ({
  previous: yearsWithEvents?.some((other) => other < year) ?? true,
  next: yearsWithEvents?.some((other) => other > year) ?? true,
});

export const yearsTouched = (event: CalendarEvent) => {
  const first = partsOf(event.startDay).year;
  const last = partsOf(event.endDay).year;
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
};
