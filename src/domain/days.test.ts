import { dayAfter, daysBetween, daysInMonth, partsOf, weekdayOf } from './days';

test('the next day, also at the end of a month, a year and February', () => {
  expect(dayAfter('2026-12-30')).toBe('2026-12-31');
  expect(dayAfter('2026-12-31')).toBe('2027-01-01');
  expect(dayAfter('2027-02-28')).toBe('2027-03-01');
  expect(dayAfter('2028-02-28')).toBe('2028-02-29');
  expect(dayAfter('2028-02-29')).toBe('2028-03-01');
  // The clocks change on these nights.
  expect(dayAfter('2027-03-28')).toBe('2027-03-29');
  expect(dayAfter('2027-10-31')).toBe('2027-11-01');
});

test('days between two days', () => {
  expect(daysBetween('2026-12-29', '2026-12-29')).toBe(0);
  expect(daysBetween('2026-12-29', '2027-03-14')).toBe(75);
  expect(daysBetween('2027-01-01', '2026-12-31')).toBe(-1);
  expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2);
  expect(daysBetween('2027-02-28', '2027-03-01')).toBe(1);
  expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2);
});

test('leap years', () => {
  expect([2027, 2028, 2100, 2000].map((year) => daysInMonth(year, 2))).toEqual([28, 29, 28, 29]);
});

test('weekdays start on Monday', () => {
  expect(weekdayOf('2026-12-31')).toBe(3); // Torsdag
  expect(weekdayOf('2027-03-14')).toBe(6); // Söndag
  expect(weekdayOf('2027-10-04')).toBe(0); // Måndag
  expect(weekdayOf('2028-02-29')).toBe(1); // Tisdag
});

test('agrees with the computer’s own calendar for 30 years', () => {
  let day = '2020-01-01';
  const start = Date.UTC(2020, 0, 1);
  for (let count = 0; count < 30 * 365; count += 1) {
    const expected = new Date(start + count * 86_400_000);
    const { year, month, date } = partsOf(day);
    const actual = [year, month, date, weekdayOf(day), daysBetween('2020-01-01', day)];
    const wanted = [
      expected.getUTCFullYear(),
      expected.getUTCMonth() + 1,
      expected.getUTCDate(),
      (expected.getUTCDay() + 6) % 7,
      count,
    ];
    if (actual.join() !== wanted.join()) expect(actual).toEqual(wanted);
    day = dayAfter(day);
  }
});
