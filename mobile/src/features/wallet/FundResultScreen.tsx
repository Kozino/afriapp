import { AntDesign, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, KeyValue, Screen } from '@/components/ui';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import { copyToClipboard } from '@/utils/device';
import { formatAmount, formatDateTime } from '@/utils/format';

/** Result of a top-up: instant (card) or awaiting funds (bank transfer). */
export default function FundResultScreen() {
  const { t } = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tx = useAppStore((s) => s.transactions.find((x) => x.id === id));
  const balance = useAppStore((s) => s.balance);
  const confirmBankDeposit = useAppStore((s) => s.confirmBankDeposit);
  if (!tx) return null;
  const pending = tx.status === 'pending';

  return (
    <Screen
      footer={
        <View style={{ gap: spacing.sm }}>
          {pending ? (
            <Button label="Simulate bank receipt (demo)" variant="secondary" icon="flask-outline" onPress={() => confirmBankDeposit(tx.id)} />
          ) : (
            <Button label={t('sendMoneyNow')} icon="paper-plane" onPress={() => router.replace('/send')} />
          )}
          <Button label={t('done')} variant="outline" onPress={() => router.dismissTo('/home')} />
        </View>
      }
    >
      <View style={styles.top}>
        <View style={[styles.ring, pending && { backgroundColor: colors.warningSoft }]}>
          <View style={[styles.circle, pending && { backgroundColor: colors.warning }]}>
            {pending ? <Ionicons name="time" size={40} color={colors.white} /> : <AntDesign name="check" size={40} color={colors.white} />}
          </View>
        </View>
        <Text style={styles.title}>{pending ? 'Waiting for your transfer' : t('fundSuccess')}</Text>
        <Text style={styles.subtitle}>
          {pending ? 'We will add the money to your wallet as soon as it arrives and send you a notification.' : `New balance: ${formatAmount(balance)} QAR`}
        </Text>
      </View>
      <Card>
        <KeyValue label={t('amountDeposited')} value={`${formatAmount(tx.amount)} QAR`} strong />
        <KeyValue label={t('paymentMethod')} value={tx.fundingLabel ?? ''} />
        <KeyValue label={t('depositFee')} value={tx.fee ? `${formatAmount(tx.fee)} QAR` : 'Free'} />
        <KeyValue label={t('transactionId')} value={tx.reference} onCopy={() => copyToClipboard(tx.reference, 'Reference')} />
        <KeyValue label={t('date')} value={formatDateTime(tx.createdAt)} last />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', marginVertical: spacing.xxl },
  ring: { width: 112, height: 112, borderRadius: 56, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: font.xxl, fontWeight: '800', color: colors.textStrong, marginTop: spacing.xl, textAlign: 'center' },
  subtitle: { fontSize: font.md, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 20 },
});
