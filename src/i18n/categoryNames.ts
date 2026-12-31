import type { CategoryKey } from '@/domain/category';

/** Övrigt has no name on a row (spec 10.1). */
export const categoryNames = {
  musik: 'cat_music',
  sport: 'cat_sport',
  noje: 'cat_entertainment',
  temadag: 'cat_theme_day',
  arsdag: 'cat_anniversary',
  ovrigt: undefined,
} as const satisfies Record<CategoryKey, string | undefined>;

/** On the filters in Året. */
export const categoryPluralNames = {
  musik: 'cat_music_plural',
  sport: 'cat_sport_plural',
  noje: 'cat_entertainment_plural',
  temadag: 'cat_theme_day_plural',
  arsdag: 'cat_anniversary_plural',
  ovrigt: 'cat_other_plural',
} as const satisfies Record<CategoryKey, string>;
