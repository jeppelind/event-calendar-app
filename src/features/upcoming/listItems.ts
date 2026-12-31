import type { CalendarEvent } from '@/domain/event';
import type { Timeline } from '@/domain/timeline';

type Month = { year: number; month: number };

export type ListItem = { key: string } & (
  | { type: 'block'; event: CalendarEvent }
  | { type: 'month'; year: number; month: number; showYear: boolean }
  | { type: 'event'; event: CalendarEvent; isNext: boolean }
  | { type: 'empty'; dates: number[] }
) & {
    /** The month in the header while this is the first item on screen, if any (spec 5.1). */
    headerMonth?: Month;
  };

export const toListItems = ({ blocks, months }: Timeline): ListItem[] => [
  ...blocks.map((event) => ({ key: `block-${event.id}`, type: 'block' as const, event })),
  ...months.flatMap(({ year, month, showYear, items }, index): ListItem[] => {
    const id = `${year}-${month}`;
    const headerMonth = { year, month };
    return [
      {
        key: id,
        type: 'month',
        year,
        month,
        showYear,
        // While a heading is still visible, the header keeps the month before it.
        headerMonth: index > 0 ? months[index - 1] : undefined,
      },
      ...items.map((item): ListItem =>
        item.type === 'event'
          ? { ...item, key: item.event.id, headerMonth }
          : { ...item, key: `${id}-${item.dates[0]}`, headerMonth },
      ),
    ];
  }),
];
