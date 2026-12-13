import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FeedbackHost } from '@/components/feedback/FeedbackHost';
import { config } from '@/constants/config';
import LockScreen from '@/features/auth/LockScreen';
import { useRateAlertWatcher } from '@/hooks/useRateAlertWatcher';
import { useAppStore } from '@/store/appStore';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const hydrated = useAppStore((s) => s.hydrated);
  const isSignedIn = useAppStore((s) => s.isSignedIn);
  const locked = useAppStore((s) => s.locked);
  const lock = useAppStore((s) => s.lock);
  const backgroundedAt = useRef<number | null>(null);

  useRateAlertWatcher();

  useEffect(() => {
    if (hydrated) void SplashScreen.hideAsync();
  }, [hydrated]);

  // Auto-lock after the app has been in the background for a while.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' || state === 'inactive') backgroundedAt.current = Date.now();
      if (state === 'active' && backgroundedAt.current && Date.now() - backgroundedAt.current > config.autoLockMs) lock();
      if (state === 'active') backgroundedAt.current = null;
    });
    return () => sub.remove();
  }, [lock]);

  if (!hydrated) return null;

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <View style={styles.flex}>
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="index" />
            <Stack.Protected guard={!isSignedIn}>
              <Stack.Screen name="(auth)" />
            </Stack.Protected>
            <Stack.Protected guard={isSignedIn}>
              <Stack.Screen name="(app)" />
            </Stack.Protected>
            <Stack.Screen name="legal/[doc]" />
            <Stack.Screen name="about-demo" options={{ presentation: 'modal' }} />
            <Stack.Screen name="+not-found" />
          </Stack>
          {isSignedIn && locked ? (
            <View style={StyleSheet.absoluteFill}>
              <LockScreen />
            </View>
          ) : null}
          <FeedbackHost />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
