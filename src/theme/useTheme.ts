import { useColorScheme } from 'react-native';

import { useSettings } from '@/data/settings';

import { darkColors, lightColors, type Colors } from './colors';

export type Theme = { dark: boolean; colors: Colors };

const light: Theme = { dark: false, colors: lightColors };
const dark: Theme = { dark: true, colors: darkColors };

/** The choice in Inställningar, or the phone's own when the choice is "Som telefonen". */
export const useTheme = (): Theme => {
  const appearance = useSettings((state) => state.appearance);
  const phone = useColorScheme();
  const scheme = appearance === 'system' ? phone : appearance;
  return scheme === 'dark' ? dark : light;
};
