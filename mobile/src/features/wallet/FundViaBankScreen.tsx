import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader, Button, Card, KeyValue, Notice, Screen } from '@/components/ui';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { copyToClipboard, shareText } from '@/utils/device';
import { formatAmount } from '@/utils/format';

/**
 * Bank transfer instructions. The collection account below is a placeholder:
 * at launch it will be the safeguarded client-money account at the partner bank.
 */
const COLLECTION = {
  accountName: 'AfriSend Client Funds',
  bank: 'Partner bank (assigned at launch)',
  iban: 'QA00 DEMO 0000 0000 0000 0000 0000 0',
  swift: 'DEMOQAQA',
};

export default function FundViaBankScreen() {
  const { t } = useT();
  const { amount: amountParam, bank } = useLocalSearchParams<{ amount?: string; bank?: string }>();
  const amount = Number(amountParam) || 0;
  const walletId = useAppStore((s) => s.profile?.walletId ?? '');
  const createBankDeposit = useAppStore((s) => s.createBankDeposit);

  const share = () =>
    shareText(
      `AfriSend top-up details\nAccount name: ${COLLECTION.accountName}\nIBAN: ${COLLECTION.iban}\nSWIFT: ${COLLECTION.swift}\nReference: ${walletId}\nAmount: ${formatAmount(amount)} QAR\n\nAlways use the reference so the money reaches your wallet.`,
      'AfriSend top-up details',
    );

  const done = () => {
    const tx = createBankDeposit(amount, bank ? `${bank} transfer` : 'Bank transfer');
    router.replace({ pathname: '/fund/success', params: { id: tx.id } });
  };

  return (
    <Screen header={<AppHeader title={t('fundViaBank')} />} footer={<Button label="I've made the transfer" onPress={done} testID="bank-done" />}>
      <Text style={styles.intro}>From your {bank || 'bank'} app, send {formatAmount(amount)} QAR to the account below. Add your wallet ID as the reference.</Text>

      <View style={styles.refCard}>
        <Text style={styles.refLabel}>YOUR REFERENCE (REQUIRED)</Text>
        <View style={styles.refRow}>
          <Text style={styles.ref} selectable>
            {walletId}
          </Text>
          <Button label="Copy" size="sm" variant="light" icon="copy-outline" onPress={() => copyToClipboard(walletId, 'Reference')} />
        </View>
      </View>

      <Card style={{ marginTop: spacing.lg }}>
        <KeyValue label={t('accountName')} value={COLLECTION.accountName} onCopy={() => copyToClipboard(COLLECTION.accountName, 'Account name')} />
        <KeyValue label={t('bankName')} value={COLLECTION.bank} />
        <KeyValue label="IBAN" value={COLLECTION.iban} onCopy={() => copyToClipboard(COLLECTION.iban.replace(/\s/g, ''), 'IBAN')} />
        <KeyValue label="SWIFT / BIC" value={COLLECTION.swift} onCopy={() => copyToClipboard(COLLECTION.swift, 'SWIFT')} />
        <KeyValue label="Amount" value={`${formatAmount(amount)} QAR`} strong last />
      </Card>

      <Text style={styles.section}>How it works</Text>
      {[
        'Open your bank app and add the account above as a new beneficiary.',
        'Send the amount with your wallet ID as the payment reference.',
        'Tap “I’ve made the transfer”. We credit your wallet as soon as the money arrives (usually within 1 business day).',
      ].map((s, i) => (
        <View key={s} style={styles.step}>
          <View style={styles.stepNum}>
            <Text style={styles.stepNumText}>{i + 1}</Text>
          </View>
          <Text style={styles.stepText}>{s}</Text>
        </View>
      ))}
      <Button label={t('shareDetails')} variant="ghost" icon="share-outline" onPress={share} />
      <View style={{ marginTop: spacing.md }}>
        <Notice tone="warning" title="Demo account details">
          These bank details are placeholders. Do not send real money: the collection account will be issued by our licensed partner bank.
        </Notice>
      </View>
      <View style={styles.note}>
        <Ionicons name="information-circle-outline" size={14} color={colors.textMuted} />
        <Text style={styles.noteText}>Only send from a bank account in your own name. Third-party payments are returned.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { fontSize: font.md, color: colors.textBody, lineHeight: 20, marginBottom: spacing.lg },
  refCard: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.lg },
  refLabel: { color: colors.mint, fontSize: font.xs, fontWeight: '800', letterSpacing: 0.8 },
  refRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  ref: { color: colors.white, fontSize: font.xxl, fontWeight: '800', letterSpacing: 1 },
  section: { fontSize: font.md, fontWeight: '800', color: colors.textStrong, marginTop: spacing.xl, marginBottom: spacing.md },
  step: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { color: colors.primary, fontWeight: '800', fontSize: font.sm },
  stepText: { flex: 1, color: colors.textBody, fontSize: font.md, lineHeight: 20 },
  note: { flexDirection: 'row', gap: 6, marginTop: spacing.md },
  noteText: { flex: 1, color: colors.textMuted, fontSize: font.xs },
});
