/** The keys the API sends. A new one needs an app update with its name and colours (spec 10.1). */
export const apiCategories = ['musik', 'sport', 'noje', 'temadag', 'arsdag'] as const;

/** `ovrigt` stands for no category, and for one the app doesn't know. */
export type CategoryKey = (typeof apiCategories)[number] | 'ovrigt';

/** In the order of the filters in Året. */
export const categories: readonly CategoryKey[] = [...apiCategories, 'ovrigt'];

export const categoryOf = (event: { category?: string | null }): CategoryKey =>
  apiCategories.find((key) => key === event.category) ?? 'ovrigt';

/** Names and filters show only when at least one event has a category (spec 10.1). */
export const hasCategories = (events: readonly { category?: string | null }[]) =>
  events.some((event) => categoryOf(event) !== 'ovrigt');
