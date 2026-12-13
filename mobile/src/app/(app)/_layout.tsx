import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Everything behind sign-in. The tab bar is the anchor; other screens stack on top. */
export const unstable_settings = { anchor: '(tabs)' };

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="send/processing" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="send/success" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="fund/success" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="kyc/scan" options={{ animation: 'fade' }} />
    </Stack>
  );
}
