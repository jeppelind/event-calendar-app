/** A calendar day without a time or time zone, as `YYYY-MM-DD`. Days sort correctly as text. */
export type Day = string;

const pad = (value: number, length: number) => String(value).padStart(length, '0');

export const toDay = (year: number, month: number, date: number): Day =>
  `${pad(year, 4)}-${pad(month, 2)}-${pad(date, 2)}`;

/** `month` and `date` start at 1. */
export const partsOf = (day: Day) => {
  const [year, month, date] = day.split('-').map(Number);
  return { year, month, date };
};

const isLeapYear = (year: number) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

export const daysInMonth = (year: number, month: number) => {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
};

// Days are numbered from 1 January in year 1, which was a Monday in today's calendar.
const daysBeforeYear = (year: number) => {
  const past = year - 1;
  return past * 365 + Math.floor(past / 4) - Math.floor(past / 100) + Math.floor(past / 400);
};

const dayNumber = (day: Day) => {
  const { year, month, date } = partsOf(day);
  let number = daysBeforeYear(year) + date - 1;
  for (let earlier = 1; earlier < month; earlier += 1) number += daysInMonth(year, earlier);
  return number;
};

/** How many days `to` is after `from`. Negative when it is before. */
export const daysBetween = (from: Day, to: Day) => dayNumber(to) - dayNumber(from);

export const dayAfter = (day: Day): Day => {
  const { year, month, date } = partsOf(day);
  if (date < daysInMonth(year, month)) return toDay(year, month, date + 1);
  return month < 12 ? toDay(year, month + 1, 1) : toDay(year + 1, 1, 1);
};

/** 0 is Monday and 6 is Sunday. */
export const weekdayOf = (day: Day) => dayNumber(day) % 7;
