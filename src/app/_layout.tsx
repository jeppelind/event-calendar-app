import '@/i18n';

import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans/400Regular';
import { InstrumentSans_500Medium } from '@expo-google-fonts/instrument-sans/500Medium';
import { InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans/600SemiBold';
import { InstrumentSans_700Bold } from '@expo-google-fonts/instrument-sans/700Bold';
import { useFonts } from 'expo-font';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { useCalendarCheck } from '@/data/calendar';
import { queryClient } from '@/data/queryClient';
import { useIsEditor } from '@/data/session';
import { useAppLanguage } from '@/i18n/useAppLanguage';
import { useTheme } from '@/theme/useTheme';

SplashScreen.preventAutoHideAsync();

const RootLayout = () => {
  const { dark, colors } = useTheme();
  const [loaded, failed] = useFonts({
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    InstrumentSans_700Bold,
  });
  // Without the font the app is still usable in the phone's own.
  const ready = loaded || failed !== null;
  useAppLanguage();
  useCalendarCheck();
  const isEditor = useIsEditor();

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="sign-in" />
        <Stack.Protected guard={isEditor}>
          <Stack.Screen name="new" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="edit/[id]" options={{ animation: 'slide_from_bottom' }} />
        </Stack.Protected>
      </Stack>
    </QueryClientProvider>
  );
};

export default RootLayout;
