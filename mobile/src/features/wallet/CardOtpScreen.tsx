import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AppHeader, Button, Card, KeyValue, Notice, OtpInput, Screen } from '@/components/ui';
import { config } from '@/constants/config';
import { cardFundingFee } from '@/constants/pricing';
import { useT } from '@/i18n';
import { api } from '@/services/api';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { formatAmount } from '@/utils/format';

/** 3-D Secure step for card top-ups. */
export default function CardOtpScreen() {
  const { t } = useT();
  const params = useLocalSearchParams<{ amount: string; cardId?: string; last4?: string; label?: string }>();
  const card = useAppStore((s) => s.paymentMethods.find((m) => m.id === params.cardId));
  const fundWithCard = useAppStore((s) => s.fundWithCard);
  const amount = Number(params.amount) || 0;
  const last4 = card?.last4 ?? params.last4 ?? '';
  const label = `${card?.label ?? params.label ?? 'Card'} •••• ${last4}`;
  const fee = cardFundingFee(amount);
  const [chargeId, setChargeId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.initiateCardCharge({ amount: amount + fee, last4 }).then((r) => setChargeId(r.chargeId));
  }, [amount, fee, last4]);

  const verify = async (value = code) => {
    if (!chargeId || value.length < 6) return;
    setLoading(true);
    setError(null);
    const ok = await api.confirmCardCharge(chargeId, value);
    setLoading(false);
    if (!ok) {
      setError('The code is not correct. Try again.');
      setCode('');
      return;
    }
    const tx = fundWithCard(amount, label);
    router.replace({ pathname: '/fund/success', params: { id: tx.id } });
  };

  return (
    <Screen header={<AppHeader title="Card verification" />} footer={<Button label={t('verify')} onPress={() => verify()} loading={loading} disabled={code.length < 6 || !chargeId} />}>
      <View style={styles.badge}>
        <Ionicons name="shield-checkmark" size={14} color={colors.primary} />
        <Text style={styles.badgeText}>3-D Secure</Text>
      </View>
      <Text style={styles.title}>{t('enterOtp')}</Text>
      <Text style={styles.subtitle}>Your card issuer sent a 6-digit code to the phone number linked to {label}.</Text>
      <Card style={{ marginBottom: spacing.xl }}>
        <KeyValue label="Top-up" value={`${formatAmount(amount)} QAR`} />
        <KeyValue label="Card fee (1.5%)" value={`${formatAmount(fee)} QAR`} />
        <KeyValue label="Charged to card" value={`${formatAmount(amount + fee)} QAR`} strong last />
      </Card>
      {chargeId ? (
        <OtpInput
          value={code}
          onChange={(v) => {
            setError(null);
            setCode(v);
            if (v.length === 6) void verify(v);
          }}
          error={!!error}
        />
      ) : (
        <ActivityIndicator color={colors.primary} />
      )}
      {error ? <View style={{ marginTop: spacing.lg }}><Notice tone="danger">{error}</Notice></View> : null}
      {config.isDemo ? <Text style={styles.demo}>Demo code: {config.demoOtp}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: colors.primarySoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  badgeText: { color: colors.primary, fontWeight: '800', fontSize: font.xs },
  title: { fontSize: font.xxl, fontWeight: '800', color: colors.textStrong, marginTop: spacing.lg },
  subtitle: { fontSize: font.md, color: colors.textMuted, marginTop: 6, marginBottom: spacing.xl, lineHeight: 20 },
  demo: { textAlign: 'center', color: colors.warning, fontWeight: '700', marginTop: spacing.lg, fontSize: font.sm },
});
