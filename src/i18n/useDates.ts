import type { TFunction } from 'i18next';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { partsOf, weekdayOf, type Day } from '@/domain/days';
import { dateShape, timeLeft, type CalendarEvent, type Phrase } from '@/domain/event';

import type { LanguageCode } from './index';

// Which country's order to use: "14 March", not "March 14".
const locales: Record<LanguageCode, string> = { sv: 'sv-SE', en: 'en-GB' };

const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const createDates = (t: TFunction, language: LanguageCode) => {
  // Noon in UTC, shown in UTC, so that the day never moves with the phone's time zone.
  const format = (options: Intl.DateTimeFormatOptions) => {
    const formatter = new Intl.DateTimeFormat(locales[language], { ...options, timeZone: 'UTC' });
    return (year: number, month: number, date = 1) =>
      formatter.format(new Date(Date.UTC(year, month - 1, date, 12)));
  };
  const full = format({ weekday: 'long', day: 'numeric', month: 'long' });
  const month = format({ month: 'long' });
  const dayAndMonth = format({ day: 'numeric', month: 'long' });
  const monthAndYear = format({ month: 'long', year: 'numeric' });
  const shortMonth = (number: number) => t(`month_short_${number}` as 'month_short_1');

  const phrase = (value: Phrase) =>
    value.key === 'starts_in' ? t(value.key, { count: value.count }) : t(value.key);

  /** "Söndag 14 mars" */
  const fullDate = (day: Day) => {
    const parts = partsOf(day);
    return upperFirst(full(parts.year, parts.month, parts.date));
  };

  /** "20–21 maj" or "28 apr–3 maj" */
  const shortRange = (event: CalendarEvent) => {
    const start = partsOf(event.startDay);
    const end = partsOf(event.endDay);
    return dateShape(event) === 'withinMonth'
      ? t('range_within', { start: start.date, end: end.date, month: month(end.year, end.month) })
      : t('range_across', {
          start: start.date,
          startMonth: shortMonth(start.month),
          end: end.date,
          endMonth: shortMonth(end.month),
        });
  };

  /** "Söndag 14 mars", "20 till 21 maj" or "28 april till 3 maj" */
  const eventDate = (event: CalendarEvent) => {
    const start = partsOf(event.startDay);
    const end = partsOf(event.endDay);
    switch (dateShape(event)) {
      case 'day':
        return fullDate(event.startDay);
      case 'withinMonth':
        return t('range_long_within', {
          start: start.date,
          end: end.date,
          month: month(end.year, end.month),
        });
      default:
        return t('range_long_across', {
          start: start.date,
          startMonth: month(start.year, start.month),
          end: end.date,
          endMonth: month(end.year, end.month),
        });
    }
  };

  return {
    fullDate,
    shortRange,
    eventDate,
    /** "Söndag 14 mars 2027" */
    fullDateAndYear: (day: Day) =>
      t('card_date', { date: fullDate(day), year: partsOf(day).year }),
    /** "Söndag 14 mars 2027", or "29 december till 2 januari 2027" with the year it ends. */
    dateAndYear: (event: CalendarEvent) =>
      t('card_date', { date: eventDate(event), year: partsOf(event.endDay).year }),
    /** "Imorgon" */
    timeLeft: (event: CalendarEvent, today: Day) => phrase(timeLeft(event, today)),
    /** "11 maj" */
    dayAndMonth: (day: Day) => {
      const parts = partsOf(day);
      return dayAndMonth(parts.year, parts.month, parts.date);
    },
    /** "maj", for use within a sentence. */
    monthName: (year: number, number: number) => month(year, number),
    /** "maj" */
    shortMonth,
    /** "sön" */
    weekday: (day: Day) => t(`weekday_short_${weekdayOf(day)}` as 'weekday_short_0'),
    /** "Mars", or "Januari 2027" */
    monthHeading: (year: number, number: number, showYear: boolean) =>
      upperFirst(showYear ? monthAndYear(year, number) : month(year, number)),
  };
};

export type Dates = ReturnType<typeof createDates>;

export const useDates = (): Dates => {
  const { t, i18n } = useTranslation();
  const language = i18n.language as LanguageCode;
  return useMemo(() => createDates(t, language), [t, language]);
};
