import { testEvent } from '@/testing/testEvent';
import { buildYear, countByCategory, eventsInYear, yearArrows, yearsTouched } from './year';

const goat = testEvent('Gävlebocken', '2026-11-29', '2027-01-02');
const jazz = testEvent('Jazzveckan', '2027-04-28', '2027-05-03', 'musik');
const walpurgis = testEvent('Valborg', '2027-04-30');
const starWars = testEvent('Star Wars-dagen', '2027-05-04', '2027-05-04', 'temadag');
const events = [goat, jazz, walpurgis, starWars];

const day = (year: ReturnType<typeof buildYear>, month: number, date: number) =>
  year[month - 1].days[date - 1];

test('an event across New Year is in both years, and one on 31 December only in its own', () => {
  const newYearsEve = testEvent('Nyårsafton', '2026-12-31');
  const names = (year: number) => eventsInYear([goat, newYearsEve], year).map(({ name }) => name);
  expect(names(2026)).toEqual(['Gävlebocken', 'Nyårsafton']);
  expect(names(2027)).toEqual(['Gävlebocken']);
  expect(names(2028)).toEqual([]);
});

test('every month has its days, also in a leap year', () => {
  const lengths = (year: number) => buildYear([], year, '2027-01-01').map(({ days }) => days.length);
  expect(lengths(2027)).toEqual([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
  expect(lengths(2028)[1]).toBe(29);
});

test('a bar is rounded where the event starts and ends, not where the month does', () => {
  const year = buildYear(events, 2027, '2026-12-29');
  expect(day(year, 4, 27)).toMatchObject({ shape: 'nothing' });
  expect(day(year, 4, 28)).toMatchObject({ shape: 'bar', colors: ['musik'], starts: true, ends: false });
  expect(day(year, 5, 1)).toMatchObject({ shape: 'bar', starts: false, ends: false });
  expect(day(year, 5, 3)).toMatchObject({ shape: 'bar', starts: false, ends: true });
  expect(day(year, 1, 1)).toMatchObject({ shape: 'bar', starts: false, ends: false });
  expect(day(year, 1, 2)).toMatchObject({ shape: 'bar', starts: false, ends: true });
});

test('one-day events are circles, or a dot on a longer event’s bar', () => {
  const year = buildYear(events, 2027, '2026-12-29');
  expect(day(year, 5, 4)).toMatchObject({ shape: 'circle', colors: ['temadag'] });
  expect(day(year, 4, 30)).toMatchObject({ shape: 'bar', colors: ['musik'], dotOnBar: 'ovrigt' });
});

test('two categories on one day are split, and the same category twice is not', () => {
  const date = '2027-10-04';
  const marks = (...keys: string[]) =>
    day(
      buildYear(
        keys.map((key, i) => testEvent(String(i), date, date, key)),
        2027,
        '2026-12-29',
      ),
      10,
      4,
    ).colors;
  expect(marks('temadag', 'arsdag')).toEqual(['temadag', 'arsdag']);
  expect(marks('temadag', 'temadag')).toEqual(['temadag']);
  expect(marks('temadag', 'arsdag', 'sport')).toHaveLength(2);
});

test('today and past days, but only in the current year', () => {
  const year = buildYear(events, 2027, '2027-05-11');
  expect(day(year, 5, 10)).toMatchObject({ isToday: false, isPast: true });
  expect(day(year, 5, 11)).toMatchObject({ isToday: true, isPast: false });
  expect(day(year, 5, 12)).toMatchObject({ isToday: false, isPast: false });
  expect(day(buildYear(events, 2026, '2027-05-11'), 12, 31).isPast).toBe(false);
});

test('a filter hides the other days and empties their months', () => {
  const year = buildYear(events, 2027, '2026-12-29', 'temadag');
  expect(day(year, 5, 4)).toMatchObject({ shape: 'circle' });
  expect(day(year, 5, 1)).toMatchObject({ shape: 'hidden', colors: [] });
  expect(day(year, 5, 5)).toMatchObject({ shape: 'nothing' });
  expect(year[3].events).toEqual([]);
  expect(year[4].events.map(({ event }) => event.name)).toEqual(['Star Wars-dagen']);
});

test('an open month lists events from an earlier month first, dated the 1st', () => {
  const rows = (month: number) =>
    buildYear(events, 2027, '2026-12-29')[month - 1].events.map(({ event, shownDay }) => [
      event.name,
      shownDay,
    ]);
  expect(rows(1)).toEqual([['Gävlebocken', '2027-01-01']]);
  expect(rows(4)).toEqual([
    ['Jazzveckan', '2027-04-28'],
    ['Valborg', '2027-04-30'],
  ]);
  expect(rows(5)).toEqual([
    ['Jazzveckan', '2027-05-01'],
    ['Star Wars-dagen', '2027-05-04'],
  ]);
});

test('the numbers on the filters', () => {
  expect(countByCategory([...events, testEvent('okänd', '2027-06-01', '2027-06-01', 'teater')], 2027)).toEqual({
    musik: 1,
    sport: 0,
    noje: 0,
    temadag: 1,
    arsdag: 0,
    ovrigt: 3,
  });
});

test('the arrows pass through years without events and stop at the ends', () => {
  expect(yearArrows(2025, [2025, 2027])).toEqual({ previous: false, next: true });
  expect(yearArrows(2026, [2025, 2027])).toEqual({ previous: true, next: true });
  expect(yearArrows(2027, [2025, 2027])).toEqual({ previous: true, next: false });
  expect(yearArrows(2027, [])).toEqual({ previous: false, next: false });
  expect(yearArrows(2027, undefined)).toEqual({ previous: true, next: true });
});

test('the years an event touches', () => {
  expect(yearsTouched(testEvent('Nyårsafton', '2027-12-31'))).toEqual([2027]);
  expect(yearsTouched(testEvent('Gävlebocken', '2026-11-29', '2027-01-02'))).toEqual([2026, 2027]);
  expect(yearsTouched(testEvent('Lång', '2026-12-31', '2028-01-01'))).toEqual([2026, 2027, 2028]);
});
