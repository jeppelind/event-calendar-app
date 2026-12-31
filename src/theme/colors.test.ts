import { darkColors, lightColors, trackOpacity, type Colors } from './colors';
import { mix } from './mix';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** `top` drawn over `under` at the given opacity. */
const blend = (top: string, under: string, opacity: number) =>
  [1, 3, 5].reduce((hex, start) => {
    const [a, b] = [top, under].map((colour) => parseInt(colour.slice(start, start + 2), 16));
    return hex + Math.round(a * opacity + b * (1 - opacity)).toString(16).padStart(2, '0');
  }, '#');

const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

describe.each<[string, Colors]>([
  ['light', lightColors],
  ['dark', darkColors],
])('%s colours', (_, colors) => {
  // Spec 11: at least 4.5:1 for text. Spec 4.4 promises 5.3:1 for the pairs in its tables.
  test('text is readable on every surface', () => {
    [colors.background, colors.selected, colors.quiet, colors.sheet].forEach((surface) => {
      expect(contrast(colors.text, surface)).toBeGreaterThanOrEqual(5.3);
    });
    expect(contrast(colors.textMuted, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.onOngoingButton, colors.ongoingButton)).toBeGreaterThanOrEqual(5.3);
  });

  test.each(Object.entries(colors.category))('%s', (_key, category) => {
    expect(contrast(colors.text, category.row)).toBeGreaterThanOrEqual(5.3);
    expect(contrast(colors.text, category.next)).toBeGreaterThanOrEqual(5.3);
    expect(contrast(category.onStrong, category.strong)).toBeGreaterThanOrEqual(5.3);
    // Dots need 3:1 against the background, with the ring where there is one.
    expect(contrast(category.dotRing ?? category.dot, colors.background)).toBeGreaterThanOrEqual(3);
    // The end of a progress bar is seen against the rest of its track.
    const track = blend(category.onStrong, category.strong, trackOpacity);
    expect(contrast(category.bar ?? category.next, track)).toBeGreaterThanOrEqual(3);
    expect(contrast(category.barStripe ?? category.row, track)).toBeGreaterThanOrEqual(3);
  });
});

test('a mixed colour looks like the first one at that opacity', () => {
  expect(mix('#000000', '#ffffff', 0.4)).toBe('#999999');
  expect(mix('#ffd02b', '#123456', 1)).toBe('#ffd02b');
});
