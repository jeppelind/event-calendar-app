import { act, renderHook } from '@testing-library/react-native';

import { testEvent } from '@/testing/testEvent';

import i18n from './index';
import { useDates } from './useDates';

const datesIn = async (language: string) => {
  await act(() => i18n.changeLanguage(language));
  const { result } = await renderHook(() => useDates());
  return result.current;
};

// The table in spec 12.2, and the texts in 5.4 and 5.5.
test.each([
  ['sv', 'Söndag 14 mars', 'Mars', 'Januari 2027', 'sön', '20–21 maj', '28 apr–3 maj'],
  ['en', 'Sunday 14 March', 'March', 'January 2027', 'Sun', '20–21 May', '28 Apr–3 May'],
])('%s', async (language, full, month, monthAndYear, weekday, within, across) => {
  const dates = await datesIn(language);
  expect(dates.fullDate('2027-03-14')).toBe(full);
  expect(dates.monthHeading(2027, 3, false)).toBe(month);
  expect(dates.monthHeading(2027, 1, true)).toBe(monthAndYear);
  expect(dates.weekday('2027-03-14')).toBe(weekday);
  expect(dates.shortRange(testEvent('a', '2027-05-20', '2027-05-21'))).toBe(within);
  expect(dates.shortRange(testEvent('b', '2027-04-28', '2027-05-03'))).toBe(across);
});

test('the date line in an open row', async () => {
  const pi = testEvent('Pi-dagen', '2027-03-14');
  const jazz = testEvent('Jazzveckan', '2027-04-28', '2027-05-03');
  const flight = testEvent('Lindbergh', '2027-05-20', '2027-05-21');

  const sv = await datesIn('sv');
  expect(sv.dateAndLeft(pi, '2026-12-29')).toBe('Söndag 14 mars. Om 75 dagar.');
  expect(sv.dateAndLeft(jazz, '2027-04-27')).toBe('28 april till 3 maj. I morgon.');
  expect(sv.dateAndLeft(flight, '2027-05-20')).toBe('20 till 21 maj. Pågår nu.');

  const en = await datesIn('en');
  expect(en.dateAndLeft(pi, '2026-12-29')).toBe('Sunday 14 March. In 75 days.');
  expect(en.dateAndLeft(jazz, '2027-04-27')).toBe('28 April to 3 May. Tomorrow.');
});
