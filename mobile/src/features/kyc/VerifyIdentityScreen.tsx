import { Feather, MaterialIcons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader, Badge, Button, Card, HeaderIconButton, Screen } from '@/components/ui';
import { TIER_LIMITS } from '@/constants/pricing';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';

/** KYC entry: explains what is needed, or shows the current verification status. */
export default function VerifyIdentityScreen() {
  const { t } = useT();
  const kyc = useAppStore((s) => s.kyc);
  const verified = kyc.tier >= 1;

  return (
    <Screen
      header={<AppHeader title="Identity verification" right={<HeaderIconButton icon="help-circle-outline" label="Help" onPress={() => router.push('/support/faq')} />} />}
      footer={
        verified ? (
          kyc.tier < 2 ? <Button label="Upgrade to Tier 2" onPress={() => router.push('/kyc/upgrade')} /> : <Button label="View my limits" variant="secondary" onPress={() => router.push('/kyc/tiers')} />
        ) : (
          <Button label={t('startVerification')} icon="arrow-forward" iconPosition="right" onPress={() => router.push('/kyc/documents')} testID="kyc-start" />
        )
      }
    >
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <MaterialIcons name={verified ? 'verified-user' : 'badge'} size={44} color={colors.primary} />
        </View>
        <Text style={styles.title}>{verified ? 'You are verified' : t('verifyIdentity')}</Text>
        <Text style={styles.subtitle}>
          {verified
            ? `${TIER_LIMITS[kyc.tier].name}: send up to ${TIER_LIMITS[kyc.tier].monthly.toLocaleString()} QAR a month.`
            : 'Qatar regulations require us to confirm who you are before you send money. It takes about 2 minutes.'}
        </Text>
        {verified ? <Badge label="Approved" tone="success" icon="checkmark-circle" /> : kyc.status === 'rejected' ? <Badge label="Action needed" tone="danger" /> : null}
      </View>

      {!verified ? (
        <>
          <Card style={styles.doc}>
            <View style={styles.docIcon}>
              <MaterialIcons name="badge" size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.docLabel}>REQUIRED DOCUMENT</Text>
              <Text style={styles.docTitle}>{t('qatarId')} or passport</Text>
              <Text style={styles.docDesc}>{t('ensurePhysicalCard')}</Text>
            </View>
          </Card>
          <View style={styles.features}>
            <Feature icon="camera" title={t('quickScan')} desc="Photo of your ID and a selfie" />
            <Feature icon="lock" title={t('secureData')} desc={t('encryptedProtection')} />
          </View>
        </>
      ) : null}

      <Text style={styles.terms}>
        By continuing you agree that AfriSend and its verification partner process your ID data as described in our{' '}
        <Link href={{ pathname: '/legal/[doc]', params: { doc: 'privacy' } }} style={styles.link}>
          Privacy Policy
        </Link>
        .
      </Text>
    </Screen>
  );
}

function Feature({ icon, title, desc }: { icon: keyof typeof Feather.glyphMap; title: string; desc: string }) {
  return (
    <Card style={styles.feature}>
      <View style={styles.featureIcon}>
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDesc}>{desc}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginVertical: spacing.xl, gap: spacing.sm },
  heroIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  title: { fontSize: font.xxl, fontWeight: '800', color: colors.textStrong, textAlign: 'center' },
  subtitle: { fontSize: font.md, color: colors.textMuted, textAlign: 'center', lineHeight: 20, paddingHorizontal: spacing.md },
  doc: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  docIcon: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  docLabel: { fontSize: 10, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8 },
  docTitle: { fontSize: font.md, fontWeight: '800', color: colors.text, marginTop: 2 },
  docDesc: { fontSize: font.xs + 0.5, color: colors.textMuted, marginTop: 2 },
  features: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  feature: { flex: 1, gap: 4 },
  featureIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  featureTitle: { fontWeight: '800', color: colors.text, fontSize: font.sm },
  featureDesc: { color: colors.textMuted, fontSize: font.xs },
  terms: { fontSize: font.xs, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl, lineHeight: 16 },
  link: { color: colors.primary, fontWeight: '700' },
});
