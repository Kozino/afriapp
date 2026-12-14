import { Redirect, Tabs } from 'expo-router';
import { Platform, StyleSheet, useWindowDimensions, View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors } from '@/theme';

/** Each tab has its own colour when active, so the bar is not one-tone. */
const TAB_COLORS = {
  home: { fg: colors.primary, bg: colors.primarySoft },
  recipients: { fg: colors.orange, bg: colors.orangeSoft },
  wallet: { fg: colors.blue, bg: colors.blueSoft },
  activity: { fg: colors.violet, bg: colors.violetSoft },
  profile: { fg: colors.pink, bg: colors.pinkSoft },
} as const;

type TabName = keyof typeof TAB_COLORS;

function tabIcon(tab: TabName, active: IconName, inactive: IconName, compact: boolean) {
  return function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
    return (
      <View style={[styles.pill, compact && styles.pillCompact, focused && { backgroundColor: TAB_COLORS[tab].bg }]}>
        <Icon name={focused ? active : inactive} size={compact ? 20 : 22} color={color as string} strokeWidth={1.9} />
      </View>
    );
  };
}

export default function TabsLayout() {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const needsPin = useAppStore((s) => s.isSignedIn && !s.security?.pinHash);
  // New accounts must create a transaction PIN before using the app.
  if (needsPin) return <Redirect href={{ pathname: '/setup-pin', params: { next: 'kyc' } }} />;

  // Explicit sizes so icons and labels are never clipped: content area is fixed,
  // and the system's bottom inset (Android gesture / 3-button bar, iPhone home
  // indicator) is added below it. Small phones get narrower icon pills and smaller labels.
  const compact = width < 360;
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'web' ? 0 : 8);
  const contentHeight = 66;

  const options = (tab: TabName, title: string, active: IconName, inactive: IconName) => ({
    title,
    tabBarActiveTintColor: TAB_COLORS[tab].fg,
    tabBarIcon: tabIcon(tab, active, inactive, compact),
  });

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarHideOnKeyboard: true,
        tabBarAllowFontScaling: false,
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontSize: compact ? 10 : 11, fontWeight: '700', marginTop: 2 },
        tabBarItemStyle: { paddingTop: 6, paddingBottom: 6 },
        tabBarIconStyle: { width: compact ? 44 : 52, height: compact ? 28 : 30 },
        tabBarStyle: {
          height: contentHeight + bottomInset,
          paddingTop: 0,
          paddingBottom: bottomInset,
          backgroundColor: colors.surface,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
          elevation: 12,
          shadowColor: '#0F172A',
          shadowOpacity: 0.06,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -4 },
        },
      }}
    >
      <Tabs.Screen name="home" options={options('home', t('home'), 'home', 'home-outline')} />
      <Tabs.Screen name="recipients" options={options('recipients', t('send'), 'paper-plane', 'paper-plane-outline')} />
      <Tabs.Screen name="wallet" options={options('wallet', t('wallet'), 'wallet', 'wallet-outline')} />
      <Tabs.Screen name="activity" options={options('activity', t('tabActivity'), 'receipt', 'receipt-outline')} />
      <Tabs.Screen name="profile" options={options('profile', t('profile'), 'person', 'person-outline')} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  pill: { width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  pillCompact: { width: 44, height: 28, borderRadius: 14 },
});
