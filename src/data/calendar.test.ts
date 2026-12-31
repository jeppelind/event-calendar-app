import * as Calendar from 'expo-calendar/legacy';
import { Linking, Platform } from 'react-native';

import { testEvent } from '@/testing/testEvent';

import { calendarDates, openInCalendar, saveToCalendar } from './calendar';

jest.mock('expo-calendar/legacy');
const calendar = jest.mocked(Calendar);

const phone = (OS: 'android' | 'ios') => jest.replaceProperty(Platform, 'OS', OS);
const access = (granted: boolean) => {
  calendar.requestCalendarPermissionsAsync.mockResolvedValue({ granted } as never);
  calendar.getCalendarPermissionsAsync.mockResolvedValue({ granted } as never);
};
const saved = () => JSON.parse(globalThis.mockStorage.get('calendar') ?? '{}').state?.references;

const jazz = testEvent('Jazzveckan', '2027-04-28', '2027-05-03');
const notFound = Object.assign(new Error('gone'), { code: 'E_EVENT_NOT_FOUND' });

beforeEach(() => {
  jest.resetAllMocks();
  access(true);
  calendar.getCalendarsAsync.mockResolvedValue([
    { id: 'holidays', allowsModifications: false, isVisible: true },
    { id: 'hidden', allowsModifications: true, isVisible: false, isPrimary: true },
    { id: 'work', allowsModifications: true, isVisible: true },
    { id: 'own', allowsModifications: true, isVisible: true, isPrimary: true },
  ] as never);
  calendar.createEventAsync.mockResolvedValue('42');
  calendar.getEventAsync.mockResolvedValue({ id: '42' } as never);
  calendar.openEventInCalendarAsync.mockResolvedValue({ action: 'done' } as never);
  jest.spyOn(Linking, 'openURL').mockResolvedValue(true as never);
});

afterEach(() => jest.restoreAllMocks());

describe('whole days', () => {
  test.each([
    ['one day', '2027-03-14', '2027-03-14', '2027-03-14', '2027-03-15'],
    ['two months', '2027-04-28', '2027-05-03', '2027-04-28', '2027-05-04'],
    ['New Year', '2026-12-30', '2026-12-31', '2026-12-30', '2027-01-01'],
    ['a leap day', '2028-02-29', '2028-02-29', '2028-02-29', '2028-03-01'],
  ])('Android: %s ends on the day after, in UTC', (_, startDay, endDay, start, end) => {
    phone('android');
    expect(calendarDates({ startDay, endDay })).toEqual({
      startDate: new Date(`${start}T00:00:00Z`),
      endDate: new Date(`${end}T00:00:00Z`),
      timeZone: 'UTC',
      endTimeZone: 'UTC',
    });
  });

  test('iOS: ends on the last day, in the phone’s own time', () => {
    phone('ios');
    expect(calendarDates(jazz)).toEqual({
      startDate: new Date(2027, 3, 28, 0),
      endDate: new Date(2027, 4, 3, 23),
    });
  });
});

test('saves in the main calendar that can be changed, and remembers the reference', async () => {
  phone('android');
  expect(await saveToCalendar(jazz)).toBe('saved');
  expect(calendar.createEventAsync).toHaveBeenCalledWith(
    'own',
    expect.objectContaining({ title: 'Jazzveckan', allDay: true }),
  );
  expect(saved()).toEqual({ Jazzveckan: '42' });

  expect(await openInCalendar(jazz)).toBe('opened');
  expect(calendar.openEventInCalendarAsync).toHaveBeenCalledWith({ id: '42' });
});

test('no access, and no calendar to save in', async () => {
  phone('android');
  const other = testEvent('Annat', '2027-03-14');
  access(false);
  expect(await saveToCalendar(other)).toBe('denied');
  access(true);
  calendar.getCalendarsAsync.mockResolvedValue([]);
  expect(await saveToCalendar(other)).toBe('failed');
  expect(calendar.createEventAsync).not.toHaveBeenCalled();
  expect(saved()).not.toHaveProperty('Annat');
});

test('opens the day when the event can’t be opened', async () => {
  phone('android');
  await saveToCalendar(jazz);
  calendar.openEventInCalendarAsync.mockRejectedValue(new Error('No app'));
  expect(await openInCalendar(jazz)).toBe('opened');
  const noon = new Date(2027, 3, 28, 12).getTime();
  expect(Linking.openURL).toHaveBeenCalledWith(`content://com.android.calendar/time/${noon}`);
});

test('iOS opens the day in the calendar app', async () => {
  phone('ios');
  calendar.getDefaultCalendarAsync.mockResolvedValue({ id: 'default' } as never);
  await saveToCalendar(jazz);
  await openInCalendar(jazz);
  const [url] = jest.mocked(Linking.openURL).mock.calls[0];
  const seconds = Number(url.replace('calshow:', ''));
  expect(new Date(Date.UTC(2001, 0, 1) + seconds * 1000)).toEqual(new Date(2027, 3, 28, 12));
});

test('an event that was removed from the calendar is forgotten, but not when that can’t be known', async () => {
  phone('android');
  await saveToCalendar(jazz);

  calendar.getEventAsync.mockRejectedValue(new Error('The calendar is busy'));
  expect(await openInCalendar(jazz)).toBe('opened');
  calendar.getEventAsync.mockRejectedValue(notFound);
  access(false);
  expect(await openInCalendar(jazz)).toBe('opened');
  expect(saved()).toHaveProperty('Jazzveckan');

  access(true);
  expect(await openInCalendar(jazz)).toBe('gone');
  expect(saved()).not.toHaveProperty('Jazzveckan');
});
