import { AntDesign, Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, Screen } from '@/components/ui';
import { TIER_LIMITS } from '@/constants/pricing';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';

export function KycSuccessScreen() {
  const { t } = useT();
  const tier = useAppStore((s) => s.kyc.tier);
  const limits = TIER_LIMITS[tier];
  return (
    <Screen
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button label={t('goToDashboard')} icon="arrow-forward" iconPosition="right" onPress={() => router.dismissTo('/home')} testID="kyc-done" />
          <Button label="See my limits" variant="ghost" onPress={() => router.replace('/kyc/tiers')} />
        </View>
      }
    >
      <View style={styles.top}>
        <View style={styles.ring}>
          <View style={styles.circle}>
            <AntDesign name="check" size={40} color={colors.white} />
          </View>
        </View>
        <Text style={styles.title}>{t('verificationSuccessful')}</Text>
        <Text style={styles.subtitle}>{t('verificationSuccessSubtitle')}</Text>
      </View>
      <View style={styles.statusRow}>
        <Card style={styles.status}>
          <MaterialIcons name="verified-user" size={18} color={colors.primary} />
          <Text style={styles.statusLabel}>{t('identityStatus')}</Text>
          <Text style={[styles.statusValue, { color: colors.primary }]}>{t('confirmed')}</Text>
        </Card>
        <Card style={styles.status}>
          <MaterialIcons name="speed" size={18} color={colors.warning} />
          <Text style={styles.statusLabel}>Your level</Text>
          <Text style={[styles.statusValue, { color: colors.warning }]}>{limits.name}</Text>
        </Card>
      </View>
      <View style={styles.info}>
        <Feather name="info" size={16} color={colors.primary} />
        <Text style={styles.infoText}>
          You can now send up to {limits.monthly.toLocaleString()} QAR a month ({limits.perTransaction.toLocaleString()} QAR per transfer).
          {tier < 2 ? ' Upgrade to Tier 2 any time for higher limits.' : ''}
        </Text>
      </View>
    </Screen>
  );
}

export function KycFailedScreen() {
  const { t } = useT();
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  return (
    <Screen
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button label={t('tryAgain')} onPress={() => router.replace('/kyc/documents')} />
          <Button label={t('contactSupport')} variant="outline" onPress={() => router.push({ pathname: '/support/new', params: { category: 'account' } })} />
        </View>
      }
    >
      <View style={styles.top}>
        <View style={[styles.ring, { backgroundColor: colors.dangerSoft }]}>
          <MaterialIcons name="error-outline" size={56} color={colors.danger} />
        </View>
        <Text style={styles.title}>{t('verificationFailed')}</Text>
        <Text style={styles.subtitle}>{reason ?? t('verificationFailedDesc')}</Text>
      </View>
      <Card>
        <Text style={styles.tipsTitle}>{t('tipsTitle')}</Text>
        {(['tip1', 'tip2', 'tip3'] as const).map((k) => (
          <View key={k} style={styles.tip}>
            <Ionicons name="checkmark-circle" size={18} color={colors.successBright} />
            <Text style={styles.tipText}>{t(k)}</Text>
          </View>
        ))}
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
  statusRow: { flexDirection: 'row', gap: spacing.md },
  status: { flex: 1, gap: 4 },
  statusLabel: { fontSize: font.xs, color: colors.textMuted, marginTop: 4 },
  statusValue: { fontSize: font.md, fontWeight: '800' },
  info: { flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.primaryTint, padding: spacing.md, borderRadius: radius.md, marginTop: spacing.lg },
  infoText: { flex: 1, color: colors.textBody, fontSize: font.sm, lineHeight: 18 },
  tipsTitle: { fontWeight: '800', fontSize: font.md, color: colors.text, marginBottom: spacing.sm },
  tip: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', paddingVertical: 6 },
  tipText: { flex: 1, color: colors.textBody, fontSize: font.md },
});
