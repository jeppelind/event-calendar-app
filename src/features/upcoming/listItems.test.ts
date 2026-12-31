import { testEvent } from '@/testing/testEvent';
import { buildTimeline } from '@/domain/timeline';

import { toListItems } from './listItems';

test('the month in the header is never one whose heading is still visible', () => {
  const items = toListItems(
    buildTimeline(
      [testEvent('idag', '2026-12-29'), testEvent('nyår', '2026-12-31'), testEvent('jan', '2027-01-01')],
      '2026-12-29',
    ),
  );
  expect(items.map(({ type, headerMonth }) => [type, headerMonth?.month])).toEqual([
    ['block', undefined],
    ['month', undefined],
    ['empty', 12],
    ['event', 12],
    ['month', 12],
    ['event', 1],
  ]);
  expect(new Set(items.map(({ key }) => key)).size).toBe(items.length);
});
