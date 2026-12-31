import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { queryClient } from '@/data/queryClient';
import { UpcomingScreen } from '@/features/upcoming/UpcomingScreen';
import i18n from '@/i18n';
import { lightColors } from '@/theme/colors';
import { mockOffline, mockUpcoming, setDate } from '@/testing/mockApi';
import { testEvent } from '@/testing/testEvent';

const goat = { ...testEvent('Gävlebocken', '2026-11-29', '2027-01-02'), description: 'En bock.' };
const newYearsEve = { ...testEvent('Nyårsafton', '2026-12-31'), description: 'Årets sista dag.' };
const knut = testEvent('Tjugondag Knut', '2027-01-13', '2027-01-13', 'temadag');
const jazz = testEvent('Jazzveckan', '2027-01-30', '2027-02-03', 'musik');

const open = async () => {
  await render(
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, bottom: 0, left: 0, right: 0 },
        }}
      >
        <UpcomingScreen />
      </SafeAreaProvider>
    </QueryClientProvider>,
  );
};
const title = () => screen.getByRole('header', { name: /^(Idag|Pågående|Kommande)$/ });

beforeEach(async () => {
  queryClient.clear();
  queryClient.setDefaultOptions({ queries: { retry: false } });
  setDate(new Date(2026, 11, 29, 9));
  await act(() => i18n.changeLanguage('sv'));
});

afterEach(() => {
  queryClient.clear();
  jest.useRealTimers();
});

test('an ongoing event, and the next one after it', async () => {
  const calls = mockUpcoming([goat, newYearsEve, knut]);
  await open();
  expect(await screen.findByText('Dag 31 av 35')).toBeOnTheScreen();
  expect(title()).toHaveTextContent('Pågående');
  expect(screen.getByText('Slutar om 4 dagar')).toBeOnTheScreen();
  expect(screen.getByText('December 2026')).toBeOnTheScreen();
  expect(screen.getByText('Om 2 dagar')).toBeOnTheScreen();
  expect(screen.getByText('Temadag')).toBeOnTheScreen();
  expect(screen.getByLabelText('12 dagar utan evenemang')).toBeOnTheScreen();
  expect(screen.getByText('Inga fler evenemang just nu')).toBeOnTheScreen();
  expect(calls).toEqual([{ startIndex: 0, endIndex: 25, today: '2026-12-29' }]);
});

test('a one-day event today shows its description at once, and no bar or day count', async () => {
  setDate(new Date(2026, 11, 31, 23, 59));
  mockUpcoming([newYearsEve]);
  await open();
  expect(await screen.findByText('Torsdag 31 december')).toBeOnTheScreen();
  expect(title()).toHaveTextContent('Idag');
  expect(screen.getByText('Årets sista dag.')).toBeOnTheScreen();
  expect(screen.queryByText(/Dag 1 av 1/)).toBeNull();
});

test('nothing ongoing: the next event gets the block', async () => {
  mockUpcoming([knut, jazz]);
  await open();
  expect(await screen.findByText('Onsdag 13 januari')).toBeOnTheScreen();
  expect(title()).toHaveTextContent('Kommande');
  expect(screen.getByText('Om 15 dagar')).toBeOnTheScreen();
  expect(screen.getByText('30 jan–3 feb, Musik')).toBeOnTheScreen();
});

test('rows stay open when another is opened', async () => {
  mockUpcoming([goat, { ...newYearsEve }, jazz]);
  await open();
  const eve = await screen.findByRole('button', { name: /Nyårsafton/ });
  expect(eve).toBeCollapsed();
  expect(eve).toHaveAccessibleName('Torsdag 31 december, Nyårsafton, Om 2 dagar');

  await fireEvent.press(eve);
  await fireEvent.press(screen.getByRole('button', { name: /Jazzveckan/ }));
  // The next event has its time left on the row already, so it isn't repeated.
  expect(screen.getAllByText(/Om 2 dagar/)).toHaveLength(1);
  expect(screen.getByText('Om 32 dagar')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: /Nyårsafton/ })).toBeExpanded();

  await fireEvent.press(screen.getByRole('button', { name: /Nyårsafton/ }));
  expect(screen.getByRole('button', { name: /Nyårsafton/ })).toBeCollapsed();
  expect(screen.getByRole('button', { name: /Jazzveckan/ })).toBeExpanded();
});

test('without categories every row is green and has no category name', async () => {
  mockUpcoming([goat, { ...jazz, category: 'teater' }]);
  await open();
  await screen.findByText('Om 32 dagar, 30 jan–3 feb');
  const { ovrigt } = lightColors.category;
  expect(screen.getByRole('button', { name: /Gävlebocken/ }).parent).toHaveStyle({
    backgroundColor: ovrigt.strong,
  });
  expect(screen.getByRole('button', { name: /Jazzveckan/ }).parent).toHaveStyle({
    backgroundColor: ovrigt.next,
  });
  expect(screen.queryByText(/teater/)).toBeNull();
});

test('an answer without events', async () => {
  mockUpcoming([]);
  await open();
  expect(await screen.findByText('Inga fler evenemang just nu')).toBeOnTheScreen();
  expect(title()).toHaveTextContent('Kommande');
});

test('the first fetch fails, and works when tried again', async () => {
  mockOffline();
  await open();
  expect(await screen.findByText('Det gick inte att hämta evenemangen')).toBeOnTheScreen();
  mockUpcoming([goat]);
  await fireEvent.press(screen.getByRole('button', { name: 'Försök igen' }));
  expect(await screen.findByText('Gävlebocken')).toBeOnTheScreen();
});
