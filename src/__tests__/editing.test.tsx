import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import * as SecureStore from 'expo-secure-store';

import { queryClient } from '@/data/queryClient';
import { readSaved, save } from '@/data/saved';
import { signOut } from '@/data/session';
import type { CalendarEvent } from '@/domain/event';
import { setDate } from '@/testing/mockApi';
import { testEvent } from '@/testing/testEvent';

jest.mock('expo-localization', () => ({
  ...jest.requireActual('expo-localization'),
  useLocales: () => [{ languageCode: 'sv' }],
}));
jest.mock('@react-native-community/datetimepicker', () => {
  const { View } = jest.requireActual('react-native');
  return {
    __esModule: true,
    default: (props: object) => <View testID="picker" {...props} />,
    DateTimePickerAndroid: { open: jest.fn() },
  };
});

const user = { name: 'Test Editor', email: 'editor@example.test', role: 1, token: 'test-token' };
const jazz = testEvent('Jazzveckan', '2027-12-20', '2027-12-23', 'musik');
const goat = testEvent('Gävlebocken', '2027-12-28', '2028-01-02');

type Call = { url: string; token?: string; query: string; variables: Record<string, never> };
let calls: Call[];
let events: CalendarEvent[];
/** Answers to changes and sign-ins, when they should fail. */
let changeError: string | undefined;
let loginStatus: number;

const answer = (status: number, body: unknown) => ({
  ok: status < 300,
  status,
  json: async () => body,
});

const api = async (url: string, options: { body?: string; headers?: Record<string, string> }) => {
  const token = options.headers?.Authorization;
  if (url.endsWith('/login')) {
    calls.push({ url, query: '', variables: {} });
    return answer(loginStatus, loginStatus === 200 ? user : 'no');
  }
  if (url.endsWith('/logout')) {
    calls.push({ url, token, query: '', variables: {} });
    return answer(204, undefined);
  }
  const { query, variables } = JSON.parse(options.body!);
  calls.push({ url, token, query, variables });
  if (query.includes('mutation')) {
    if (changeError === 'offline') throw new TypeError('Network request failed');
    if (changeError) {
      return answer(200, { data: null, errors: [{ extensions: { code: changeError } }] });
    }
    const { id = 'new', input } = variables;
    const old = events.find((event) => event.id === id);
    if (query.includes('deleteEvent')) {
      events = events.filter((event) => event.id !== id);
      return answer(200, { data: { deleteEvent: old ? 1 : 0 } });
    }
    if (query.includes('updateEvent') && !old) return answer(200, { data: { updateEvent: null } });
    const { startDate, endDate, ...rest } = input;
    const saved = { category: null, ...old, ...rest, id, startDay: startDate, endDay: endDate };
    events = [...events.filter((event) => event.id !== id), saved];
    return answer(200, {
      data: { [query.includes('createEvent') ? 'createEvent' : 'updateEvent']: saved },
    });
  }
  if (query.includes('getEventYears')) return answer(200, { data: { getEventYears: [2027, 2028] } });
  if (query.includes('getEventsByYear')) return answer(200, { data: { getEventsByYear: events } });
  return answer(200, { data: { getUpcomingEvents: variables.startIndex === 0 ? events : [] } });
};

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = async (name: string | RegExp) => {
  await fireEvent.press(await screen.findByRole('button', { name }));
};
const open = async () => {
  await renderRouter('./src/app', { initialUrl: '/' });
  await screen.findAllByText('Jazzveckan');
};
const signInFromSettings = async () => {
  await fireEvent.press(screen.getAllByRole('button', { name: 'Inställningar' })[0]);
  await press('Logga in');
  await fireEvent.changeText(screen.getByLabelText('E-post'), ' editor@example.test ');
  await fireEvent.changeText(screen.getByLabelText('Lösenord'), 'test-password');
  await press('Logga in');
};
const openSignedIn = async () => {
  await open();
  await signInFromSettings();
  await screen.findByText('Inloggad som Test Editor');
  await press('Tillbaka');
};
const changes = () => calls.filter(({ query }) => query.includes('mutation'));

