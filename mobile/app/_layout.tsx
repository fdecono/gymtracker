import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import { initDatabase } from '@/lib/database';
import { SplashScreen as CustomSplashScreen } from '@/components/SplashScreen';
import { seedExercises, seedWorkoutRoutines } from '@/lib/seed-data';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [showCustomSplash, setShowCustomSplash] = useState(true);
  const [appReady, setAppReady] = useState(false);

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      // Initialize database
      try {
        initDatabase();
        // Seed exercise library if empty
        seedExercises();
        // Seed workout routines if empty
        seedWorkoutRoutines();
      } catch (err) {
        console.error('Failed to initialize database:', err);
      }

      // Hide the default Expo splash screen
      SplashScreen.hideAsync();

      // Mark app as ready
      setAppReady(true);
    }
  }, [loaded]);

  const handleSplashComplete = () => {
    setShowCustomSplash(false);
  };

  if (!loaded) {
    return null;
  }

  // Show custom splash screen during app initialization
  if (showCustomSplash) {
    return <CustomSplashScreen onAnimationComplete={handleSplashComplete} />;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        <Stack.Screen
          name="exercise-form"
          options={{ presentation: 'modal', title: 'Exercise' }}
        />
        <Stack.Screen
          name="exercise-picker"
          options={{ presentation: 'modal', title: 'Select Exercise' }}
        />
        <Stack.Screen
          name="plan-builder"
          options={{ presentation: 'modal', title: 'New Plan' }}
        />
        <Stack.Screen
          name="plan-preview"
          options={{ presentation: 'modal', title: 'Plan Preview' }}
        />
        <Stack.Screen
          name="prescription-editor"
          options={{ presentation: 'modal', title: 'Configure Exercise' }}
        />
        <Stack.Screen
          name="active-session"
          options={{ presentation: 'fullScreenModal', headerShown: false }}
        />
        <Stack.Screen
          name="session-summary"
          options={{ presentation: 'modal', headerShown: false }}
        />
        <Stack.Screen
          name="session-detail"
          options={{ presentation: 'modal', headerShown: false }}
        />
        <Stack.Screen
          name="exercise-detail"
          options={{ presentation: 'modal', headerShown: false }}
        />
      </Stack>
    </ThemeProvider>
  );
}
