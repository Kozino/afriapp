import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader, Button, Card, Notice, Screen } from '@/components/ui';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { copyToClipboard, shareText } from '@/utils/device';

export default function ReferralScreen() {
  const code = useAppStore((s) => s.profile?.referralCode ?? '');
  const message = `I use AfriSend to send money from Qatar to Africa. Sign up with my code ${code}.`;
  return (
    <Screen header={<AppHeader title="Invite friends" />}>
      <View style={styles.hero}>
        <View style={styles.icon}>
          <Ionicons name="gift" size={40} color={colors.white} />
        </View>
        <Text style={styles.title}>Bring your friends to AfriSend</Text>
        <Text style={styles.subtitle}>Share your code with friends and family in Qatar. Referral rewards will be announced at launch.</Text>
      </View>
      <Card style={styles.codeCard}>
        <Text style={styles.label}>YOUR CODE</Text>
        <Text style={styles.code} selectable>
          {code}
        </Text>
        <View style={styles.row}>
          <Button label="Copy" variant="secondary" icon="copy-outline" size="sm" onPress={() => copyToClipboard(code, 'Code')} style={{ flex: 1 }} />
          <Button label="Share" icon="share-social-outline" size="sm" onPress={() => shareText(message, 'Join AfriSend')} style={{ flex: 1 }} />
        </View>
      </Card>
      {['Share your code', 'Your friend signs up and verifies their ID', 'They complete their first transfer'].map((s, i) => (
        <View key={s} style={styles.step}>
          <View style={styles.num}>
            <Text style={styles.numText}>{i + 1}</Text>
          </View>
          <Text style={styles.stepText}>{s}</Text>
        </View>
      ))}
      <Notice>Rewards are not active in this demo. Terms will be published before launch.</Notice>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginVertical: spacing.xl, gap: spacing.sm },
  icon: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  title: { fontSize: font.xl, fontWeight: '800', color: colors.textStrong, textAlign: 'center' },
  subtitle: { fontSize: font.md, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
  codeCard: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xl },
  label: { fontSize: font.xs, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8 },
  code: { fontSize: 28, fontWeight: '800', color: colors.primary, letterSpacing: 2 },
  row: { flexDirection: 'row', gap: spacing.sm, alignSelf: 'stretch' },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  num: { width: 28, height: 28, borderRadius: radius.pill, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  numText: { color: colors.primary, fontWeight: '800' },
  stepText: { color: colors.textBody, fontSize: font.md, flex: 1 },
});
