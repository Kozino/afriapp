import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { confirm } from '@/components/feedback/dialogStore';
import { Avatar, PinPad } from '@/components/ui';
import { config } from '@/constants/config';
import { useBiometrics } from '@/hooks/useBiometrics';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';

const MAX_ATTEMPTS = 5;

/** Full-screen app lock shown on cold start and after inactivity. */
export default function LockScreen() {
  const profile = useAppStore((s) => s.profile);
  const biometricsEnabled = useAppStore((s) => !!s.security?.biometricsEnabled);
  const unlockWithPin = useAppStore((s) => s.unlockWithPin);
  const unlock = useAppStore((s) => s.unlock);
  const logout = useAppStore((s) => s.logout);
  const bio = useBiometrics();
  const [pin, setPin] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState(false);

  const tryBio = async () => {
    if (await bio.authenticate('Unlock AfriSend')) unlock();
  };

  useEffect(() => {
    if (biometricsEnabled && bio.available) void tryBio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bio.available, biometricsEnabled]);

  const check = async (value: string) => {
    if (await unlockWithPin(value)) return;
    const n = attempts + 1;
    setAttempts(n);
    setError(true);
    setPin('');
    if (n >= MAX_ATTEMPTS) logout();
  };

  const firstName = profile?.fullName.split(' ')[0] ?? '';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.top}>
        <Avatar name={profile?.fullName ?? 'A'} uri={profile?.avatarUri} size={64} />
        <Text style={styles.title}>Welcome back{firstName ? `, ${firstName}` : ''}</Text>
        <Text style={styles.subtitle}>
          {error ? `Incorrect PIN · ${MAX_ATTEMPTS - attempts} attempts left` : 'Enter your 6-digit PIN to unlock'}
        </Text>
      </View>
      <PinPad
        value={pin}
        onChange={(v) => {
          setError(false);
          setPin(v);
        }}
        error={error}
        onComplete={check}
        leftAction={biometricsEnabled && bio.available ? { icon: 'finger-print', label: `Unlock with ${bio.label}`, onPress: tryBio } : undefined}
      />
      <View style={styles.bottom}>
        {config.isDemo ? <Text style={styles.demo}>Demo account PIN: {config.demoAccount.pin}</Text> : null}
        <Pressable
          onPress={() =>
            confirm({
              title: 'Sign out?',
              message: 'You will need your email, password and a one-time code to sign back in.',
              confirmLabel: 'Sign out',
              destructive: true,
              onConfirm: logout,
            })
          }
          hitSlop={8}
        >
          <Text style={styles.link}>Forgot PIN? Sign out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface, justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.xxl },
  top: { alignItems: 'center', marginTop: spacing.xxl, gap: spacing.sm },
  title: { fontSize: font.xl, fontWeight: '800', color: colors.textStrong, marginTop: spacing.md },
  subtitle: { fontSize: font.md, color: colors.textMuted },
  bottom: { alignItems: 'center', gap: spacing.md },
  demo: { color: colors.warning, fontWeight: '700', fontSize: font.sm },
  link: { color: colors.primary, fontWeight: '800', fontSize: font.md },
});