beforeEach(async () => {
  globalThis.mockStorage.clear();
  await signOut();
  queryClient.clear();
  queryClient.setDefaultOptions({ queries: { retry: false } });
  calls = [];
  events = [jazz, goat];
  changeError = undefined;
  loginStatus = 200;
  globalThis.fetch = jest.fn(api) as never;
  setDate(new Date(2027, 11, 11, 9));
});

afterEach(() => {
  queryClient.clear();
  jest.useRealTimers();
});

test('signed out, only Inställningar mentions editing', async () => {
  await open();
  expect(screen.queryByRole('button', { name: 'Lägg till evenemang' })).toBeNull();
  await press(/Jazzveckan/);
  expect(screen.queryByRole('button', { name: 'Redigera' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Radera' })).toBeNull();
});

test('signs in and out, and keeps the sign-in in secure storage only', async () => {
  await openSignedIn();
  expect(JSON.parse(SecureStore.getItem('user')!)).toEqual(user);
  expect(JSON.stringify([...globalThis.mockStorage.entries()])).not.toContain('test-token');
  expect(button('Lägg till evenemang')).toBeOnTheScreen();

  await fireEvent.press(screen.getAllByRole('button', { name: 'Inställningar' })[0]);
  await press('Logga ut');
  expect(await screen.findByRole('button', { name: 'Logga in' })).toBeOnTheScreen();
  expect(SecureStore.getItem('user')).toBeNull();
  expect(calls.at(-1)).toMatchObject({ token: 'Bearer test-token' });
  expect(calls.at(-1)!.url).toMatch(/\/logout$/);
});

test.each([
  [400, /Kontrollera e-post och lösenord/],
  [429, /Vänta en stund/],
  [500, /Vänta en stund/],
])('a sign-in answered with %i keeps what was typed', async (status, text) => {
  loginStatus = status;
  await open();
  await signInFromSettings();
  expect(await screen.findByText(text)).toBeOnTheScreen();
  expect(screen.getByLabelText('Lösenord')).toHaveDisplayValue('test-password');
  expect(SecureStore.getItem('user')).toBeNull();
});

test('adds an event, and shows it in Kommande and the saved year', async () => {
  save('year-2027', [jazz]);
  save('year-2026', []);
  await openSignedIn();
  await press('Lägg till evenemang');
  await press('Lägg till');
  expect(screen.getByText('Skriv ett namn först.')).toBeOnTheScreen();
  expect(changes()).toHaveLength(0);

  await fireEvent.changeText(screen.getByLabelText('Namn'), ' Juldagen ');
  expect(button('Startar, Lördag 11 december 2027')).toBeOnTheScreen();
  await press(/^Startar/);
  await fireEvent(screen.getByTestId('picker'), 'valueChange', {}, new Date(2027, 11, 25, 12));
  // The end follows an event of one day.
  expect(button('Slutar, Lördag 25 december 2027')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('radio', { name: 'Temadag' }));
  await press('Lägg till');

  expect(await screen.findByRole('button', { name: /25 december, Juldagen/ })).toBeOnTheScreen();
  expect(changes()).toMatchObject([
    {
      token: 'Bearer test-token',
      variables: {
        input: {
          name: 'Juldagen',
          description: '',
          startDate: '2027-12-25',
          endDate: '2027-12-25',
          category: 'temadag',
        },
      },
    },
  ]);
  expect(readSaved<CalendarEvent[]>('year-2027')!.map(({ name }) => name)).toContain(
    'Juldagen',
  );
  expect(readSaved('year-2026')).toEqual([]);
  // Reading also has the token, so that the change is in the answer.
  expect(calls.at(-1)).toMatchObject({ token: 'Bearer test-token' });
});

test('a changed event moves between years, and an untouched category is not sent', async () => {
  save('year-2027', [jazz, goat]);
  save('year-2028', [goat]);
  await openSignedIn();
  await press(/Gävlebocken/);
  await press('Redigera');
  await press(/^Slutar/);
  await fireEvent(screen.getByTestId('picker'), 'valueChange', {}, new Date(2027, 11, 30, 12));
  await press('Spara ändringar');
  await waitFor(() => expect(readSaved('year-2028')).toEqual([]));
  expect(changes()[0].variables).toEqual({
    id: goat.id,
    input: {
      name: 'Gävlebocken',
      description: goat.description,
      startDate: '2027-12-28',
      endDate: '2027-12-30',
    },
  });
  expect(readSaved<CalendarEvent[]>('year-2027')).toHaveLength(2);
});

test('a failed save keeps what was typed, and can be tried again', async () => {
  await openSignedIn();
  await press('Lägg till evenemang');
  await fireEvent.changeText(screen.getByLabelText('Namn'), 'Våffeldagen');
  changeError = 'offline';
  await press('Lägg till');
  expect(await screen.findByText(/Det du har skrivit finns kvar/)).toBeOnTheScreen();
  expect(screen.getByLabelText('Namn')).toHaveDisplayValue('Våffeldagen');
  changeError = undefined;
  await press('Försök igen');
  expect((await screen.findAllByText('Våffeldagen')).length).toBeGreaterThan(0);
  expect(changes()).toHaveLength(2);
});

test('a sign-in that has ended can be renewed without losing the form', async () => {
  await openSignedIn();
  await press('Lägg till evenemang');
  await fireEvent.changeText(screen.getByLabelText('Namn'), 'Våffeldagen');
  changeError = 'UNAUTHENTICATED';
  await press('Lägg till');
  expect(await screen.findByText(/Du är inte inloggad längre/)).toBeOnTheScreen();
  await press('Logga in');
  await fireEvent.changeText(screen.getByLabelText('E-post'), 'editor@example.test');
  await fireEvent.changeText(screen.getByLabelText('Lösenord'), 'test-password');
  changeError = undefined;
  await press('Logga in');
  expect(await screen.findByLabelText('Namn')).toHaveDisplayValue('Våffeldagen');
  expect(button('Lägg till')).toBeOnTheScreen();
});

test('an event someone else has deleted is not saved, and leaves the list', async () => {
  await openSignedIn();
  await press(/Jazzveckan/);
  await press('Redigera');
  events = [goat];
  await press('Spara ändringar');
  expect(await screen.findByText(/Evenemanget finns inte längre/)).toBeOnTheScreen();
  await press('Stäng');
  await waitFor(() => expect(screen.queryByText('Jazzveckan')).toBeNull());
});

test('deleting asks first', async () => {
  save('year-2027', [jazz, goat]);
  await openSignedIn();
  await press(/Jazzveckan/);
  await press('Radera');
  expect(screen.getByRole('header', { name: 'Radera Jazzveckan?' })).toBeOnTheScreen();
  await press('Avbryt');
  expect(changes()).toHaveLength(0);

  await press('Radera');
  changeError = 'INTERNAL_SERVER_ERROR';
  await fireEvent.press(screen.getAllByRole('button', { name: 'Radera' }).at(-1)!);
  expect(await screen.findByText(/Det gick inte att radera/)).toBeOnTheScreen();
  changeError = undefined;
  await fireEvent.press(screen.getAllByRole('button', { name: 'Radera' }).at(-1)!);
  await waitFor(() => expect(screen.queryByText('Jazzveckan')).toBeNull());
  expect(readSaved<CalendarEvent[]>('year-2027')!.map(({ name }) => name)).toEqual(['Gävlebocken']);
});

test('role 0 sees no editing', async () => {
  const { role } = user;
  user.role = 0;
  await openSignedIn();
  user.role = role;
  expect(screen.queryByRole('button', { name: 'Lägg till evenemang' })).toBeNull();
});
