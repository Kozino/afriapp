import { Icon } from '@/components/ui/Icon';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';

import { confirm, toast } from '@/components/feedback/dialogStore';
import { PAYOUT_LABEL, STATUS_META } from '@/components/domain/TransactionRow';
import { AppHeader, Badge, Button, Card, EmptyState, HeaderIconButton, KeyValue, Notice, Screen } from '@/components/ui';
import { getCorridor } from '@/constants/corridors';
import { purposeLabel } from '@/constants/lists';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { copyToClipboard } from '@/utils/device';
import { formatAmount, formatDateTime, formatRate, maskAccount } from '@/utils/format';
import { downloadReceiptPdf, shareReceipt } from './receipt';

/** Receipt for one transfer or top-up, with tracking, cancel, repeat and report. */
export default function TransactionDetailsScreen() {
  const { t } = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tx = useAppStore((s) => s.transactions.find((x) => x.id === id));
  const profile = useAppStore((s) => s.profile);
  const cancelTransfer = useAppStore((s) => s.cancelTransfer);
  const confirmBankDeposit = useAppStore((s) => s.confirmBankDeposit);
  const beneficiaryExists = useAppStore((s) => !!tx?.beneficiaryId && s.beneficiaries.some((b) => b.id === tx.beneficiaryId));

  if (!tx) {
    return (
      <Screen header={<AppHeader title={t('transactionDetails')} />}>
        <EmptyState icon="search-outline" title="Transaction not found" />
      </Screen>
    );
  }

  const isTransfer = tx.type === 'transfer';
  const c = getCorridor(tx.beneficiary?.country);
  const meta = STATUS_META[tx.status];
  const timeline = isTransfer
    ? [
        { label: 'Transfer created', done: true },
        { label: 'Wallet debited', done: true },
        { label: 'Sent to payout partner', done: true },
        { label: tx.status === 'failed' ? 'Failed and refunded' : tx.status === 'cancelled' ? 'Cancelled and refunded' : 'Paid to recipient', done: tx.status !== 'processing' },
      ]
    : [
        { label: 'Top-up started', done: true },
        { label: tx.fundingMethod === 'bank' ? 'Waiting for your bank transfer' : 'Card authorised', done: tx.status === 'completed' },
        { label: 'Wallet credited', done: tx.status === 'completed' },
      ];

  return (
    <Screen
      header={<AppHeader title={isTransfer ? t('transactionReceipt') : 'Top-up details'} right={<HeaderIconButton icon="share-outline" label="Share receipt" onPress={() => shareReceipt(tx)} />} />}
    >
      <Card style={styles.hero}>
        <LinearGradient colors={[colors.primary, colors.teal, colors.orange]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.band} />
        <View style={styles.receiptHead}>
          <Image source={require('../../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="AfriSend" />
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.receiptTitle}>{isTransfer ? 'Transfer receipt' : 'Top-up receipt'}</Text>
            <Text style={styles.receiptNo}>No. {tx.reference}</Text>
          </View>
        </View>
        <View style={styles.perf} />
        <Text style={styles.heroLabel}>{isTransfer ? `Sent to ${tx.beneficiary?.fullName}` : 'Added to wallet'}</Text>
        <Text style={styles.heroAmount}>
          {isTransfer ? '−' : '+'}
          {formatAmount(tx.amount)} <Text style={styles.heroCcy}>QAR</Text>
        </Text>
        {isTransfer ? (
          <Text style={styles.heroSub}>
            {c.flag} {formatAmount(tx.payoutAmount ?? 0)} {tx.payoutCurrency}
          </Text>
        ) : null}
        <Badge label={meta.label} tone={meta.tone} />
      </Card>

      {tx.status === 'failed' && tx.failureReason ? (
        <View style={{ marginTop: spacing.md }}>
          <Notice tone="danger">{tx.failureReason}</Notice>
        </View>
      ) : null}

      <Text style={styles.section}>Progress</Text>
      <Card>
        {timeline.map((step, i) => (
          <View key={step.label} style={styles.step}>
            <View style={styles.stepRail}>
              <Icon name={step.done ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={step.done ? colors.success : colors.textSubtle} />
              {i < timeline.length - 1 ? <View style={[styles.stepLine, step.done && { backgroundColor: colors.success }]} /> : null}
            </View>
            <Text style={[styles.stepText, !step.done && { color: colors.textMuted }]}>{step.label}</Text>
          </View>
        ))}
      </Card>

      <Text style={styles.section}>Details</Text>
      <Card>
        {isTransfer ? (
          <>
            <KeyValue label={t('recipient')} value={tx.beneficiary?.fullName ?? ''} />
            <KeyValue label="Country" value={`${c.flag} ${c.country}`} />
            <KeyValue label={t('deliveryMethod')} value={tx.beneficiary ? PAYOUT_LABEL[tx.beneficiary.payoutMethod] : ''} />
            <KeyValue label={t('bankAccount')} value={`${tx.beneficiary?.institution} ${maskAccount(tx.beneficiary?.account)}`} />
            <KeyValue label={t('exchangeRate')} value={`1 QAR = ${formatRate(tx.rate ?? 0)} ${tx.payoutCurrency}`} />
            <KeyValue label={t('fees')} value={tx.fee ? `${formatAmount(tx.fee)} QAR` : 'Free'} />
            <KeyValue label="Total debited" value={`${formatAmount(tx.amount + tx.fee)} QAR`} strong />
            <KeyValue label="Purpose" value={purposeLabel(tx.purpose)} />
          </>
        ) : (
          <>
            <KeyValue label="Funding source" value={tx.fundingLabel ?? ''} />
            <KeyValue label="Fee" value={tx.fee ? `${formatAmount(tx.fee)} QAR (charged by card)` : 'Free'} />
          </>
        )}
        <KeyValue label={t('reference')} value={tx.reference} onCopy={() => copyToClipboard(tx.reference, 'Reference')} />
        <KeyValue label={t('date')} value={formatDateTime(tx.createdAt)} last />
      </Card>

      <View style={styles.actions}>
        {isTransfer && tx.status === 'processing' ? (
          <Button
            label="Cancel transfer"
            variant="danger"
            icon="close-circle-outline"
            onPress={() =>
              confirm({
                title: 'Cancel this transfer?',
                message: `${formatAmount(tx.amount + tx.fee)} QAR will be returned to your wallet.`,
                confirmLabel: 'Cancel transfer',
                cancelLabel: 'Keep it',
                destructive: true,
                onConfirm: () => {
                  const res = cancelTransfer(tx.id);
                  toast(res.ok ? 'Transfer cancelled and refunded' : res.error, res.ok ? 'success' : 'error');
                },
              })
            }
          />
        ) : null}
        {!isTransfer && tx.status === 'pending' ? (
          <Button label="Simulate bank receipt (demo)" variant="secondary" icon="flask-outline" onPress={() => confirmBankDeposit(tx.id)} />
        ) : null}
        {isTransfer && beneficiaryExists && tx.status !== 'processing' ? (
          <Button label="Send again" icon="repeat" onPress={() => router.push({ pathname: '/send', params: { beneficiaryId: tx.beneficiaryId } })} />
        ) : null}
        <Button label="Download PDF receipt" variant="outline" icon="document-text-outline" onPress={() => downloadReceiptPdf(tx, profile)} />
        <Button label="Report a problem" variant="ghost" icon="help-buoy-outline" onPress={() => router.push({ pathname: '/support/new', params: { transactionId: tx.id, category: 'transfer_issue' } })} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 6, paddingTop: 0, paddingBottom: spacing.xl, overflow: 'hidden' },
  band: { alignSelf: 'stretch', height: 6, marginHorizontal: -spacing.lg },
  receiptHead: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: spacing.md },
  logo: { width: 64, height: 66 },
  receiptTitle: { fontWeight: '800', color: colors.text, fontSize: font.md },
  receiptNo: { color: colors.textMuted, fontSize: font.xs, marginTop: 2 },
  perf: { alignSelf: 'stretch', borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: colors.border, marginVertical: spacing.md },
  heroLabel: { color: colors.textMuted, fontWeight: '600', fontSize: font.md },
  heroAmount: { fontSize: 30, fontWeight: '800', color: colors.textStrong },
  heroCcy: { fontSize: font.lg },
  heroSub: { fontSize: font.md, color: colors.primary, fontWeight: '700', marginBottom: 4 },
  section: { fontSize: font.md, fontWeight: '800', color: colors.textStrong, marginTop: spacing.xl, marginBottom: spacing.sm },
  step: { flexDirection: 'row', gap: spacing.md, minHeight: 34 },
  stepRail: { alignItems: 'center', width: 20 },
  stepLine: { width: 2, flex: 1, backgroundColor: colors.border, marginVertical: 2, borderRadius: radius.pill },
  stepText: { fontSize: font.md, color: colors.text, fontWeight: '600', paddingTop: 1 },
  actions: { gap: spacing.sm, marginTop: spacing.xl },
});
