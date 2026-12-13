import { AntDesign, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { STATUS_META } from '@/components/domain/TransactionRow';
import { Button, Card, KeyValue, Screen } from '@/components/ui';
import { getCorridor } from '@/constants/corridors';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import { copyToClipboard } from '@/utils/device';
import { formatAmount, formatDateTime } from '@/utils/format';
import { shareReceipt } from '../transactions/receipt';

/** Final step of a transfer: success, still processing, or failed + refunded. */
export default function TransferResultScreen() {
  const { t } = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tx = useAppStore((s) => s.transactions.find((x) => x.id === id));
  const resetDraft = useAppStore((s) => s.resetTransferDraft);

  if (!tx) {
    return (
      <Screen>
        <Button label="Back to home" onPress={() => router.replace('/home')} />
      </Screen>
    );
  }
  const c = getCorridor(tx.beneficiary?.country);
  const failed = tx.status === 'failed';
  const done = () => {
    resetDraft();
    router.dismissTo('/home');
  };

  return (
    <Screen
      footer={
        <View style={{ gap: spacing.sm }}>
          {failed ? (
            <Button label="Try again" onPress={() => router.replace({ pathname: '/send', params: { beneficiaryId: tx.beneficiaryId } })} />
          ) : (
            <Button label={t('viewReceipt')} variant="secondary" icon="receipt-outline" onPress={() => router.replace({ pathname: '/transactions/[id]', params: { id: tx.id } })} />
          )}
          <Button label={t('done')} variant={failed ? 'outline' : 'primary'} onPress={done} testID="result-done" />
        </View>
      }
    >
      <View style={styles.top}>
        <View style={[styles.ring, failed && { backgroundColor: colors.dangerSoft }]}>
          <View style={[styles.circle, failed && { backgroundColor: colors.danger }]}>
            {failed ? <Ionicons name="close" size={42} color={colors.white} /> : <AntDesign name="check" size={40} color={colors.white} />}
          </View>
        </View>
        <Text style={styles.title}>{failed ? 'Transfer failed' : tx.status === 'completed' ? t('transferSuccess') : 'Transfer on its way'}</Text>
        <Text style={styles.subtitle}>
          {failed
            ? tx.failureReason ?? 'Your wallet has been refunded.'
            : `${formatAmount(tx.payoutAmount ?? 0)} ${tx.payoutCurrency} ${tx.status === 'completed' ? 'has been paid to' : 'is on its way to'} ${tx.beneficiary?.fullName}.`}
        </Text>
      </View>

      <Card>
        <KeyValue label="Status" value={STATUS_META[tx.status].label} valueColor={failed ? colors.danger : colors.success} />
        <KeyValue label={t('recipient')} value={`${c.flag} ${tx.beneficiary?.fullName}`} />
        <KeyValue label={t('destination')} value={tx.beneficiary?.institution ?? ''} />
        <KeyValue label="You sent" value={`${formatAmount(tx.amount)} QAR`} />
        <KeyValue label={t('transferFee')} value={tx.fee ? `${formatAmount(tx.fee)} QAR` : 'Free'} />
        <KeyValue label={t('transactionId')} value={tx.reference} onCopy={() => copyToClipboard(tx.reference, 'Reference')} />
        <KeyValue label={t('date')} value={formatDateTime(tx.createdAt)} last />
      </Card>
      {!failed ? <Button label={t('shareReceipt')} variant="ghost" icon="share-outline" onPress={() => shareReceipt(tx)} style={{ marginTop: spacing.md }} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', marginVertical: spacing.xxl },
  ring: { width: 112, height: 112, borderRadius: 56, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: font.xxl, fontWeight: '800', color: colors.textStrong, marginTop: spacing.xl },
  subtitle: { fontSize: font.md, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 20, paddingHorizontal: spacing.lg },
});
