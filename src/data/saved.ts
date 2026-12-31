import { phoneStorage } from './storage';

// Raise the number when the shape of what is saved changes. Older data is then not read.
const storageKey = (name: string) => `saved-1-${name}`;

/** What was last fetched, however long ago. */
export const readSaved = <T>(name: string): T | undefined => {
  try {
    return JSON.parse(phoneStorage.getItem(storageKey(name)) ?? 'null') ?? undefined;
  } catch {
    return undefined;
  }
};

export const save = (name: string, data: unknown) => {
  try {
    phoneStorage.setItem(storageKey(name), JSON.stringify(data));
  } catch {
    // The phone is out of space. What is on screen still works.
  }
};

/** Shows what is saved under the name at once, fetches, and saves the answer when there is one. */
export const savedAs = <T>(name: string) => ({
  meta: { savedAs: name },
  initialData: () => readSaved<T>(name),
  // Long ago, so it is always fetched again. Not 0, which makes a failed fetch forget its error
  // as soon as the next one starts.
  initialDataUpdatedAt: 1,
});
