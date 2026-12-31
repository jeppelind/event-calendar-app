import type { CategoryKey } from '@/domain/category';
import type { DayMark } from '@/domain/year';
import type { Colors } from '@/theme/colors';
import { mix } from '@/theme/mix';

// Spec 6.3. One path per colour, because a year has 365 days and each drawn part costs time.

export type Shape = { color: string; path: string };

/** Room for the ring around today on the first and last day of a month. */
export const sideRoom = 8;
export const markHeight = 28;

const size = 16;
const middle = markHeight / 2;
const ringWidth = 2.5;
const dotRingWidth = 1.5;
const pastOpacity = 0.4;

type Box = { x: number; y: number; width: number; height: number; start: number; end: number };

/** A box that is rounded by `start` and `end` on its two sides. A circle is rounded all the way. */
const pathOf = ({ x, y, width, height, start, end }: Box, upperHalf = false) => {
  const right = x + width;
  const bottom = upperHalf ? y + height / 2 : y + height;
  const corner = (radius: number, dx: number, dy: number) =>
    radius > 0 ? `a${radius} ${radius} 0 0 1 ${dx * radius} ${dy * radius}` : '';
  const upper = `M${x + start} ${y}H${right - end}${corner(end, 1, 1)}`;
  return upperHalf
    ? `${upper}V${bottom}H${x}V${y + start}${corner(start, 1, -1)}Z`
    : `${upper}V${bottom - end}${corner(end, -1, 1)}H${x + start}${corner(start, -1, -1)}V${y + start}${corner(start, 1, -1)}Z`;
};

const circle = (center: number, diameter: number): Box => ({
  x: center - diameter / 2,
  y: middle - diameter / 2,
  width: diameter,
  height: diameter,
  start: diameter / 2,
  end: diameter / 2,
});

const grow = ({ x, y, width, height, start, end }: Box, by: number): Box => ({
  x: x - by,
  y: y - by,
  width: width + 2 * by,
  height: height + 2 * by,
  start: start + by,
  end: end + by,
});

/** Room for the ring on Sport, but not where a bar goes on into the next day. */
const inside = ({ x, y, width, height, start, end }: Box): Box => {
  const atStart = start > 0 ? dotRingWidth : 0;
  const atEnd = end > 0 ? dotRingWidth : 0;
  return {
    x: x + atStart,
    y: y + dotRingWidth,
    width: width - atStart - atEnd,
    height: height - 2 * dotRingWidth,
    start: Math.max(0, start - dotRingWidth),
    end: Math.max(0, end - dotRingWidth),
  };
};

/** `step` is the width of a day, and `background` the colour behind the month. */
export const monthShapes = (
  days: readonly DayMark[],
  step: number,
  colors: Colors,
  background: string,
): Shape[] => {
  const empty: Shape[] = [];
  const marks: Shape[] = [];
  const today: Shape[] = [];

  days.forEach((day, index) => {
    const left = sideRoom + index * step;
    const center = left + step / 2;
    const shade = (color: string) => (day.isPast ? mix(color, background, pastOpacity) : color);
    const dotColor = (category: CategoryKey) => shade(colors.category[category].dot);

    if (day.shape === 'nothing' || day.shape === 'hidden') {
      if (day.isToday) {
        const ring = circle(center, 14);
        today.push(
          { color: colors.text, path: pathOf(ring) },
          { color: background, path: pathOf(grow(ring, -ringWidth)) },
        );
      } else {
        const color = shade(day.shape === 'hidden' ? colors.filteredDay : colors.emptyDot);
        empty.push({ color, path: pathOf(circle(center, 5)) });
      }
      return;
    }

    const isBar = day.shape === 'bar';
    const radius = Math.min(size / 2, step);
    const box: Box = isBar
      ? {
          x: left,
          y: middle - size / 2,
          width: step,
          height: size,
          start: day.isToday ? step / 2 : day.starts ? radius : 0,
          end: day.isToday ? step / 2 : day.ends ? radius : 0,
        }
      : circle(center, size);
    const target = day.isToday ? today : marks;

    if (day.isToday) {
      target.push(
        { color: colors.text, path: pathOf(grow(box, 2 + ringWidth)) },
        { color: background, path: pathOf(grow(box, 2)) },
      );
    } else if (!isBar) {
      target.push({ color: background, path: pathOf(grow(box, 1.5)) });
    }

    // The second colour fills the box, and the first then covers its upper half.
    const fill = (category: CategoryKey, upperHalf: boolean) => {
      const ring = colors.category[category].dotRing;
      const hasRing = ring !== undefined && !day.isToday;
      if (hasRing) target.push({ color: shade(ring), path: pathOf(box, upperHalf) });
      target.push({
        color: dotColor(category),
        path: pathOf(hasRing ? inside(box) : box, upperHalf),
      });
    };
    const [first, second] = day.colors;
    if (second) fill(second, false);
    fill(first, second !== undefined);
    if (day.dotOnBar) {
      target.push(
        { color: background, path: pathOf(circle(center, 9.2)) },
        { color: dotColor(day.dotOnBar), path: pathOf(circle(center, 7)) },
      );
    }
  });

  return mergeNeighbours([...empty, ...marks, ...today]);
};

const mergeNeighbours = (shapes: readonly Shape[]) =>
  shapes.reduce<Shape[]>((merged, { color, path }) => {
    const last = merged.at(-1);
    if (last?.color === color) last.path += path;
    else merged.push({ color, path });
    return merged;
  }, []);
