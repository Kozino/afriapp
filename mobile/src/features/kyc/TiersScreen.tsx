import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader, Badge, Button, Card, KeyValue, ProgressBar, Screen } from '@/components/ui';
import { TIER_LIMITS } from '@/constants/pricing';
import { monthlySent, useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import type { KycTier } from '@/types/models';
import { formatAmount } from '@/utils/format';

/** Limits & verification levels. */
export default function TiersScreen() {
  const kyc = useAppStore((s) => s.kyc);
  const transactions = useAppStore((s) => s.transactions);
  const used = monthlySent(transactions);
  const current = TIER_LIMITS[kyc.tier];

  return (
    <Screen header={<AppHeader title="Limits & verification" />}>
      <Card>
        <Text style={styles.label}>YOUR LEVEL</Text>
        <Text style={styles.level}>{current.name}</Text>
        {kyc.tier > 0 ? (
          <>
            <View style={{ marginVertical: spacing.md }}>
              <ProgressBar value={used / current.monthly} />
            </View>
            <KeyValue label="Sent this month" value={`${formatAmount(used)} QAR`} />
            <KeyValue label="Remaining this month" value={`${formatAmount(Math.max(0, current.monthly - used))} QAR`} />
            <KeyValue label="Per transfer" value={`${formatAmount(current.perTransaction, 0)} QAR`} last />
          </>
        ) : (
          <Text style={styles.desc}>Verify your identity to start sending money.</Text>
        )}
      </Card>

      {([0, 1, 2] as KycTier[]).map((tier) => {
        const l = TIER_LIMITS[tier];
        const isCurrent = tier === kyc.tier;
        const done = tier <= kyc.tier;
        return (
          <Card key={tier} style={[styles.tier, isCurrent && styles.tierCurrent]}>
            <View style={styles.tierHead}>
              <Text style={styles.tierName}>{l.name}</Text>
              {isCurrent ? <Badge label="Current" /> : done ? <Badge label="Done" tone="success" /> : null}
            </View>
            <Text style={styles.tierLimit}>
              {tier === 0 ? 'Browse and add recipients only' : `${formatAmount(l.monthly, 0)} QAR / month · ${formatAmount(l.perTransaction, 0)} QAR per transfer`}
            </Text>
            {l.requirements.map((r) => (
              <View key={r} style={styles.req}>
                <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={done ? colors.success : colors.textSubtle} />
                <Text style={styles.reqText}>{r}</Text>
              </View>
            ))}
          </Card>
        );
      })}

      <View style={{ marginTop: spacing.lg }}>
        {kyc.tier === 0 ? <Button label="Verify my identity" onPress={() => router.push('/kyc')} /> : kyc.tier === 1 ? <Button label="Upgrade to Tier 2" onPress={() => router.push('/kyc/upgrade')} /> : null}
      </View>
      <Text style={styles.note}>Limits follow Qatar Central Bank customer due diligence rules and may be reviewed at any time.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: font.xs, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8 },
  level: { fontSize: font.xl, fontWeight: '800', color: colors.primary, marginTop: 4 },
  desc: { color: colors.textMuted, marginTop: spacing.sm },
  tier: { marginTop: spacing.md, gap: 6 },
  tierCurrent: { borderColor: colors.primary, borderWidth: 1.5 },
  tierHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tierName: { fontWeight: '800', fontSize: font.base, color: colors.text },
  tierLimit: { color: colors.textMuted, fontSize: font.sm, marginBottom: 4 },
  req: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  reqText: { color: colors.textBody, fontSize: font.sm, flex: 1 },
  note: { color: colors.textMuted, fontSize: font.xs, textAlign: 'center', marginTop: spacing.lg, lineHeight: 16 },
});
