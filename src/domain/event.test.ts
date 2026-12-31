import { categoryOf, hasCategories } from './category';
import { dateShape, progressOf, timeLeft, withStart } from './event';
import { testEvent } from '@/testing/testEvent';

describe('time left', () => {
  const event = testEvent('Pi-dagen', '2027-03-14');

  test('for 1, 2 and 5 days, and across New Year', () => {
    expect(timeLeft(event, '2027-03-13')).toEqual({ key: 'starts_tomorrow' });
    expect(timeLeft(event, '2027-03-12')).toEqual({ key: 'starts_in', count: 2 });
    expect(timeLeft(event, '2027-03-09')).toEqual({ key: 'starts_in', count: 5 });
    expect(timeLeft(event, '2026-12-29')).toEqual({ key: 'starts_in', count: 75 });
  });

  test('on the day, during a longer event and afterwards', () => {
    expect(timeLeft(event, '2027-03-14')).toEqual({ key: 'title_today' });
    expect(timeLeft(event, '2027-03-15')).toEqual({ key: 'is_past' });
    const longer = testEvent('Jazzveckan', '2027-04-28', '2027-05-03');
    expect(timeLeft(longer, '2027-04-28')).toEqual({ key: 'title_ongoing' });
    expect(timeLeft(longer, '2027-05-03')).toEqual({ key: 'title_ongoing' });
    expect(timeLeft(longer, '2027-05-04')).toEqual({ key: 'is_past' });
  });
});

describe('the block of an ongoing event', () => {
  // The cases in the table in spec 5.2.
  const elevenDays = testEvent('Junior-VM', '2026-12-26', '2027-01-05');

  test.each([
    ['2026-12-26', { key: 'day_first' }, { key: 'ends_in', count: 10 }],
    ['2026-12-29', { key: 'day_of', day: 4, total: 11 }, { key: 'ends_in', count: 7 }],
    ['2027-01-03', { key: 'day_of', day: 9, total: 11 }, { key: 'ends_in', count: 2 }],
    ['2027-01-04', { key: 'day_of', day: 10, total: 11 }, { key: 'ends_tomorrow' }],
    ['2027-01-05', { key: 'day_last' }, { key: 'lasted', count: 11 }],
  ])('on %s', (today, leading, trailing) => {
    expect(progressOf(elevenDays, today)).toMatchObject({ leading, trailing });
  });

  test('the bar is full on the last day only', () => {
    expect(progressOf(elevenDays, '2026-12-29').share).toBeCloseTo(4 / 11);
    expect(progressOf(elevenDays, '2027-01-05').share).toBe(1);
  });

  test('35 days across New Year', () => {
    const event = testEvent('Gävlebocken', '2026-11-29', '2027-01-02');
    expect(progressOf(event, '2027-01-02').trailing).toEqual({ key: 'lasted', count: 35 });
  });

  test('an event of two days', () => {
    const event = testEvent('Två dagar', '2028-02-29', '2028-03-01');
    expect(progressOf(event, '2028-02-29')).toMatchObject({
      leading: { key: 'day_first' },
      trailing: { key: 'ends_tomorrow' },
    });
    expect(progressOf(event, '2028-03-01')).toMatchObject({
      leading: { key: 'day_last' },
      trailing: { key: 'lasted', count: 2 },
    });
  });
});

test('date patterns', () => {
  expect(dateShape(testEvent('a', '2027-05-20'))).toBe('day');
  expect(dateShape(testEvent('b', '2027-05-20', '2027-05-21'))).toBe('withinMonth');
  expect(dateShape(testEvent('c', '2027-04-28', '2027-05-03'))).toBe('acrossMonths');
  expect(dateShape(testEvent('d', '2026-05-20', '2027-05-21'))).toBe('acrossMonths');
});

test('a missing or unknown category counts as Övrigt', () => {
  expect(categoryOf({ category: 'temadag' })).toBe('temadag');
  expect([null, undefined, '', 'teater'].map((category) => categoryOf({ category }))).toEqual(
    Array(4).fill('ovrigt'),
  );
  expect(hasCategories([{ category: null }, {}])).toBe(false);
  expect(hasCategories([{ category: null }, { category: 'sport' }])).toBe(true);
});

test('the end follows the start for one day, and never comes before it', () => {
  const oneDay = { startDay: '2027-12-31', endDay: '2027-12-31' };
  expect(withStart(oneDay, '2028-02-29')).toEqual({ startDay: '2028-02-29', endDay: '2028-02-29' });
  const long = { startDay: '2027-11-28', endDay: '2028-01-02' };
  expect(withStart(long, '2027-12-31')).toEqual({ startDay: '2027-12-31', endDay: '2028-01-02' });
  expect(withStart(long, '2028-01-03')).toEqual({ startDay: '2028-01-03', endDay: '2028-01-03' });
});
