import { Icon, type IconName } from '@/components/ui/Icon';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TransactionRow } from '@/components/domain/TransactionRow';
import { Avatar, Chip, DemoBanner, EmptyState, Flag, HeaderIconButton, ProgressBar } from '@/components/ui';
import { CORRIDORS, getCorridor } from '@/constants/corridors';
import { customerRate, TIER_LIMITS } from '@/constants/pricing';
import { useT } from '@/i18n';
import { monthlySent, useAppStore } from '@/store/appStore';
import { colors, font, gradients, radius, shadow, spacing } from '@/theme';
import { copyToClipboard } from '@/utils/device';
import { formatAmount, formatRate } from '@/utils/format';
import { simulatedChange24h, simulatedRate } from '@/utils/rates';

const SHORTCUTS: { label: string; icon: IconName; href: Href; fg: string; bg: string }[] = [
  { label: 'Rates', icon: 'trending-up', href: '/rates', fg: colors.blue, bg: colors.blueSoft },
  { label: 'Alerts', icon: 'notifications-circle-outline', href: '/rates/alerts', fg: colors.amber, bg: colors.amberSoft },
  { label: 'Statements', icon: 'document-text-outline', href: '/statements', fg: colors.violet, bg: colors.violetSoft },
  { label: 'Invite', icon: 'gift-outline', href: '/referral', fg: colors.pink, bg: colors.pinkSoft },
];
type Filter = 'all' | 'transfer' | 'deposit';

