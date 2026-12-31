import Storage from 'expo-sqlite/kv-store';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

// Read synchronously, so the first frame already has the right colours, language and events.
export const phoneStorage = {
  getItem: (key) => Storage.getItemSync(key),
  setItem: (key, value) => Storage.setItemSync(key, value),
  removeItem: (key) => {
    Storage.removeItemSync(key);
  },
} satisfies StateStorage;

export const jsonStorage = <T>() => createJSONStorage<T>(() => phoneStorage);
