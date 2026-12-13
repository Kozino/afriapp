import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { dialog } from '@/components/feedback/dialogStore';
import { PAYOUT_LABEL } from '@/components/domain/TransactionRow';
import { AppHeader, Avatar, Button, Card, Chip, KeyValue, Notice, Screen, SelectField, SelectSheet } from '@/components/ui';
import { getCorridor } from '@/constants/corridors';
import { PURPOSES, purposeLabel } from '@/constants/lists';
import { customerRate, FREE_TRANSFER_THRESHOLD, MIN_TRANSFER_QAR, QUOTE_VALIDITY_SECONDS, transferFee } from '@/constants/pricing';
import { useT } from '@/i18n';
import { checkLimits, useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import type { TransferPurpose } from '@/types/models';
import { formatAmount, formatRate, maskAccount, sanitizeAmountInput } from '@/utils/format';
import { simulatedRate } from '@/utils/rates';

const QUICK = [100, 500, 1000];

/** Step 1 of sending: recipient, amount, purpose. Shows fee and payout live. */
export default function SendAmountScreen() {
  const { t } = useT();
  const params = useLocalSearchParams<{ beneficiaryId?: string; country?: string }>();
  const beneficiaries = useAppStore((s) => s.beneficiaries);
  const balance = useAppStore((s) => s.balance);
  const kyc = useAppStore((s) => s.kyc);
  const transactions = useAppStore((s) => s.transactions);
  const draft = useAppStore((s) => s.transferDraft);
  const setDraft = useAppStore((s) => s.setTransferDraft);
  const resetDraft = useAppStore((s) => s.resetTransferDraft);

  const initialBen =
    params.beneficiaryId ??
    (params.country ? beneficiaries.find((b) => b.country === params.country)?.id : undefined) ??
    draft.beneficiaryId;

  const [amountText, setAmountText] = useState(draft.amount ? String(draft.amount) : '');
  const [purpose, setPurpose] = useState<TransferPurpose | undefined>(draft.purpose);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [purposeOpen, setPurposeOpen] = useState(false);

  // Entering from a shortcut (quick send, rate ticker, alert) starts a fresh draft for that recipient.
  useEffect(() => {
    if (params.beneficiaryId || params.country) {
      resetDraft();
      if (initialBen) setDraft({ beneficiaryId: initialBen });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The selected recipient lives in the shared draft, so recipients created
  // on the "add recipient" screen come back selected.
  const beneficiaryId = draft.beneficiaryId ?? initialBen;
  const selectRecipient = (id: string) => {
    const b = beneficiaries.find((x) => x.id === id);
    setDraft({ beneficiaryId: id, payoutMethod: b?.payoutMethod });
  };

  const ben = beneficiaries.find((b) => b.id === beneficiaryId);
  const corridor = getCorridor(ben?.country ?? params.country);
  const method = ben ? (draft.beneficiaryId === ben.id && draft.payoutMethod ? draft.payoutMethod : ben.payoutMethod) : 'bank';
  const rate = customerRate(simulatedRate(corridor.code));
  const amount = Number(amountText) || 0;
  const fee = amount > 0 ? transferFee(amount, method) : 0;
  const total = amount + fee;
  const payout = amount * rate;

  const error = useMemo(() => {
    if (!amount) return null;
    if (amount < MIN_TRANSFER_QAR) return `The minimum transfer is ${MIN_TRANSFER_QAR} QAR.`;
    if (kyc.tier > 0) {
      const limitErr = checkLimits({ kyc, transactions }, amount);
      if (limitErr) return limitErr;
    }
    if (total > balance) return `Insufficient balance. You need ${formatAmount(total - balance)} QAR more.`;
    return null;
  }, [amount, total, balance, kyc, transactions]);

  const canContinue = !!ben && amount >= MIN_TRANSFER_QAR && !!purpose && !error;

  const onContinue = () => {
    if (kyc.tier === 0) {
      dialog({
        title: 'Verify your identity first',
        message: 'Qatar regulations require us to verify your ID before you can send money.',
        icon: 'warning',
        actions: [
          { label: 'Later', style: 'cancel' },
          { label: 'Verify now', onPress: () => router.push('/kyc') },
        ],
      });
      return;
    }
    if (!ben || !purpose) return;
    setDraft({
      beneficiaryId: ben.id,
      amount,
      purpose,
      payoutMethod: method,
      rate,
      quoteExpiresAt: Date.now() + QUOTE_VALIDITY_SECONDS * 1000,
    });
    router.push('/send/review');
  };

  return (
    <Screen
      header={<AppHeader title={t('sendMoney')} />}
      footer={<Button label="Review transfer" onPress={onContinue} disabled={!canContinue} testID="send-continue" />}
    >
      {/* Recipient */}
      <Text style={styles.label}>RECIPIENT</Text>
      <Pressable style={styles.recipient} onPress={() => setPickerOpen(true)} accessibilityRole="button" testID="pick-recipient">
        {ben ? (
          <>
            <Avatar name={ben.fullName} badge={corridor.flag} />
            <View style={{ flex: 1 }}>
              <Text style={styles.recipientName}>{ben.fullName}</Text>
              <Text style={styles.recipientSub}>
                {ben.bankName ?? ben.mobileProvider ?? ben.cashPartner} · {maskAccount(ben.accountNumber ?? ben.mobileNumber ?? ben.phone)}
              </Text>
            </View>
            <Text style={styles.change}>{t('change')}</Text>
          </>
        ) : (
          <>
            <View style={styles.emptyAvatar}>
              <Ionicons name="person-add-outline" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.recipientName, { flex: 1 }]}>Choose who you are sending to</Text>
            <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
          </>
        )}
      </Pressable>

      {/* Amount */}
      <Card style={styles.amountCard}>
        <View style={styles.amountHead}>
          <Text style={styles.label}>{t('youSend')}</Text>
          <Text style={styles.balance}>Wallet: {formatAmount(balance)} QAR</Text>
        </View>
        <View style={styles.amountRow}>
          <TextInput
            value={amountText}
            onChangeText={(v) => setAmountText(sanitizeAmountInput(v))}
            placeholder="0.00"
            placeholderTextColor={colors.textSubtle}
            keyboardType="decimal-pad"
            style={styles.amountInput}
            accessibilityLabel="Amount in QAR"
            testID="amount-input"
          />
          <View style={styles.ccy}>
            <Text>🇶🇦</Text>
            <Text style={styles.ccyText}>QAR</Text>
          </View>
        </View>
        <View style={styles.quick}>
          {QUICK.map((v) => (
            <Chip key={v} label={`+${v}`} onPress={() => setAmountText(String((Number(amountText) || 0) + v))} />
          ))}
          <Chip label="Max" onPress={() => setAmountText(String(Math.max(0, Math.floor(balance - transferFee(balance, method)))))} />
        </View>

        <View style={styles.breakdown}>
          <KeyValue label={t('transferFee')} value={amount >= FREE_TRANSFER_THRESHOLD ? 'Free' : `${formatAmount(fee)} QAR`} />
          <KeyValue label={t('exchangeRate')} value={`1 QAR = ${formatRate(rate)} ${corridor.currency}`} />
          <KeyValue label={t('deliverySpeed')} value={corridor.delivery[method]} />
          <KeyValue label="Total to pay" value={`${formatAmount(total)} QAR`} strong last />
        </View>

        <View style={styles.receive}>
          <Text style={styles.label}>{t('recipientGets')}</Text>
          <View style={styles.receiveRow}>
            <Text style={styles.receiveAmount} numberOfLines={1} adjustsFontSizeToFit testID="payout-amount">
              {formatAmount(payout)}
            </Text>
            <Text style={styles.receiveCcy}>
              {corridor.flag} {corridor.currency}
            </Text>
          </View>
        </View>
      </Card>

      {error ? <Notice tone="danger">{error}</Notice> : null}
      {error?.startsWith('Insufficient') ? <Button label="Add funds" variant="secondary" icon="add" size="sm" onPress={() => router.push('/fund')} style={{ marginTop: spacing.sm }} /> : null}

      {ben ? (
        <Pressable style={styles.methodRow} onPress={() => router.push({ pathname: '/send/method', params: { beneficiaryId: ben.id } })} accessibilityRole="button">
          <Ionicons name={method === 'bank' ? 'business-outline' : method === 'mobile' ? 'phone-portrait-outline' : 'storefront-outline'} size={18} color={colors.primary} />
          <Text style={styles.methodText}>
            {t('deliveryMethod')}: <Text style={{ fontWeight: '800' }}>{PAYOUT_LABEL[method]}</Text>
          </Text>
          <Text style={styles.change}>{t('change')}</Text>
        </Pressable>
      ) : null}

      <View style={{ marginTop: spacing.lg }}>
        <SelectField label="Purpose of transfer" value={purpose ? purposeLabel(purpose) : undefined} placeholder="Required by regulation" onPress={() => setPurposeOpen(true)} />
      </View>

      <SelectSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Send to"
        searchable={beneficiaries.length > 6}
        options={[
          ...beneficiaries.map((b) => ({
            value: b.id,
            label: b.fullName,
            description: `${getCorridor(b.country).country} · ${b.bankName ?? b.mobileProvider ?? b.cashPartner}`,
            left: <Avatar name={b.fullName} size={38} badge={getCorridor(b.country).flag} />,
          })),
          { value: '__new', label: 'Add a new recipient', left: <View style={styles.emptyAvatarSmall}><Ionicons name="add" size={20} color={colors.primary} /></View> },
        ]}
        selected={beneficiaryId}
        onSelect={(v) => (v === '__new' ? router.push({ pathname: '/beneficiaries/new', params: { returnTo: 'send' } }) : selectRecipient(v))}
      />
      <SelectSheet
        visible={purposeOpen}
        onClose={() => setPurposeOpen(false)}
        title="Purpose of transfer"
        options={PURPOSES.map((p) => ({ value: p.value, label: p.label }))}
        selected={purpose}
        onSelect={setPurpose}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: font.xs, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8, marginBottom: spacing.sm },
  recipient: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.lg },
  recipientName: { fontSize: font.md, fontWeight: '800', color: colors.text },
  recipientSub: { fontSize: font.xs + 0.5, color: colors.textMuted, marginTop: 2 },
  change: { color: colors.primary, fontWeight: '800', fontSize: font.sm },
  emptyAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  emptyAvatarSmall: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  amountCard: { marginBottom: spacing.md },
  amountHead: { flexDirection: 'row', justifyContent: 'space-between' },
  balance: { fontSize: font.xs, color: colors.textMuted, fontWeight: '600' },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  amountInput: { flex: 1, fontSize: 34, fontWeight: '800', color: colors.textStrong, paddingVertical: 4, outlineStyle: 'none' } as never,
  ccy: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.background, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill },
  ccyText: { fontWeight: '800', color: colors.text },
  quick: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, flexWrap: 'wrap' },
  breakdown: { marginTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.borderSoft, paddingTop: spacing.xs },
  receive: { marginTop: spacing.md, backgroundColor: colors.primaryTint, borderRadius: radius.md, padding: spacing.md },
  receiveRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  receiveAmount: { flex: 1, fontSize: 28, fontWeight: '800', color: colors.primary },
  receiveCcy: { fontWeight: '800', color: colors.textStrong, fontSize: font.md },
  methodRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md, borderWidth: 1, borderColor: colors.border },
  methodText: { flex: 1, color: colors.textBody, fontSize: font.sm },
});
