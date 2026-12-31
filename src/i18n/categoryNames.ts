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
