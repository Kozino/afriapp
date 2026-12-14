import { Icon } from '@/components/ui/Icon';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { confirm, toast } from '@/components/feedback/dialogStore';
import { Avatar, Badge, Card, ListRow } from '@/components/ui';
import { config } from '@/constants/config';
import { TIER_LIMITS } from '@/constants/pricing';
import { LANGUAGES, useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { copyToClipboard } from '@/utils/device';
import { formatAmount } from '@/utils/format';

export default function ProfileScreen() {
  const { t, lang } = useT();
  const profile = useAppStore((s) => s.profile);
  const kyc = useAppStore((s) => s.kyc);
  const transactions = useAppStore((s) => s.transactions);
  const methods = useAppStore((s) => s.paymentMethods);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const logout = useAppStore((s) => s.logout);

  const transfers = transactions.filter((tx) => tx.type === 'transfer');
  const completed = transfers.filter((tx) => tx.status === 'completed');
  const totalSent = completed.reduce((s, tx) => s + tx.amount, 0);
  const corridors = new Set(completed.map((tx) => tx.beneficiary?.country)).size;
  const successRate = transfers.length ? Math.round((completed.length / transfers.length) * 100) : 0;

  const changePhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 });
    if (!res.canceled && res.assets[0]) {
      updateProfile({ avatarUri: res.assets[0].uri });
      toast('Profile photo updated');
    }
  };

  const onLogout = () =>
    confirm({
      title: t('logout'),
      message: 'Are you sure you want to sign out of AfriSend on this device?',
      confirmLabel: t('logout'),
      destructive: true,
      onConfirm: logout,
    });

  if (!profile) return null;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{t('profile')}</Text>
          <Pressable onPress={() => router.push('/settings')} style={styles.iconBtn} accessibilityLabel="Settings">
            <Icon name="settings-outline" size={20} color={colors.primary} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Pressable onPress={changePhoto} accessibilityRole="button" accessibilityLabel="Change profile photo">
            <Avatar name={profile.fullName} uri={profile.avatarUri} size={84} />
            <View style={styles.camera}>
              <Icon name="camera" size={14} color={colors.white} />
            </View>
          </Pressable>
          <Text style={styles.name}>{profile.fullName}</Text>
          <Pressable style={styles.idPill} onPress={() => copyToClipboard(profile.walletId, 'Wallet ID')}>
            <Text style={styles.idText}>ID: {profile.walletId}</Text>
            <Icon name="copy-outline" size={12} color={colors.textMuted} />
          </Pressable>
          <Pressable onPress={() => router.push('/kyc/tiers')}>
            <Badge label={kyc.tier === 0 ? 'Not verified' : `Verified · ${TIER_LIMITS[kyc.tier].name}`} tone={kyc.tier === 0 ? 'warning' : 'success'} icon={kyc.tier === 0 ? 'alert-circle' : 'shield-checkmark'} />
          </Pressable>
        </View>

        <View style={styles.stats}>
          <Stat label="Total sent (QAR)" value={formatAmount(totalSent, 0)} color={colors.primary} />
          <Stat label="Corridors" value={String(corridors)} color={colors.orange} />
          <Stat label="Success rate" value={transfers.length ? `${successRate}%` : '—'} color={colors.violet} />
        </View>

        <Text style={styles.section}>ACCOUNT</Text>
        <Card style={styles.list}>
          <ListRow icon="person-outline" title={t('personalInfo')} subtitle="Name, Qatar ID, phone, address" onPress={() => router.push('/settings/personal-info')} />
          <ListRow icon="shield-checkmark-outline" title={t('kycVerification')} subtitle={TIER_LIMITS[kyc.tier].name} onPress={() => router.push(kyc.tier === 0 ? '/kyc' : '/kyc/tiers')} />
          <ListRow icon="card-outline" title={t('linkedAccounts')} subtitle={methods.length ? methods.map((m) => `${m.label.split(' ')[0]} ${m.last4}`).slice(0, 2).join(', ') : 'None yet'} onPress={() => router.push('/settings/linked-accounts')} />
          <ListRow icon="lock-closed-outline" title={t('security')} subtitle="PIN, password, biometrics, devices" onPress={() => router.push('/settings/security')} last />
        </Card>

        <Text style={styles.section}>PREFERENCES</Text>
        <Card style={styles.list}>
          <ListRow icon="language-outline" title={t('language')} value={LANGUAGES.find((l) => l.id === lang)?.nativeName} onPress={() => router.push('/settings/language')} />
          <ListRow icon="notifications-outline" title="Notifications" onPress={() => router.push('/settings')} />
          <ListRow icon="gift-outline" title="Invite friends" subtitle={`Your code: ${profile.referralCode}`} onPress={() => router.push('/referral')} last />
        </Card>

        <Text style={styles.section}>HELP & LEGAL</Text>
        <Card style={styles.list}>
          <ListRow icon="help-buoy-outline" title={t('helpSupport')} subtitle="FAQs, chat and tickets" onPress={() => router.push('/support')} />
          <ListRow icon="document-text-outline" title="Legal & policies" subtitle="Terms, privacy, AML, fees, complaints" onPress={() => router.push('/settings/legal')} />
          {config.isDemo ? <ListRow icon="flask-outline" title="About this demo" onPress={() => router.push('/about-demo')} /> : null}
          <ListRow icon="log-out-outline" title={t('logout')} danger onPress={onLogout} chevron={false} last />
        </Card>

        <Text style={styles.version}>AfriSend v{config.version}{config.isDemo ? ' · demo build' : ''}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.xl, paddingBottom: spacing.xxxl, width: '100%', maxWidth: 560, alignSelf: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: font.xl, fontWeight: '800', color: colors.textStrong },
  iconBtn: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  hero: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  camera: { position: 'absolute', right: 0, bottom: 0, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.white },
  name: { fontSize: font.xl, fontWeight: '800', color: colors.textStrong, marginTop: spacing.sm },
  idPill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  idText: { color: colors.textMuted, fontSize: font.sm, fontWeight: '600' },
  stats: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: font.lg, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: font.xs, color: colors.textMuted, marginTop: 2 },
  section: { fontSize: font.xs, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8, marginTop: spacing.xxl, marginBottom: spacing.sm },
  list: { padding: 0, overflow: 'hidden' },
  version: { textAlign: 'center', color: colors.textSubtle, fontSize: font.xs, marginTop: spacing.xl },
});
