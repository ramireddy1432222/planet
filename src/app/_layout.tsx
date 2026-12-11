import '../../global.css';

import { Sora_800ExtraBold, useFonts } from '@expo-google-fonts/sora';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { Provider } from 'react-redux';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { DEFAULT_LOV_LISTS } from '@/constants/lovDefaults';
import { LovProvider } from '@/context/LovContext';
import { store } from '@/store/store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({ Sora_800ExtraBold });

  // Keep the native splash screen up until the fonts are ready (or failed to load).
  if (!fontsLoaded && !fontError) return null;

  return (
    <Provider store={store}>
      <LovProvider lists={DEFAULT_LOV_LISTS}>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AnimatedSplashOverlay />
          <Stack screenOptions={{ headerShown: false }} />
        </ThemeProvider>
      </LovProvider>
    </Provider>
  );
}
