import type { TextStyle } from 'react-native';

import { typography, type TypographyKey } from './typography';

// How wide the letters of the bold font are, as a share of the font size. Rounded up in each group,
// so that a word never turns out wider than expected.
const widths: [RegExp, number][] = [
  [/[ijlI.,:!'’]/, 0.31],
  [/[frtJ1()/-]/, 0.49],
  [/[aceksvyzåäé]/, 0.58],
  [/[mM]/, 0.95],
  [/W/, 1.09],
  [/[w0A-ZÅÄÖ&]/, 0.82],
];
const otherWidth = 0.63;

const widthOf = (word: string) =>
  [...word].reduce(
    (sum, letter) => sum + (widths.find(([letters]) => letters.test(letter))?.[1] ?? otherWidth),
    0,
  );

/**
 * A smaller type size for a name with a word that is wider than the line, so that the word isn't
 * split. Undefined when every word fits. Never smaller than the names in the list, or than the text
 * itself is without larger text on the phone.
 */
export const fitWord = (
  variant: TypographyKey,
  name: string,
  width: number,
  fontScale: number,
): TextStyle | undefined => {
  const { fontSize = 0, lineHeight = 0, letterSpacing = 0 }: TextStyle = typography[variant];
  // A line can break after a hyphen.
  const words = name.match(/[^\s-]+-?/g) ?? [];
  const widest = Math.max(
    0,
    ...words.map((word) => widthOf(word) * fontSize + word.length * letterSpacing),
  );
  if (widest * fontScale <= width) return undefined;
  const smallest = Math.min((typography.eventName.fontSize ?? 0) / fontSize, 1 / Math.max(fontScale, 1));
  const scale = Math.max(width / (widest * fontScale), smallest);
  return {
    fontSize: fontSize * scale,
    lineHeight: lineHeight * scale,
    letterSpacing: letterSpacing * scale,
  };
};
