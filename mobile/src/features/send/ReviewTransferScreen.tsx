import { Ionicons } from '@expo/vector-icons';
import { Link, Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { dialog } from '@/components/feedback/dialogStore';
import { PinConfirmSheet } from '@/components/domain/PinConfirmSheet';
import { PAYOUT_LABEL } from '@/components/domain/TransactionRow';
import { AppHeader, Avatar, Badge, Button, Card, KeyValue, Notice, Screen } from '@/components/ui';
import { getCorridor } from '@/constants/corridors';
import { purposeLabel, relationshipLabel } from '@/constants/lists';
import { transferFee } from '@/constants/pricing';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { formatAmount, formatRate, maskAccount } from '@/utils/format';

/** Step 2: everything the customer agrees to, with a guaranteed-rate countdown. */
export default function ReviewTransferScreen() {
  const { t } = useT();
  const draft = useAppStore((s) => s.transferDraft);
  const ben = useAppStore((s) => s.beneficiaries.find((b) => b.id === s.transferDraft.beneficiaryId));
  const submitTransfer = useAppStore((s) => s.submitTransfer);
  const [pinOpen, setPinOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!ben || !draft.amount || !draft.rate || !draft.payoutMethod) return <Redirect href="/send" />;

  const corridor = getCorridor(ben.country);
  const fee = transferFee(draft.amount, draft.payoutMethod);
  const total = draft.amount + fee;
  const payout = draft.amount * draft.rate;
  const secondsLeft = Math.max(0, Math.round(((draft.quoteExpiresAt ?? 0) - now) / 1000));
  const expired = secondsLeft === 0;
  const account = ben.accountNumber ?? ben.mobileNumber ?? ben.phone ?? '';
  const institution = ben.bankName ?? ben.mobileProvider ?? ben.cashPartner ?? '';

  const send = async () => {
    setSubmitting(true);
    const res = await submitTransfer();
    setSubmitting(false);
    if (!res.ok) {
      dialog({ title: 'Transfer not sent', message: res.error, icon: 'danger' });
      return;
    }
    router.replace({ pathname: '/send/processing', params: { id: res.data.id } });
  };

  return (
    <Screen
      header={<AppHeader title={t('reviewTransfer')} />}
      footer={
        expired ? (
          <Button label="Refresh rate" icon="refresh" onPress={() => router.back()} />
        ) : (
          <Button label={`${t('confirmSend')} · ${formatAmount(total)} QAR`} icon="lock-closed" onPress={() => setPinOpen(true)} loading={submitting} testID="confirm-send" />
        )
      }
    >
      <View style={styles.quote}>
        <Ionicons name="time-outline" size={16} color={expired ? colors.danger : colors.success} />
        <Text style={[styles.quoteText, expired && { color: colors.danger }]}>
          {expired ? 'Rate guarantee expired' : `Rate guaranteed for ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`}
        </Text>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroLabel}>{ben.fullName.split(' ')[0]} receives</Text>
        <Text style={styles.heroAmount}>
          {formatAmount(payout)} <Text style={styles.heroCcy}>{corridor.currency}</Text>
        </Text>
        <Badge label={`${PAYOUT_LABEL[draft.payoutMethod]} · ${corridor.delivery[draft.payoutMethod]}`} tone="success" icon="flash" />
      </View>

      <Text style={styles.section}>{t('recipientDetails')}</Text>
      <Card>
        <View style={styles.recipientRow}>
          <Avatar name={ben.fullName} badge={corridor.flag} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{ben.verifiedName ?? ben.fullName}</Text>
            <Text style={styles.sub}>{relationshipLabel(ben.relationship)}</Text>
          </View>
          {ben.verifiedName ? <Badge label="Name verified" tone="success" icon="checkmark-circle" /> : null}
        </View>
        <KeyValue label="Country" value={`${corridor.flag} ${corridor.country}`} />
        <KeyValue label={draft.payoutMethod === 'bank' ? 'Bank' : draft.payoutMethod === 'mobile' ? 'Provider' : 'Pickup partner'} value={institution} />
        <KeyValue label={draft.payoutMethod === 'cash' ? 'Recipient phone' : 'Account'} value={maskAccount(account)} last />
      </Card>

      <Text style={styles.section}>{t('transferDetails')}</Text>
      <Card>
        <KeyValue label={t('sendingAmount')} value={`${formatAmount(draft.amount)} QAR`} />
        <KeyValue label={t('fees')} value={fee === 0 ? 'Free' : `${formatAmount(fee)} QAR`} />
        <KeyValue label={t('exchangeRate')} value={`1 QAR = ${formatRate(draft.rate)} ${corridor.currency}`} />
        <KeyValue label="Purpose" value={purposeLabel(draft.purpose)} />
        <KeyValue label={t('paymentSource')} value="AfriSend wallet" />
        <KeyValue label={t('totalToDebit')} value={`${formatAmount(total)} QAR`} strong last />
      </Card>

      <View style={{ marginTop: spacing.lg }}>
        <Notice tone="info" title="Before you send">
          <Text style={styles.noticeText}>
            Check the recipient details carefully: money sent to the wrong account may not be recoverable. You can cancel while the transfer is still processing. See our{' '}
            <Link href={{ pathname: '/legal/[doc]', params: { doc: 'fees' } }} style={styles.link}>
              fees & exchange rates
            </Link>{' '}
            and{' '}
            <Link href={{ pathname: '/legal/[doc]', params: { doc: 'refunds' } }} style={styles.link}>
              cancellation policy
            </Link>
            .
          </Text>
        </Notice>
      </View>

      <PinConfirmSheet visible={pinOpen} onClose={() => setPinOpen(false)} onConfirmed={send} title="Approve transfer" subtitle={`Send ${formatAmount(total)} QAR to ${ben.fullName}`} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  quote: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: colors.border },
  quoteText: { fontSize: font.sm, fontWeight: '700', color: colors.success },
  hero: { alignItems: 'center', marginVertical: spacing.xl, gap: spacing.sm },
  heroLabel: { fontSize: font.md, color: colors.textMuted, fontWeight: '600' },
  heroAmount: { fontSize: 32, fontWeight: '800', color: colors.primary },
  heroCcy: { fontSize: font.lg, color: colors.textStrong },
  section: { fontSize: font.md, fontWeight: '800', color: colors.textStrong, marginTop: spacing.lg, marginBottom: spacing.sm },
  recipientRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  name: { fontWeight: '800', fontSize: font.md, color: colors.text },
  sub: { color: colors.textMuted, fontSize: font.xs + 0.5 },
  noticeText: { fontSize: font.sm, color: colors.textBody, lineHeight: 18 },
  link: { color: colors.primary, fontWeight: '800' },
});