export default function HomeScreen() {
  const { t } = useT();
  const profile = useAppStore((s) => s.profile);
  const balance = useAppStore((s) => s.balance);
  const hideBalance = useAppStore((s) => s.hideBalance);
  const toggleHideBalance = useAppStore((s) => s.toggleHideBalance);
  const kyc = useAppStore((s) => s.kyc);
  const transactions = useAppStore((s) => s.transactions);
  const beneficiaries = useAppStore((s) => s.beneficiaries);
  const unread = useAppStore((s) => s.notifications.some((n) => !n.read));
  const frozen = useAppStore((s) => !!s.security?.frozen);
  const [filter, setFilter] = useState<Filter>('all');

  // Live rate ticker cycling through corridors.
  const [rateIdx, setRateIdx] = useState(0);
  const [fade] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const id = setInterval(() => {
      Animated.timing(fade, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => {
        setRateIdx((i) => (i + 1) % CORRIDORS.length);
        Animated.timing(fade, { toValue: 1, duration: 260, useNativeDriver: true }).start();
      });
    }, 3000);
    return () => clearInterval(id);
  }, [fade]);
  const corridor = CORRIDORS[rateIdx];
  const liveRate = customerRate(simulatedRate(corridor.code));
  const change = simulatedChange24h(corridor.code);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('goodMorning') : hour < 18 ? 'Good afternoon' : 'Good evening';
  const limits = TIER_LIMITS[kyc.tier];
  const used = useMemo(() => monthlySent(transactions), [transactions]);
  const recent = useMemo(
    () => transactions.filter((tx) => filter === 'all' || tx.type === filter).slice(0, 5),
    [transactions, filter],
  );

  const startSend = (params?: { beneficiaryId?: string; country?: string }) =>
    router.push({ pathname: '/send', params: params ?? {} });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <DemoBanner />
      <View style={styles.frame}>
        <View style={styles.header}>
          <Pressable style={styles.userRow} onPress={() => router.push('/profile')} accessibilityRole="button" accessibilityLabel="Open profile">
            <Avatar name={profile?.fullName ?? ''} uri={profile?.avatarUri} size={46} />
            <View>
              <Text style={styles.greeting}>{greeting}</Text>
              <View style={styles.nameRow}>
                <Text style={styles.name} numberOfLines={1}>
                  {profile?.fullName.split(' ')[0]}
                </Text>
                <Pressable onPress={() => router.push('/kyc/tiers')} style={[styles.tierTag, kyc.tier === 0 && styles.tierTagWarn]} hitSlop={6}>
                  <Icon name={kyc.tier === 0 ? 'alert-circle' : 'checkmark-circle'} size={12} color={kyc.tier === 0 ? colors.warning : colors.successBright} />
                  <Text style={[styles.tierText, kyc.tier === 0 && { color: '#92400E' }]}>{kyc.tier === 0 ? 'Unverified' : `Tier ${kyc.tier}`}</Text>
                </Pressable>
              </View>
            </View>
          </Pressable>
          <View style={styles.headerActions}>
            <HeaderIconButton icon="notifications-outline" label="Notifications" onPress={() => router.push('/notifications')} badge={unread} />
            <HeaderIconButton icon="settings-outline" label="Settings" onPress={() => router.push('/settings')} />
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {frozen ? (
            <Pressable style={styles.alertCard} onPress={() => router.push('/settings/security')}>
              <Icon name="snow" size={20} color={colors.info} />
              <Text style={styles.alertText}>Your account is frozen. Transfers and top-ups are blocked. Tap to manage.</Text>
            </Pressable>
          ) : null}

          {/* Balance card */}
          <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.balanceCard}>
            <View style={styles.glow1} />
            <View style={styles.glow2} />
            <View style={styles.balanceTop}>
              <View style={styles.balanceLabelRow}>
                <Text style={styles.balanceLabel}>{t('totalBalance').toUpperCase()}</Text>
                <Pressable onPress={toggleHideBalance} hitSlop={10} accessibilityLabel={hideBalance ? 'Show balance' : 'Hide balance'}>
                  <Icon name={hideBalance ? 'eye-off-outline' : 'eye-outline'} size={16} color={colors.mint} />
                </Pressable>
              </View>
              <Pressable style={styles.walletId} onPress={() => profile && copyToClipboard(profile.walletId, 'Wallet ID')} accessibilityLabel="Copy wallet ID">
                <Text style={styles.walletIdText}>ID: {profile?.walletId}</Text>
                <Icon name="copy-outline" size={11} color={colors.mintSoft} />
              </Pressable>
            </View>
            <View style={styles.amountRow}>
              <Text style={styles.amount} testID="balance">
                {hideBalance ? '••••••' : formatAmount(balance)}
              </Text>
              <Text style={styles.currency}> QAR</Text>
            </View>
            <View style={styles.actions}>
              <CardAction label={t('addFunds')} icon="add" variant="add" onPress={() => router.push('/fund')} />
              <CardAction label={t('send')} icon="paper-plane" variant="send" onPress={() => startSend()} />
              <CardAction label="Rates" icon="swap-horizontal" variant="ghost" onPress={() => router.push('/rates')} />
            </View>
          </LinearGradient>

          {/* Live rate ticker */}
          <Pressable style={styles.rateCard} onPress={() => startSend({ country: corridor.code })} accessibilityRole="button" accessibilityLabel={`Send to ${corridor.country}`}>
            <View style={styles.rateIcon}>
              <Icon name="trending-up" size={19} color={colors.blue} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.rateHead}>
                <View style={styles.livePill}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE RATES</Text>
                </View>
                <Text style={[styles.rateChange, change < 0 && { color: colors.danger }]}>
                  {change >= 0 ? '+' : ''}
                  {change.toFixed(2)}%
                </Text>
              </View>
              <Animated.View style={[styles.tickerRow, { opacity: fade }]}>
                <Flag code={corridor.code} width={20} />
                <Text style={styles.tickerCountry}>{corridor.country}:</Text>
                <Text style={styles.tickerRate}>
                  1 QAR = <Text style={styles.tickerBold}>{formatRate(liveRate)} {corridor.currency}</Text>
                </Text>
              </Animated.View>
            </View>
            <View style={styles.sendTag}>
              <Text style={styles.sendTagText}>{t('send')}</Text>
              <Icon name="chevron-forward" size={13} color={colors.primary} />
            </View>
          </Pressable>

          {/* KYC / limits */}
          {kyc.tier === 0 ? (
            <Pressable style={styles.kycCard} onPress={() => router.push('/kyc')} accessibilityRole="button" testID="verify-cta">
              <View style={styles.kycIcon}>
                <Icon name="card-account-details-outline" size={22} color={colors.warning} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.kycTitle}>{kyc.status === 'pending' ? 'Verification in review' : 'Verify your identity to start sending'}</Text>
                <Text style={styles.kycDesc}>Takes about 2 minutes with your Qatar ID and a selfie.</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={colors.warning} />
            </Pressable>
          ) : (
            <Pressable style={styles.tierCard} onPress={() => router.push('/kyc/tiers')} accessibilityRole="button">
              <View style={styles.tierHead}>
                <View style={styles.tierTitleRow}>
                  <Icon name="speedometer" size={16} color={colors.primary} />
                  <Text style={styles.tierTitle}>Monthly limit · Tier {kyc.tier}</Text>
                </View>
                <Text style={styles.tierStats}>
                  {formatAmount(used, 0)} / {formatAmount(limits.monthly, 0)} QAR
                </Text>
              </View>
              <ProgressBar value={used / limits.monthly} color={colors.orange} />
              <Text style={styles.tierSub}>{kyc.tier < 2 ? 'Upgrade to Tier 2 to send up to 50,000 QAR a month' : 'Tap to see your limits'}</Text>
            </Pressable>
          )}

          {/* Shortcuts */}
          <View style={styles.shortcuts}>
            {SHORTCUTS.map((sc) => (
              <Pressable key={sc.label} style={styles.shortcut} onPress={() => router.push(sc.href)} accessibilityRole="button" accessibilityLabel={sc.label}>
                <View style={[styles.shortcutIcon, { backgroundColor: sc.bg }]}>
                  <Icon name={sc.icon} size={22} color={sc.fg} />
                </View>
                <Text style={styles.shortcutText}>{sc.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* Quick send */}
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Quick send</Text>
            <Pressable onPress={() => router.push('/beneficiaries/new')} hitSlop={8}>
              <Text style={styles.sectionAction}>+ {t('new')}</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.contacts}>
            <Pressable style={styles.contact} onPress={() => router.push('/beneficiaries/new')} accessibilityLabel="Add recipient">
              <View style={styles.addCircle}>
                <Icon name="add" size={24} color={colors.primary} />
              </View>
              <Text style={styles.contactName}>{t('new')}</Text>
            </Pressable>
            {beneficiaries.slice(0, 8).map((b) => (
              <Pressable key={b.id} style={styles.contact} onPress={() => startSend({ beneficiaryId: b.id })} accessibilityLabel={`Send to ${b.fullName}`}>
                <Avatar name={b.fullName} size={54} country={b.country} />
                <Text style={styles.contactName} numberOfLines={1}>
                  {b.fullName.split(' ')[0]}
                </Text>
                <View style={styles.contactCountry}>
                  <Flag code={b.country} width={14} />
                  <Text style={styles.contactCountryText} numberOfLines={1}>
                    {getCorridor(b.country).country}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>

          {/* Recent activity */}
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>{t('recentActivity')}</Text>
            <Pressable onPress={() => router.push('/activity')} hitSlop={8}>
              <Text style={styles.sectionAction}>{t('seeAll')}</Text>
            </Pressable>
          </View>
          <View style={styles.filters}>
            <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
            <Chip label="Transfers" active={filter === 'transfer'} onPress={() => setFilter('transfer')} />
            <Chip label="Top-ups" active={filter === 'deposit'} onPress={() => setFilter('deposit')} />
          </View>
          {recent.length ? (
            recent.map((tx) => <TransactionRow key={tx.id} tx={tx} hidden={hideBalance} />)
          ) : (
            <EmptyState icon="receipt-outline" title="No activity yet" message="Your transfers and top-ups will appear here." />
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function CardAction({ label, icon, variant, onPress }: { label: string; icon: IconName; variant: 'add' | 'send' | 'ghost'; onPress: () => void }) {
  const v = {
    add: { bg: colors.white, fg: colors.primary, iconBg: colors.primarySoft },
    send: { bg: colors.orange, fg: colors.white, iconBg: 'rgba(255,255,255,0.25)' },
    ghost: { bg: 'rgba(255,255,255,0.2)', fg: colors.white, iconBg: 'rgba(255,255,255,0.22)' },
  }[variant];
  return (
    <Pressable style={({ pressed }) => [styles.action, { backgroundColor: v.bg }, pressed && { opacity: 0.85 }]} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <View style={[styles.actionIcon, { backgroundColor: v.iconBg }]}>
        <Icon name={icon} size={14} color={v.fg} />
      </View>
      <Text style={[styles.actionText, { color: v.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  greeting: { fontSize: font.sm, color: colors.textMuted, fontWeight: '500' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: font.lg, fontWeight: '800', color: colors.textStrong, maxWidth: 150 },
  tierTag: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: colors.mintSoft, paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.sm },
  tierTagWarn: { backgroundColor: colors.warningSoft },
  tierText: { fontSize: 10.5, fontWeight: '700', color: '#065F46' },
  headerActions: { flexDirection: 'row', gap: spacing.sm },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl },

  alertCard: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', backgroundColor: colors.infoSoft, padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md },
  alertText: { flex: 1, color: colors.info, fontWeight: '700', fontSize: font.sm },

  balanceCard: { borderRadius: radius.xxl, padding: 22, overflow: 'hidden', ...shadow.raised },
  glow1: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: 'rgba(250,204,21,0.22)', top: -70, right: -50 },
  glow2: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.12)', bottom: -60, left: -40 },
  shortcuts: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg, gap: spacing.sm },
  shortcut: { flex: 1, alignItems: 'center', gap: 6 },
  shortcutIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  shortcutText: { fontSize: font.xs, fontWeight: '700', color: colors.textBody },
  balanceTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balanceLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  balanceLabel: { fontSize: font.xs, fontWeight: '700', color: 'rgba(255,255,255,0.85)', letterSpacing: 0.8 },
  walletId: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm },
  walletIdText: { fontSize: font.xs, fontWeight: '600', color: colors.mintSoft },
  amountRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: spacing.md, marginBottom: spacing.xl },
  amount: { fontSize: font.display, fontWeight: '800', color: colors.white },
  currency: { fontSize: font.lg, fontWeight: '600', color: 'rgba(255,255,255,0.85)', marginBottom: 5 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: radius.md },
  actionIcon: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontSize: font.sm - 1, fontWeight: '800' },

  rateCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.blueSoft, padding: 13, borderRadius: radius.lg, marginTop: spacing.lg },
  rateIcon: { width: 38, height: 38, borderRadius: radius.md, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  rateHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.mintSoft, paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.sm },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.successBright },
  liveText: { fontSize: 9, fontWeight: '800', color: colors.success },
  rateChange: { fontSize: 10.5, fontWeight: '700', color: colors.success },
  tickerRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  tickerCountry: { fontSize: font.sm, fontWeight: '700', color: colors.textBody },
  tickerRate: { fontSize: font.sm, color: colors.textMuted },
  tickerBold: { fontWeight: '800', color: colors.blue },
  sendTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm },
  sendTagText: { fontSize: font.xs, fontWeight: '800', color: colors.blue },

  kycCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.warningSoft, padding: spacing.md, borderRadius: radius.lg, marginTop: spacing.md },
  kycIcon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  kycTitle: { fontWeight: '800', color: '#92400E', fontSize: font.md },
  kycDesc: { color: '#92400E', fontSize: font.xs, marginTop: 2 },
  tierCard: { backgroundColor: colors.surface, padding: 13, borderRadius: radius.lg, marginTop: spacing.md, gap: 8, borderWidth: 1, borderColor: colors.borderSoft },
  tierHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tierTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tierTitle: { fontWeight: '800', fontSize: font.sm, color: colors.textStrong },
  tierStats: { fontSize: font.xs, color: colors.textMuted, fontWeight: '700' },
  tierSub: { fontSize: font.xs, color: colors.textMuted },

  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xxl, marginBottom: spacing.md },
  sectionTitle: { fontSize: font.lg, fontWeight: '800', color: colors.textStrong },
  sectionAction: { fontSize: font.sm, fontWeight: '700', color: colors.primary },
  contacts: { gap: spacing.lg, paddingRight: spacing.lg },
  contact: { alignItems: 'center', width: 64 },
  addCircle: { width: 54, height: 54, borderRadius: 27, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  contactName: { fontSize: font.xs, fontWeight: '700', color: colors.textBody, marginTop: 8 },
  contactCountry: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3, maxWidth: 64 },
  contactCountryText: { fontSize: 10, fontWeight: '700', color: colors.textMuted, letterSpacing: 0.3 },
  filters: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
});

