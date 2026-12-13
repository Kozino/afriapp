import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { confirm, toast } from '@/components/feedback/dialogStore';
import { PinConfirmSheet } from '@/components/domain/PinConfirmSheet';
import { AppHeader, Card, Label, ListRow, Screen, ToggleRow } from '@/components/ui';
import { useBiometrics } from '@/hooks/useBiometrics';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { timeAgo } from '@/utils/format';
import { useState } from 'react';

export default function SecurityScreen() {
  const security = useAppStore((s) => s.security);
  const devices = useAppStore((s) => s.devices);
  const updateSecurity = useAppStore((s) => s.updateSecurity);
  const setFrozen = useAppStore((s) => s.setFrozen);
  const bio = useBiometrics();
  const [unfreezeOpen, setUnfreezeOpen] = useState(false);
  if (!security) return null;

  const score = [!!security.pinHash, security.twoFactorEnabled, security.biometricsEnabled].filter(Boolean).length;
  const strength = score >= 3 ? 'Strong' : score === 2 ? 'Good' : 'Weak';

  const toggleBiometrics = async (v: boolean) => {
    if (v) {
      if (!bio.available) {
        toast(Platform.OS === 'web' ? 'Biometrics are available in the mobile app' : 'Set up Face ID or fingerprint on your phone first', 'info');
        return;
      }
      if (!(await bio.authenticate('Enable biometric unlock'))) return;
    }
    updateSecurity({ biometricsEnabled: v });
  };

  const toggle2fa = (v: boolean) => {
    if (v) return updateSecurity({ twoFactorEnabled: true });
    confirm({
      title: 'Turn off two-step sign-in?',
      message: 'Anyone with your password could sign in to your account. We strongly recommend keeping it on.',
      confirmLabel: 'Turn off',
      destructive: true,
      onConfirm: () => updateSecurity({ twoFactorEnabled: false }),
    });
  };

  const freeze = () =>
    confirm({
      title: 'Freeze your account?',
      message: 'This immediately blocks all outgoing transfers and top-ups. Use it if your phone is lost or you notice activity you do not recognise.',
      confirmLabel: 'Freeze account',
      destructive: true,
      onConfirm: () => setFrozen(true),
    });

  const passwordAge = timeAgo(security.passwordChangedAt);

  return (
    <Screen header={<AppHeader title="Security & privacy" />}>
      <View style={styles.status}>
        <View style={styles.statusIcon}>
          <Ionicons name="shield-checkmark" size={26} color={colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.statusTitle}>Security level: {strength}</Text>
          <Text style={styles.statusText}>{score}/3 protections on. {score < 3 ? 'Turn on everything below for the best protection.' : 'Your account is well protected.'}</Text>
        </View>
      </View>

      {security.frozen ? (
        <Card style={styles.frozen}>
          <Ionicons name="snow" size={22} color={colors.info} />
          <View style={{ flex: 1 }}>
            <Text style={styles.frozenTitle}>Account frozen</Text>
            <Text style={styles.frozenText}>Transfers and top-ups are blocked.</Text>
          </View>
          <Text style={styles.link} onPress={() => setUnfreezeOpen(true)}>
            Unfreeze
          </Text>
        </Card>
      ) : null}

      <Label>Sign-in & approvals</Label>
      <Card style={styles.list}>
        <ListRow icon="keypad-outline" title="Transaction PIN" subtitle={security.pinHash ? 'Required for every transfer and to unlock the app' : 'Not set'} onPress={() => router.push({ pathname: '/setup-pin', params: security.pinHash ? { mode: 'change' } : {} })} />
        <ToggleRow icon="finger-print-outline" title={`${bio.label} unlock`} subtitle="Use biometrics instead of typing your PIN" value={security.biometricsEnabled} onValueChange={toggleBiometrics} />
        <ToggleRow icon="phone-portrait-outline" title="Two-step sign-in" subtitle="One-time code on every new sign-in" value={security.twoFactorEnabled} onValueChange={toggle2fa} />
        <ListRow icon="key-outline" title="Change password" subtitle={`Last changed ${passwordAge}`} onPress={() => router.push('/settings/change-password')} last />
      </Card>

      <Label>Privacy & sessions</Label>
      <Card style={styles.list}>
        <ToggleRow icon="eye-off-outline" title="Privacy mode" subtitle="Hide balances when the app opens" value={security.privacyMode} onValueChange={(v) => {
          updateSecurity({ privacyMode: v });
          if (v !== useAppStore.getState().hideBalance) useAppStore.getState().toggleHideBalance();
        }} />
        <ListRow icon="laptop-outline" title="Devices & sessions" subtitle={`${devices.length} active ${devices.length === 1 ? 'device' : 'devices'}`} onPress={() => router.push('/settings/devices')} last />
      </Card>

      <Label>Emergency</Label>
      <Card style={styles.list}>
        {!security.frozen ? <ListRow icon="snow-outline" title="Freeze account" subtitle="Instantly block outgoing money" danger onPress={freeze} /> : null}
        <ListRow icon="warning-outline" title="Report fraud or a scam" subtitle="Talk to us straight away" onPress={() => router.push({ pathname: '/support/new', params: { category: 'complaint', subject: 'Suspected fraud' } })} last />
      </Card>

      <PinConfirmSheet visible={unfreezeOpen} onClose={() => setUnfreezeOpen(false)} title="Unfreeze account" subtitle="Enter your PIN to unfreeze." onConfirmed={() => setFrozen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.lg },
  statusIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primaryMid, alignItems: 'center', justifyContent: 'center' },
  statusTitle: { color: colors.white, fontWeight: '800', fontSize: font.base },
  statusText: { color: colors.mint, fontSize: font.xs + 0.5, marginTop: 2 },
  frozen: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md, backgroundColor: colors.infoSoft, borderColor: colors.infoSoft },
  frozenTitle: { fontWeight: '800', color: colors.info },
  frozenText: { color: colors.textBody, fontSize: font.xs + 0.5 },
  link: { color: colors.primary, fontWeight: '800' },
  list: { padding: 0, overflow: 'hidden' },
});
