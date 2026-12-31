import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Calendar from 'expo-calendar/legacy';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { AccessibilityInfo, Linking } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import type { CalendarEvent } from '@/domain/event';
import { EventBlock } from '@/features/event/EventBlock';
import { EventRow } from '@/features/event/EventRow';
import i18n from '@/i18n';
import { testEvent } from '@/testing/testEvent';

jest.mock('expo-calendar/legacy');
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(async () => {}) }));
jest.mock('react-native-view-shot', () => ({ captureRef: jest.fn(async () => 'file:///card.png') }));
const calendar = jest.mocked(Calendar);

const today = '2026-12-29';
const Row = ({ event }: { event: CalendarEvent }) => {
  const [open, setOpen] = useState(true);
  return <EventRow event={event} today={today} open={open} onToggle={() => setOpen(!open)} />;
};
const show = (element: React.ReactElement) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, bottom: 0, left: 0, right: 0 },
      }}
    >
      {element}
    </SafeAreaProvider>,
  );
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

beforeEach(async () => {
  jest.clearAllMocks();
  calendar.requestCalendarPermissionsAsync.mockResolvedValue({ granted: true } as never);
  calendar.getDefaultCalendarAsync.mockResolvedValue({ id: 'default' } as never);
  calendar.createEventAsync.mockResolvedValue('42');
  calendar.getCalendarPermissionsAsync.mockResolvedValue({ granted: true } as never);
  calendar.getEventAsync.mockResolvedValue({ id: '42' } as never);
  await act(() => i18n.changeLanguage('sv'));
});

test('saving changes the button and the row, and is read out', async () => {
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  await show(<Row event={testEvent('Pi-dagen', '2027-03-14')} />);
  expect(calendar.requestCalendarPermissionsAsync).not.toHaveBeenCalled();

  await press('Spara i kalender');
  expect(await screen.findByRole('button', { name: 'Visa i kalender' })).toBeOnTheScreen();
  expect(announce).toHaveBeenCalledWith('Sparad i kalendern');
  expect(
    screen.getByRole('button', { name: 'Söndag 14 mars, Pi-dagen, Sparad i kalendern' }),
  ).toBeOnTheScreen();
});

test('no access: the message shows only after trying', async () => {
  calendar.requestCalendarPermissionsAsync.mockResolvedValue({ granted: false } as never);
  await show(<Row event={testEvent('Våffeldagen', '2027-03-25')} />);
  expect(screen.queryByText(/inte tillgång till din kalender/)).toBeNull();

  await press('Spara i kalender');
  expect(await screen.findByText(/inte tillgång till din kalender/)).toBeOnTheScreen();
  expect(screen.getByRole('link', { name: 'Öppna inställningar' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Spara i kalender' })).toBeEnabled();
});

test('the calendar doesn’t take the event', async () => {
  calendar.createEventAsync.mockRejectedValue(new Error('full'));
  await show(<Row event={testEvent('Lucia', '2027-12-13')} />);
  await press('Spara i kalender');
  expect(await screen.findByText('Det gick inte att spara i kalendern.')).toBeOnTheScreen();
});

test('the calendar app doesn’t open', async () => {
  jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('no app'));
  await show(<Row event={testEvent('Halloween', '2027-10-31')} />);
  await press('Spara i kalender');
  await screen.findByRole('button', { name: 'Visa i kalender' });
  await press('Visa i kalender');
  expect(await screen.findByText('Det gick inte att öppna kalendern.')).toBeOnTheScreen();
});

test('an open block has the buttons too', async () => {
  const event = testEvent('Gävlebocken', '2026-11-29', '2027-01-02');
  await show(<EventBlock event={event} today={today} open onToggle={() => {}} />);
  expect(screen.getByRole('button', { name: 'Spara i kalender' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Dela' })).toBeOnTheScreen();
});

describe('the share sheet', () => {
  const jazz = {
    ...testEvent('Jazzveckan', '2026-12-30', '2027-01-02', 'musik'),
    description: 'Jazz i hela stan.',
  };
  const heading = () => screen.queryByRole('header', { name: 'Dela dagen' });

  test('shares the card as an image', async () => {
    await show(<Row event={jazz} />);
    await press('Dela');
    expect(heading()).toBeOnTheScreen();
    expect(screen.getByText('30 december till 2 januari 2027')).toBeOnTheScreen();

    await press('Dela kortet');
    await waitFor(() => expect(heading()).toBeNull());
    expect(Sharing.shareAsync).toHaveBeenCalledWith(
      'file:///card.png',
      expect.objectContaining({ mimeType: 'image/png' }),
    );
  });

  test('copies the event as text, and says so', async () => {
    await show(<Row event={jazz} />);
    await press('Dela');
    await press('Kopiera som text');
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith(
      'Jazzveckan\n30 december till 2 januari 2027\nJazz i hela stan.',
    );
    expect(await screen.findByText('Kopierat')).toBeOnTheScreen();
  });

  test('stays open when sharing fails, and closes with the cross or a tap outside', async () => {
    jest.mocked(Sharing.shareAsync).mockRejectedValueOnce(new Error('no app'));
    await show(<Row event={jazz} />);
    await press('Dela');
    await press('Dela kortet');
    expect(await screen.findByText('Det gick inte att dela kortet.')).toBeOnTheScreen();

    await press('Stäng');
    expect(heading()).toBeNull();
    await press('Dela');
    await fireEvent.press(screen.getByTestId('outside', { includeHiddenElements: true }));
    expect(heading()).toBeNull();
  });
});
