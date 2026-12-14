import { Icon } from '@/components/ui/Icon';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader, Card, FlagRound, HeaderIconButton, Screen, SelectSheet } from '@/components/ui';
import { CORRIDORS, getCorridor } from '@/constants/corridors';
import { customerRate, FX_MARGIN, transferFee } from '@/constants/pricing';
import { colors, font, radius, spacing } from '@/theme';
import type { CountryCode } from '@/types/models';
import { formatAmount, formatRate, sanitizeAmountInput } from '@/utils/format';
import { simulatedChange24h, simulatedRate } from '@/utils/rates';

/** Live rate board plus a "how much will they get" calculator. */
export default function RatesScreen() {
  const [tick, setTick] = useState(0);
  const [amount, setAmount] = useState('1000');
  const [country, setCountry] = useState<CountryCode>('NG');
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 15000);
    return () => clearInterval(id);
  }, []);

  const rows = useMemo(
    () =>
      CORRIDORS.map((c) => ({
        c,
        rate: customerRate(simulatedRate(c.code)),
        change: simulatedChange24h(c.code),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tick],
  );

  const corridor = getCorridor(country);
  const rate = customerRate(simulatedRate(country));
  const qar = Number(amount) || 0;
  const fee = qar ? transferFee(qar, 'mobile') : 0;

  return (
    <Screen header={<AppHeader title="Exchange rates" right={<HeaderIconButton icon="notifications-outline" label="Rate alerts" onPress={() => router.push('/rates/alerts')} />} />}>
      <Card>
        <Text style={styles.label}>YOU SEND</Text>
        <View style={styles.calcRow}>
          <TextInput value={amount} onChangeText={(v) => setAmount(sanitizeAmountInput(v))} keyboardType="decimal-pad" style={styles.input} accessibilityLabel="Amount in QAR" />
          <Text style={styles.ccy}>🇶🇦 QAR</Text>
        </View>
        <View style={styles.divider} />
        <Text style={styles.label}>THEY RECEIVE</Text>
        <View style={styles.calcRow}>
          <Text style={[styles.input, { color: colors.primary }]} numberOfLines={1} adjustsFontSizeToFit>
            {formatAmount(qar * rate)}
          </Text>
          <Pressable style={styles.ccyBtn} onPress={() => setPickerOpen(true)} accessibilityRole="button" accessibilityLabel="Change currency">
            <Text style={styles.ccy}>
              {corridor.flag} {corridor.currency}
            </Text>
            <Icon name="chevron-down" size={16} color={colors.textMuted} />
          </Pressable>
        </View>
        <Text style={styles.calcNote}>
          1 QAR = {formatRate(rate)} {corridor.currency} · fee from {formatAmount(fee)} QAR
        </Text>
        <Pressable style={styles.sendBtn} onPress={() => router.push({ pathname: '/send', params: { country } })} accessibilityRole="button">
          <Text style={styles.sendText}>Send to {corridor.country}</Text>
          <Icon name="arrow-forward" size={16} color={colors.white} />
        </Pressable>
      </Card>

      <Text style={styles.section}>All corridors</Text>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {rows.map(({ c, rate: r, change }, i) => (
          <Pressable key={c.code} style={[styles.row, i < rows.length - 1 && styles.rowDivider]} onPress={() => setCountry(c.code)} accessibilityRole="button">
            <FlagRound code={c.code} size={28} ring="transparent" />
            <View style={{ flex: 1 }}>
              <Text style={styles.country}>{c.country}</Text>
              <Text style={styles.code}>QAR → {c.currency}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.rate}>{formatRate(r)}</Text>
              <Text style={[styles.change, change < 0 && { color: colors.danger }]}>
                {change >= 0 ? '▲' : '▼'} {Math.abs(change).toFixed(2)}%
              </Text>
            </View>
          </Pressable>
        ))}
      </Card>
      <Text style={styles.footnote}>
        Rates include our exchange margin of {(FX_MARGIN * 100).toFixed(1)}% over the mid-market rate and refresh every 15 seconds. The rate you get is locked when you review your transfer. Demo rates are simulated.
      </Text>

      <SelectSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Receive currency"
        searchable
        options={CORRIDORS.map((c) => ({ value: c.code, label: `${c.country}`, description: c.currency, left: <FlagRound code={c.code} size={28} ring="transparent" /> }))}
        selected={country}
        onSelect={(v) => setCountry(v as CountryCode)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: font.xs, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8 },
  calcRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: 4 },
  input: { flex: 1, fontSize: 28, fontWeight: '800', color: colors.textStrong, outlineStyle: 'none' } as never,
  ccy: { fontWeight: '800', fontSize: font.md, color: colors.text },
  ccyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.background, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 },
  divider: { height: 1, backgroundColor: colors.borderSoft, marginVertical: spacing.md },
  calcNote: { color: colors.textMuted, fontSize: font.xs + 0.5, marginTop: spacing.sm },
  sendBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 12, marginTop: spacing.lg },
  sendText: { color: colors.white, fontWeight: '800' },
  section: { fontSize: font.md, fontWeight: '800', color: colors.textStrong, marginTop: spacing.xl, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 12 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  country: { fontWeight: '800', color: colors.text, fontSize: font.md },
  code: { color: colors.textMuted, fontSize: font.xs },
  rate: { fontWeight: '800', color: colors.textStrong, fontSize: font.md },
  change: { fontSize: font.xs, fontWeight: '700', color: colors.success },
  footnote: { color: colors.textMuted, fontSize: font.xs, marginTop: spacing.md, lineHeight: 16 },
});
