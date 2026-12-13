import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader, Badge, Button, Card, Chip, EmptyState, KeyValue, Notice, Screen } from '@/components/ui';
import { cardFundingFee, MAX_DEPOSIT_QAR, MIN_DEPOSIT_QAR } from '@/constants/pricing';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { formatAmount, sanitizeAmountInput } from '@/utils/format';

const QUICK = [100, 500, 1000, 2000];
type Source = { kind: 'bank'; id: string; label: string } | { kind: 'card'; id: string; label: string } | { kind: 'new-card' } | { kind: 'new-bank' };

/** Top up the wallet by bank transfer (free) or debit card (1.5%). */
export default function FundWalletScreen() {
  const { t } = useT();
  const methods = useAppStore((s) => s.paymentMethods);
  const kycTier = useAppStore((s) => s.kyc.tier);
  const frozen = useAppStore((s) => !!s.security?.frozen);
  const defaultMethod = methods.find((m) => m.isDefault) ?? methods[0];
  const [amountText, setAmountText] = useState('500');
  const [source, setSource] = useState<Source>(
    defaultMethod ? { kind: defaultMethod.type, id: defaultMethod.id, label: defaultMethod.label } : { kind: 'new-bank' },
  );

  if (kycTier === 0) {
    return (
      <Screen header={<AppHeader title={t('fundWallet')} />}>
        <EmptyState
          icon="id-card-outline"
          title="Verify your identity to add money"
          message="Regulations require identity verification before you can fund your wallet."
          action={<Button label="Verify now" onPress={() => router.replace('/kyc')} />}
        />
      </Screen>
    );
  }
  if (frozen) return <Redirect href="/settings/security" />;

  const amount = Number(amountText) || 0;
  const isCard = source.kind === 'card' || source.kind === 'new-card';
  const fee = isCard ? cardFundingFee(amount) : 0;
  const error = !amount ? null : amount < MIN_DEPOSIT_QAR ? `Minimum top-up is ${MIN_DEPOSIT_QAR} QAR.` : amount > MAX_DEPOSIT_QAR ? `Maximum single top-up is ${formatAmount(MAX_DEPOSIT_QAR, 0)} QAR.` : null;

  const proceed = () => {
    const a = String(amount);
    if (source.kind === 'card') router.push({ pathname: '/fund/otp', params: { amount: a, cardId: source.id } });
    else if (source.kind === 'new-card') router.push({ pathname: '/fund/card', params: { amount: a } });
    else router.push({ pathname: '/fund/bank', params: { amount: a, bank: source.kind === 'bank' ? source.label : '' } });
  };

  const isActive = (s: Source) => source.kind === s.kind && ('id' in source && 'id' in s ? source.id === s.id : true);

  return (
    <Screen header={<AppHeader title={t('fundWallet')} />} footer={<Button label={`${t('continueToFund')} · ${formatAmount(amount + fee)} QAR`} onPress={proceed} disabled={!amount || !!error} testID="fund-continue" />}>
      <Card>
        <Text style={styles.label}>{t('enterAmount').toUpperCase()}</Text>
        <View style={styles.amountRow}>
          <TextInput value={amountText} onChangeText={(v) => setAmountText(sanitizeAmountInput(v))} keyboardType="decimal-pad" style={styles.amount} placeholder="0" placeholderTextColor={colors.textSubtle} accessibilityLabel="Amount to add in QAR" />
          <Text style={styles.ccy}>QAR</Text>
        </View>
        <View style={styles.chips}>
          {QUICK.map((v) => (
            <Chip key={v} label={`${v}`} active={amount === v} onPress={() => setAmountText(String(v))} />
          ))}
        </View>
      </Card>
      {error ? <View style={{ marginTop: spacing.md }}><Notice tone="danger">{error}</Notice></View> : null}

      <Text style={styles.section}>{t('selectFundingSource')}</Text>
      {methods.filter((m) => m.type === 'bank').map((m) => (
        <SourceRow key={m.id} active={isActive({ kind: 'bank', id: m.id, label: m.label })} onPress={() => setSource({ kind: 'bank', id: m.id, label: m.label })} icon="bank" title={m.label} subtitle={`Bank transfer · •••• ${m.last4}`} badge="Free" />
      ))}
      <SourceRow active={isActive({ kind: 'new-bank' })} onPress={() => setSource({ kind: 'new-bank' })} icon="bank-transfer" title="Bank transfer from any Qatar bank" subtitle="Free · arrives in up to 1 business day" badge="Free" />
      {methods.filter((m) => m.type === 'card').map((m) => (
        <SourceRow key={m.id} active={isActive({ kind: 'card', id: m.id, label: m.label })} onPress={() => setSource({ kind: 'card', id: m.id, label: m.label })} icon="credit-card-outline" title={`${m.label} •••• ${m.last4}`} subtitle="Instant · 1.5% card fee" />
      ))}
      <SourceRow active={isActive({ kind: 'new-card' })} onPress={() => setSource({ kind: 'new-card' })} icon="credit-card-plus-outline" title={t('debitCreditCard')} subtitle="Instant · 1.5% card fee" />

      <Card style={{ marginTop: spacing.md }}>
        <KeyValue label="Amount" value={`${formatAmount(amount)} QAR`} />
        <KeyValue label="Fee" value={fee ? `${formatAmount(fee)} QAR` : 'Free'} />
        <KeyValue label="You pay" value={`${formatAmount(amount + fee)} QAR`} strong last />
      </Card>
      <View style={styles.secure}>
        <Ionicons name="lock-closed" size={14} color={colors.textMuted} />
        <Text style={styles.secureText}>{t('encryptedTransactions')}</Text>
      </View>
    </Screen>
  );
}

interface SourceRowProps {
  active: boolean;
  onPress: () => void;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  subtitle: string;
  badge?: string;
}

function SourceRow({ active, onPress, icon, title, subtitle, badge }: SourceRowProps) {
  return (
    <Pressable style={[styles.source, active && styles.sourceActive]} onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: active }}>
      <View style={[styles.sourceIcon, active && { backgroundColor: colors.primary }]}>
        <MaterialCommunityIcons name={icon} size={20} color={active ? colors.white : colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.sourceTitle}>{title}</Text>
        <Text style={styles.sourceSub}>{subtitle}</Text>
      </View>
      {badge ? <Badge label={badge} tone="success" /> : null}
      <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={20} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: font.xs, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8 },
  amountRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  amount: { flex: 1, fontSize: 34, fontWeight: '800', color: colors.textStrong, outlineStyle: 'none' } as never,
  ccy: { fontSize: font.lg, fontWeight: '800', color: colors.textMuted },
  chips: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, flexWrap: 'wrap' },
  section: { fontSize: font.md, fontWeight: '800', color: colors.textStrong, marginTop: spacing.xl, marginBottom: spacing.sm },
  source: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.border, marginBottom: spacing.sm },
  sourceActive: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  sourceIcon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  sourceTitle: { fontWeight: '800', fontSize: font.md, color: colors.text },
  sourceSub: { fontSize: font.xs + 0.5, color: colors.textMuted, marginTop: 2 },
  secure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: spacing.lg },
  secureText: { color: colors.textMuted, fontSize: font.xs },
});
