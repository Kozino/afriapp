import { Icon } from '@/components/ui/Icon';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TransactionRow } from '@/components/domain/TransactionRow';
import { Badge, Button, Card, ListRow, SectionHeader } from '@/components/ui';
import { TIER_LIMITS } from '@/constants/pricing';
import { useT } from '@/i18n';
import { monthlySent, useAppStore } from '@/store/appStore';
import { colors, font, gradients, radius, shadow, spacing } from '@/theme';
import { formatAmount } from '@/utils/format';

/** Wallet hub: balance, top-ups in progress, payment methods and money tools. */
export default function WalletScreen() {
  const { t } = useT();
  const balance = useAppStore((s) => s.balance);
  const hideBalance = useAppStore((s) => s.hideBalance);
  const transactions = useAppStore((s) => s.transactions);
  const methods = useAppStore((s) => s.paymentMethods);
  const kyc = useAppStore((s) => s.kyc);
  const pending = transactions.filter((tx) => tx.status === 'pending' || tx.status === 'processing');
  const limits = TIER_LIMITS[kyc.tier];
  const used = monthlySent(transactions);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('wallet')}</Text>
        <LinearGradient colors={gradients.ocean} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
          <Text style={styles.label}>AVAILABLE BALANCE</Text>
          <Text style={styles.amount}>
            {hideBalance ? '••••••' : formatAmount(balance)} <Text style={styles.ccy}>QAR</Text>
          </Text>
          <View style={styles.row}>
            <Button label={t('addFunds')} icon="add" variant="light" size="sm" onPress={() => router.push('/fund')} style={{ flex: 1 }} />
            <Button label={t('send')} icon="paper-plane" variant="light" size="sm" onPress={() => router.push('/send')} style={{ flex: 1 }} />
          </View>
        </LinearGradient>

        <View style={styles.stats}>
          <Card style={styles.stat}>
            <Text style={styles.statLabel}>Sent this month</Text>
            <Text style={[styles.statValue, { color: colors.orange }]}>{formatAmount(used, 0)} QAR</Text>
          </Card>
          <Card style={styles.stat}>
            <Text style={styles.statLabel}>Left this month</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>{formatAmount(Math.max(0, limits.monthly - used), 0)} QAR</Text>
          </Card>
        </View>

        {pending.length ? (
          <>
            <SectionHeader title="In progress" />
            <Card style={{ paddingVertical: spacing.xs, paddingHorizontal: spacing.xs }}>
              {pending.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} hidden={hideBalance} />
              ))}
            </Card>
          </>
        ) : null}

        <SectionHeader title="Payment methods" action="Manage" onAction={() => router.push('/settings/linked-accounts')} />
        <Card style={styles.listCard}>
          {methods.length ? (
            methods.slice(0, 3).map((m, i) => (
              <ListRow
                key={m.id}
                icon={m.type === 'card' ? 'card-outline' : 'business-outline'}
                title={m.label}
                subtitle={`${m.type === 'card' ? 'Card' : m.accountType ?? 'Bank account'} •••• ${m.last4}`}
                right={m.isDefault ? <Badge label="Default" /> : undefined}
                last={i === Math.min(methods.length, 3) - 1}
              />
            ))
          ) : (
            <ListRow icon="add-circle-outline" title="Add a bank account or card" onPress={() => router.push('/settings/linked-accounts')} last />
          )}
        </Card>

        <SectionHeader title="Money tools" />
        <Card style={styles.listCard}>
          <ListRow icon="trending-up-outline" title="Exchange rates & calculator" subtitle="Live rates for all 16 corridors" onPress={() => router.push('/rates')} />
          <ListRow icon="notifications-outline" title="Rate alerts" subtitle="Get notified when a rate hits your target" onPress={() => router.push('/rates/alerts')} />
          <ListRow icon="speedometer-outline" title="Limits & verification" subtitle={limits.name} onPress={() => router.push('/kyc/tiers')} />
          <ListRow icon="document-text-outline" title="Statements" subtitle="Download PDF or CSV" onPress={() => router.push('/statements')} />
          <ListRow icon="pricetag-outline" title="Fees & exchange rates" subtitle="What you pay, explained" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'fees' } })} />
          <ListRow icon="gift-outline" title="Invite friends" subtitle="Share your referral code" onPress={() => router.push('/referral')} last />
        </Card>

        <View style={styles.safe}>
          <Icon name="shield-checkmark-outline" size={16} color={colors.textMuted} />
          <Text style={styles.safeText}>At launch, customer funds will be held in a safeguarded account with our licensed partner bank.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.xl, paddingBottom: spacing.xxxl, width: '100%', maxWidth: 560, alignSelf: 'center' },
  title: { fontSize: font.xl, fontWeight: '800', color: colors.textStrong, marginBottom: spacing.lg },
  card: { borderRadius: radius.xxl, padding: spacing.xl, ...shadow.raised },
  label: { color: 'rgba(255,255,255,0.85)', fontSize: font.xs, fontWeight: '800', letterSpacing: 0.8 },
  amount: { color: colors.white, fontSize: 32, fontWeight: '800', marginTop: spacing.sm, marginBottom: spacing.lg },
  ccy: { fontSize: font.lg, color: 'rgba(255,255,255,0.85)' },
  row: { flexDirection: 'row', gap: spacing.sm },
  stats: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  stat: { flex: 1, padding: spacing.md },
  statLabel: { fontSize: font.xs, color: colors.textMuted, fontWeight: '600' },
  statValue: { fontSize: font.base, fontWeight: '800', color: colors.textStrong, marginTop: 4 },
  listCard: { padding: 0, overflow: 'hidden' },
  safe: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xl, paddingHorizontal: spacing.sm },
  safeText: { flex: 1, color: colors.textMuted, fontSize: font.xs, lineHeight: 16 },
});
