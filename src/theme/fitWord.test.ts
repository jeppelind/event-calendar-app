import { fitWord } from './fitWord';
import { typography } from './typography';

const line = 350;
const size = (name: string, width = line, fontScale = 1) =>
  fitWord('todayName', name, width, fontScale)?.fontSize ?? typography.todayName.fontSize!;

test('a name whose words fit keeps its size, however many words it has', () => {
  expect(fitWord('todayName', 'Konsert', line, 1)).toBeUndefined();
  expect(fitWord('todayName', 'Alla hjärtans konsert i parken med många band', line, 1)).toBeUndefined();
});

test('a word wider than the line makes the name smaller', () => {
  expect(size('Pizzabagarnas heliga dag')).toBeLessThan(50);
  expect(size('Orienteringstävlingen')).toBeLessThan(size('Pizzabagarnas heliga dag'));
  const { fontSize, lineHeight, letterSpacing } = fitWord('todayName', 'Orienteringstävlingen', line, 1)!;
  expect(Number(lineHeight) / fontSize!).toBeCloseTo(1.04);
  expect(Number(letterSpacing) / fontSize!).toBeCloseTo(-0.03);
});

test('a narrower phone and larger text both count', () => {
  expect(size('Vinterpromenaden', 320)).toBeLessThan(size('Vinterpromenaden', 350));
  expect(size('Konsert', line, 2)).toBeLessThan(50);
});

test('a line can break after a hyphen', () => {
  expect(size('Jazz-konsert')).toBe(50);
});

test('it is never smaller than the names in the list', () => {
  expect(size('Kommunfullmäktigesammanträdesdagarna', line, 2)).toBe(19);
});

test('with larger text, small texts can go back to their normal size but not below it', () => {
  const row = (name: string) => fitWord('eventName', name, 200, 2)?.fontSize;
  expect(row('Konsert')).toBeUndefined();
  expect(row('Robotdagarna')).toBeLessThan(19);
  expect(row('Robotdagarna')).toBeGreaterThan(9.5);
  expect(row('Orienteringstävlingarna i skogen')).toBe(9.5);
  expect(fitWord('eventName', 'Orienteringstävlingarna', 100, 1)?.fontSize).toBe(19);
});
