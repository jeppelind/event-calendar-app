import type { CategoryKey } from '@/domain/category';

// Spec 4.2 to 4.5. The only file in the app that holds colour values.

export type CategoryColors = {
  row: string;
  next: string;
  /** Today and ongoing events. */
  strong: string;
  onStrong: string;
  dot: string;
  /** Only where the dot needs a ring to stand out from the background. */
  dotRing?: string;
  /** The progress bar and its stripes, only where `next` and `row` don't stand out on `strong`. */
  bar?: string;
  barStripe?: string;
};

export type Colors = {
  background: string;
  text: string;
  textMuted: string;
  selected: string;
  quiet: string;
  emptyDot: string;
  filteredDay: string;
  fieldBorder: string;
  ongoingButton: string;
  onOngoingButton: string;
  sheet: string;
  category: Record<CategoryKey, CategoryColors>;
};

const ink = '#14181f';
const white = '#ffffff';

/** The part of a progress bar that is still to come, in the text colour (spec 5.2). */
export const trackOpacity = 0.15;

export const lightColors: Colors = {
  background: white,
  text: ink,
  textMuted: '#4b5563',
  selected: '#e4e9ee',
  quiet: '#eceff2',
  emptyDot: '#bcc4ce',
  filteredDay: '#7d8896',
  fieldBorder: '#7d8896',
  ongoingButton: '#c9ecd0',
  onOngoingButton: '#0f4423',
  sheet: white,
  category: {
    ovrigt: { row: '#c9ecd0', next: '#a0dcae', strong: '#0f4423', onStrong: white, dot: '#0f4423' },
    musik: { row: '#f0dbf7', next: '#e0b6ee', strong: '#4d145f', onStrong: white, dot: '#a24bbd' },
    sport: {
      row: '#fff0b3',
      next: '#ffe27a',
      strong: '#ffd02b',
      onStrong: ink,
      dot: '#ffd02b',
      dotRing: '#6b5200',
      bar: '#6b5200',
      barStripe: '#463600',
    },
    noje: { row: '#fddfe2', next: '#f9b9c0', strong: '#701020', onStrong: white, dot: '#d62f47' },
    temadag: { row: '#ffe3c9', next: '#ffc894', strong: '#6b2800', onStrong: white, dot: '#e06a00' },
    arsdag: { row: '#dbe7fd', next: '#b5cffa', strong: '#12337a', onStrong: white, dot: '#2a5fc4' },
  },
};

export const darkColors: Colors = {
  background: '#12161c',
  text: white,
  textMuted: '#b4bdc9',
  selected: '#2a323d',
  quiet: '#262d37',
  emptyDot: '#4d5866',
  filteredDay: '#8b96a5',
  fieldBorder: '#8b96a5',
  ongoingButton: '#0f4423',
  onOngoingButton: white,
  sheet: '#1c222b',
  category: {
    ovrigt: { row: '#0f4423', next: '#2a7a42', strong: '#c9ecd0', onStrong: ink, dot: '#a8f0bb' },
    musik: { row: '#4d145f', next: '#86329f', strong: '#f0dbf7', onStrong: ink, dot: '#d68cf0' },
    sport: { row: '#463600', next: '#6b5200', strong: '#fff0b3', onStrong: ink, dot: '#ffd84a' },
    noje: { row: '#701020', next: '#b82235', strong: '#fddfe2', onStrong: ink, dot: '#ff7484' },
    temadag: { row: '#6b2800', next: '#a04304', strong: '#ffe3c9', onStrong: ink, dot: '#ff9a4d' },
    arsdag: { row: '#12337a', next: '#2a5fc4', strong: '#dbe7fd', onStrong: ink, dot: '#78abff' },
  },
};

/** Behind the share sheet. */
export const backdrop = 'rgba(10, 14, 20, 0.72)';

/** The share card, the same in light and dark (spec 7). Copied from the canvas. */
export const cardColors: Record<CategoryKey, { background: string; pattern: string }> = {
  ovrigt: { background: '#2a7a42', pattern: '#0f4423' },
  musik: { background: '#86329f', pattern: '#4d145f' },
  sport: { background: '#e3b000', pattern: '#ffd02b' },
  noje: { background: '#b82235', pattern: '#701020' },
  temadag: { background: '#a04304', pattern: '#6b2800' },
  arsdag: { background: '#2a5fc4', pattern: '#12337a' },
};
