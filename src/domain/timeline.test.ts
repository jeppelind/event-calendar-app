import { testEvent } from '@/testing/testEvent';
import { buildTimeline, type Timeline } from './timeline';

const goat = testEvent('Gävlebocken', '2026-11-29', '2027-01-02');
const hockey = testEvent('Junior-VM', '2026-12-26', '2027-01-05');
const newYearsEve = testEvent('Nyårsafton', '2026-12-31');
const newYearsDay = testEvent('Nyårsdagen', '2027-01-01');
const epiphany = testEvent('Trettondedag jul', '2027-01-06');

/** One line for each heading and row: `*` is the next event, and numbers are empty days. */
const lines = ({ months }: Timeline) =>
  months.flatMap(({ year, month, showYear, items }) => [
    showYear ? `${month}/${year}` : `${month}`,
    ...items.map((item) =>
      item.type === 'empty' ? item.dates.join(' ') : `${item.isNext ? '*' : ''}${item.event.name}`,
    ),
  ]);
const names = ({ blocks }: Timeline) => blocks.map(({ name }) => name);

test('longer events ongoing', () => {
  const timeline = buildTimeline([goat, hockey, newYearsEve, newYearsDay, epiphany], '2026-12-29');
  expect(timeline.top).toBe('ongoing');
  expect(names(timeline)).toEqual(['Gävlebocken', 'Junior-VM']);
  expect(lines(timeline)).toEqual([
    '12/2026',
    '30',
    '*Nyårsafton',
    '1/2027',
    'Nyårsdagen',
    '2 3 4 5',
    'Trettondedag jul',
  ]);
});

test('a one-day event today comes before longer ones', () => {
  const timeline = buildTimeline([goat, hockey, newYearsEve, newYearsDay], '2026-12-31');
  expect(timeline.top).toBe('today');
  expect(names(timeline)).toEqual(['Nyårsafton', 'Gävlebocken', 'Junior-VM']);
  expect(lines(timeline)).toEqual(['1/2027', '*Nyårsdagen']);
});

test('nothing ongoing: every event on the next date gets a block and is not repeated', () => {
  const timeline = buildTimeline(
    [
      testEvent('Kanelbullens dag', '2027-10-04'),
      testEvent('Sputnik', '2027-10-04'),
      testEvent('Halloween', '2027-10-06'),
    ],
    '2027-09-25',
  );
  expect(timeline.top).toBe('next');
  expect(names(timeline)).toEqual(['Kanelbullens dag', 'Sputnik']);
  expect(lines(timeline)).toEqual(['10/2027', '5', 'Halloween']);
});

test('every event on the next date is marked, and same-day events get a row each', () => {
  const timeline = buildTimeline(
    [hockey, testEvent('b', '2027-01-06'), testEvent('a', '2027-01-06'), testEvent('c', '2027-01-07')],
    '2027-01-05',
  );
  expect(lines(timeline)).toEqual(['1/2027', '*a', '*b', 'c']);
});

test('months without events get a heading, and only the first and January show the year', () => {
  const timeline = buildTimeline(
    [testEvent('nu', '2027-11-30'), testEvent('sen', '2028-02-01')],
    '2027-11-30',
  );
  expect(timeline.months.map(({ month, showYear }) => [month, showYear])).toEqual([
    [12, true],
    [1, true],
    [2, false],
  ]);
  expect(timeline.months[0].items).toEqual([
    { type: 'empty', dates: Array.from({ length: 31 }, (_, i) => i + 1) },
  ]);
});

test('days covered by a coming event get no dot, also across a leap day and two months', () => {
  const timeline = buildTimeline(
    [
      testEvent('nu', '2028-02-26'),
      testEvent('lång', '2028-02-28', '2028-03-02'),
      testEvent('sen', '2028-03-05'),
    ],
    '2028-02-26',
  );
  expect(lines(timeline)).toEqual(['2/2028', '27', '*lång', '3', '3 4', 'sen']);
});

test('days covered by the next event’s block get no dot', () => {
  const timeline = buildTimeline(
    [testEvent('nästa', '2027-05-07', '2027-05-09'), testEvent('sen', '2027-05-11')],
    '2027-05-01',
  );
  expect(names(timeline)).toEqual(['nästa']);
  expect(lines(timeline)).toEqual(['5/2027', '10', 'sen']);
});

test('nothing is drawn after the last loaded event', () => {
  const timeline = buildTimeline([hockey, testEvent('sist', '2027-01-07', '2027-01-20')], '2027-01-05');
  expect(lines(timeline)).toEqual(['1/2027', '6', '*sist']);
});

test('ended events are left out, and an event stays through its last day', () => {
  expect(names(buildTimeline([newYearsEve], '2026-12-31'))).toEqual(['Nyårsafton']);
  expect(buildTimeline([newYearsEve], '2027-01-01')).toEqual({
    top: 'nothing',
    blocks: [],
    months: [],
  });
});

test('events are put in order without changing the list that was passed in', () => {
  const loaded = [epiphany, newYearsDay, newYearsEve];
  expect(names(buildTimeline(loaded, '2026-12-30'))).toEqual(['Nyårsafton']);
  expect(loaded).toEqual([epiphany, newYearsDay, newYearsEve]);
});
