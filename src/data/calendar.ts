// The older half of expo-calendar, because the newer one doesn't run in Expo Go (SDK 58).
import * as Calendar from 'expo-calendar/legacy';
import { useEffect } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { dayAfter, partsOf, type Day } from '@/domain/days';
import type { CalendarEvent } from '@/domain/event';

import { jsonStorage } from './storage';

type Saved = {
  /** The calendar's own reference to each saved event, by event id. */
  references: Record<string, string>;
};

const useStore = create<Saved>()(
  persist((): Saved => ({ references: {} }), {
    name: 'calendar',
    storage: jsonStorage<Saved>(),
  }),
);

export const useIsSaved = (id: string) => useStore(({ references }) => id in references);

const remember = (id: string, reference: string) =>
  useStore.setState(({ references }) => ({ references: { ...references, [id]: reference } }));

const forget = (id: string) =>
  useStore.setState(({ references }) => {
    const { [id]: _removed, ...others } = references;
    return { references: others };
  });

/** Android wants whole days as midnight in UTC, with the day after as the end. iOS wants the phone's own time. */
export const calendarDates = ({ startDay, endDay }: { startDay: Day; endDay: Day }) => {
  if (Platform.OS === 'android') {
    return {
      startDate: new Date(`${startDay}T00:00:00Z`),
      endDate: new Date(`${dayAfter(endDay)}T00:00:00Z`),
      timeZone: 'UTC',
      endTimeZone: 'UTC',
    };
  }
  const local = (day: Day, hour: number) => {
    const { year, month, date } = partsOf(day);
    return new Date(year, month - 1, date, hour);
  };
  return { startDate: local(startDay, 0), endDate: local(endDay, 23) };
};

const findCalendar = async () => {
  if (Platform.OS === 'ios') return Calendar.getDefaultCalendarAsync();
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const usable = calendars.filter((calendar) => calendar.allowsModifications && calendar.isVisible);
  return usable.find((calendar) => calendar.isPrimary) ?? usable.at(0);
};

export const hasAccess = async () => (await Calendar.getCalendarPermissionsAsync()).granted;

/** Asks for access the first time, because this is only called when the user taps the button. */
export const saveToCalendar = async (
  event: CalendarEvent,
): Promise<'saved' | 'denied' | 'failed'> => {
  try {
    const { granted } = await Calendar.requestCalendarPermissionsAsync();
    if (!granted) return 'denied';
    const calendar = await findCalendar();
    if (!calendar) return 'failed';
    const reference = await Calendar.createEventAsync(calendar.id, {
      title: event.name,
      notes: event.description,
      allDay: true,
      ...calendarDates(event),
    });
    remember(event.id, reference);
    return 'saved';
  } catch {
    return 'failed';
  }
};

/** False when the calendar no longer has the event. True when that can't be known. */
const stillThere = async (reference: string) => {
  try {
    return Boolean(await Calendar.getEventAsync(reference));
  } catch (error) {
    return !/NOT_FOUND/.test(String((error as { code?: string }).code));
  }
};

const openDay = (day: Day) => {
  const { year, month, date } = partsOf(day);
  const noon = new Date(year, month - 1, date, 12).getTime();
  return Linking.openURL(
    Platform.OS === 'ios'
      ? `calshow:${(noon - Date.UTC(2001, 0, 1)) / 1000}`
      : `content://com.android.calendar/time/${noon}`,
  );
};

/** Opens the event in the calendar app, or its first day where a single event can't be opened. */
export const openInCalendar = async (event: CalendarEvent): Promise<'opened' | 'gone' | 'failed'> => {
  const reference = useStore.getState().references[event.id];
  try {
    if (!reference || ((await hasAccess()) && !(await stillThere(reference)))) {
      forget(event.id);
      return 'gone';
    }
    // iOS has no way to open the calendar app on one event.
    if (Platform.OS === 'ios') await openDay(event.startDay);
    else {
      await Calendar.openEventInCalendarAsync({ id: reference }).catch(() =>
        openDay(event.startDay),
      );
    }
    return 'opened';
  } catch {
    return 'failed';
  }
};

const forgetRemoved = async () => {
  const references = Object.entries(useStore.getState().references);
  // Without access nothing can be known, so everything stays as it was.
  if (references.length === 0 || !(await hasAccess())) return;
  for (const [id, reference] of references) {
    if (!(await stillThere(reference))) forget(id);
  }
};

/** Looks for events that have been removed from the calendar, at start and when the app is reopened. */
export const useCalendarCheck = () => {
  useEffect(() => {
    const check = () => forgetRemoved().catch(() => {});
    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => subscription.remove();
  }, []);
};
