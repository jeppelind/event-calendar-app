import { buildYear } from '@/domain/year';
import { testEvent } from '@/testing/testEvent';
import { lightColors as colors } from '@/theme/colors';
import { mix } from '@/theme/mix';

import { monthShapes } from './monthShapes';

const background = colors.background;
const draw = (events: Parameters<typeof buildYear>[0], today = '2026-12-29') =>
  monthShapes(buildYear(events, 2027, today)[4].days, 10, colors, background);
const drawnIn = (shapes: ReturnType<typeof draw>, color: string) =>
  shapes.filter((shape) => shape.color === color).map(({ path }) => path);

test('a month without events is one drawing with a dot for each day', () => {
  const shapes = draw([]);
  expect(shapes).toHaveLength(1);
  expect(shapes[0].path.match(/M/g)).toHaveLength(31);
});

test('a bar has no gap or rounding between its days', () => {
  const [path] = drawnIn(draw([testEvent('Jazz', '2027-05-01', '2027-05-03', 'musik')]), colors.category.musik.dot);
  // 1 to 3 May: rounded at the start, straight in the middle, rounded at the end.
  expect(path).toBe(
    'M16 6H18V22H16a8 8 0 0 1 -8 -8V14a8 8 0 0 1 8 -8Z' +
      'M18 6H28V22H18V6Z' +
      'M28 6H30a8 8 0 0 1 8 8V14a8 8 0 0 1 -8 8H28V6Z',
  );
});

test('past days are 40 %, and never see-through', () => {
  const event = testEvent('Mors dag', '2027-05-02', '2027-05-02', 'temadag');
  const { dot } = colors.category.temadag;
  expect(drawnIn(draw([event]), dot)).toHaveLength(1);
  expect(drawnIn(draw([event], '2027-05-11'), dot)).toHaveLength(0);
  expect(drawnIn(draw([event], '2027-05-11'), mix(dot, background, 0.4))).toHaveLength(1);
});

test('yellow has its dark ring, and two categories are split', () => {
  const sport = testEvent('Match', '2027-05-02', '2027-05-02', 'sport');
  const music = testEvent('Konsert', '2027-05-02', '2027-05-02', 'musik');
  const { dot, dotRing } = colors.category.sport;
  expect(drawnIn(draw([sport]), dotRing!)).toHaveLength(1);
  const split = draw([sport, music]);
  expect(drawnIn(split, dot)).toHaveLength(1);
  expect(drawnIn(split, colors.category.musik.dot)).toHaveLength(1);
});
