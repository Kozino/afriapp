import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { Platform, type ColorValue } from 'react-native';

import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors } from '@/theme';

type IconName = keyof typeof Ionicons.glyphMap;

const icon = (active: IconName, inactive: IconName) =>
  function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
    return <Ionicons name={focused ? active : inactive} size={22} color={color as string} />;
  };

export default function TabsLayout() {
  const { t } = useT();
  const needsPin = useAppStore((s) => s.isSignedIn && !s.security?.pinHash);
  // New accounts must create a transaction PIN before using the app.
  if (needsPin) return <Redirect href={{ pathname: '/setup-pin', params: { next: 'kyc' } }} />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarStyle: {
          borderTopColor: colors.borderSoft,
          backgroundColor: colors.surface,
          height: Platform.OS === 'web' ? 64 : undefined,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen name="home" options={{ title: t('home'), tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="recipients" options={{ title: t('send'), tabBarIcon: icon('paper-plane', 'paper-plane-outline') }} />
      <Tabs.Screen name="wallet" options={{ title: t('wallet'), tabBarIcon: icon('wallet', 'wallet-outline') }} />
      <Tabs.Screen name="activity" options={{ title: t('tabActivity'), tabBarIcon: icon('receipt', 'receipt-outline') }} />
      <Tabs.Screen name="profile" options={{ title: t('profile'), tabBarIcon: icon('person', 'person-outline') }} />
    </Tabs>
  );
}
