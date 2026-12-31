import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { queryClient } from '@/data/queryClient';
import { YearScreen } from '@/features/year/YearScreen';
import i18n from '@/i18n';
import { mockApi, mockOffline, setDate } from '@/testing/mockApi';
import { testEvent } from '@/testing/testEvent';

const jazz = testEvent('Jazzveckan', '2027-04-28', '2027-05-03', 'musik');
const mothersDay = testEvent('Mors dag', '2027-05-30', '2027-05-30', 'temadag');
const goat = testEvent('Gävlebocken', '2026-11-29', '2027-01-02');
const later = testEvent('Senare', '2029-06-01');
const all = [goat, jazz, mothersDay, later];

const open = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, bottom: 0, left: 0, right: 0 },
        }}
      >
        <YearScreen />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp) => fireEvent.press(button(name));

beforeEach(async () => {
  globalThis.mockStorage.clear();
  queryClient.clear();
  queryClient.setDefaultOptions({ queries: { retry: false } });
  setDate(new Date(2027, 4, 11, 9));
  await act(() => i18n.changeLanguage('sv'));
});

afterEach(() => {
  queryClient.clear();
  jest.useRealTimers();
});

test('opens on the current year, with a phrase for each month', async () => {
  mockApi(all);
  await open();
  expect(await screen.findByRole('button', { name: 'Maj, 2 evenemang' })).toBeOnTheScreen();
  expect(screen.getByRole('header')).toHaveTextContent('2027');
  expect(screen.getByText('Idag, 11 maj')).toBeOnTheScreen();
  expect(button('Januari, 1 evenemang')).toBeOnTheScreen();
  expect(button('Juli, 0 evenemang')).toBeOnTheScreen();
});

test('months and rows open without closing others', async () => {
  mockApi(all);
  await open();
  await screen.findByText('Musik 1');
  await press(/^April/);
  await press(/^Maj/);
  await press(/^Juli/);
  expect(screen.getByText('Inget inlagt i juli än.')).toBeOnTheScreen();

  // In May it is dated the 1st, and it opens there only.
  await press('Lördag 1 maj, Jazzveckan, 28 apr–3 maj, Musik');
  expect(button('Lördag 1 maj, Jazzveckan, 28 apr–3 maj, Musik')).toBeExpanded();
  expect(button('Onsdag 28 april, Jazzveckan, 28 apr–3 maj, Musik')).toBeCollapsed();
  expect(button('Spara i kalender')).toBeOnTheScreen();

  await press(/^April/);
  expect(button(/^Maj/)).toBeExpanded();
  expect(button(/^Lördag 1 maj/)).toBeExpanded();
});

test('one filter at a time, and off when tapped again', async () => {
  mockApi(all);
  await open();
  await screen.findByText('Temadagar 1');
  await press('Temadagar 1');
  expect(button('Temadagar 1')).toBeSelected();
  expect(button('Maj, 1 evenemang')).toBeOnTheScreen();
  await press(/^April/);
  expect(screen.getByText('Inget i den kategorin i april.')).toBeOnTheScreen();

  await press('Musik 1');
  expect(button('Temadagar 1')).not.toBeSelected();
  expect(screen.getByText('Jazzveckan')).toBeOnTheScreen();
  await press('Musik 1');
  expect(button('Maj, 2 evenemang')).toBeOnTheScreen();
});

test('without categories there are no filters', async () => {
  mockApi([goat, { ...jazz, category: 'teater' }]);
  await open();
  await screen.findByRole('button', { name: 'Maj, 1 evenemang' });
  expect(screen.queryByText(/Övrigt|Musik/)).toBeNull();
});

test('the arrows close the months, and stop at the first and the last year', async () => {
  mockApi(all);
  await open();
  await screen.findByText('Musik 1');
  await press(/^Maj/);
  await press('Nästa år');
  expect(screen.getByRole('header')).toHaveTextContent('2028');
  expect(await screen.findByText('Musik 0')).toBeOnTheScreen();
  expect(screen.queryByText(/^Idag/)).toBeNull();
  expect(button(/^Maj/)).toBeCollapsed();

  await press('Nästa år');
  expect(screen.getByRole('header')).toHaveTextContent('2029');
  expect(button('Nästa år')).toBeDisabled();
  expect(button('Förra året')).toBeEnabled();
});

test('while a year loads: filters without numbers, and months that can’t be opened', async () => {
  mockApi(all);
  await open();
  await screen.findByText('Musik 1');
  globalThis.fetch = jest.fn(() => new Promise(() => {})) as never;
  await press('Nästa år');
  expect(screen.getByText('Hämtar 2028')).toBeOnTheScreen();
  expect(screen.getByText('Musik')).toBeOnTheScreen();
  expect(button(/^Maj/)).toBeDisabled();
});

test('offline: a saved year has a banner, and another has the error and working arrows', async () => {
  mockApi(all);
  await open();
  await screen.findByText('Musik 1');

  // Restarted without a connection.
  await screen.unmount();
  queryClient.clear();
  mockOffline();
  await open();
  expect(button('Maj, 2 evenemang')).toBeOnTheScreen();
  expect(await screen.findByText(/Du ser det som hämtades senast/)).toBeOnTheScreen();

  await press('Nästa år');
  expect(await screen.findByText('Det gick inte att hämta 2028')).toBeOnTheScreen();
  expect(screen.queryByText(/Musik/)).toBeNull();

  await press('Förra året');
  expect(screen.getByRole('header')).toHaveTextContent('2027');
  await press('Nästa år');
  await screen.findByText('Det gick inte att hämta 2028');

  mockApi(all);
  await press('Försök igen');
  expect(await screen.findByText('Musik 0')).toBeOnTheScreen();
});

test('offline without any saved year, the arrows still work', async () => {
  mockOffline();
  await open();
  expect(await screen.findByText('Det gick inte att hämta 2027')).toBeOnTheScreen();
  await press('Förra året');
  expect(await screen.findByText('Det gick inte att hämta 2026')).toBeOnTheScreen();
});
