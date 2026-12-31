import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { jsonStorage } from './storage';

export const appearances = ['system', 'light', 'dark'] as const;
export type Appearance = (typeof appearances)[number];

type Choices = {
  appearance: Appearance;
  /** `system`, or the code of a language the app has. */
  language: string;
};

type Settings = Choices & {
  setAppearance: (appearance: Appearance) => void;
  setLanguage: (language: string) => void;
};

const isAppearance = (value: unknown): value is Appearance =>
  appearances.some((appearance) => appearance === value);

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      appearance: 'system',
      language: 'system',
      setAppearance: (appearance) => set({ appearance }),
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'settings',
      storage: jsonStorage<Choices>(),
      partialize: ({ appearance, language }) => ({ appearance, language }),
      merge: (saved, current) => {
        const { appearance, language } = (saved ?? {}) as Partial<Choices>;
        return {
          ...current,
          ...(isAppearance(appearance) ? { appearance } : null),
          ...(typeof language === 'string' ? { language } : null),
        };
      },
    },
  ),
);
