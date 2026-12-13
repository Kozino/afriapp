import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader, Card, KeyValue, Screen } from '@/components/ui';
import { config } from '@/constants/config';
import { colors, font, spacing } from '@/theme';

/** Explains to reviewers what is real and what is simulated in this MVP. */
export default function AboutDemoScreen() {
  return (
    <Screen header={<AppHeader title="About this demo" backIcon="close" />}>
      <View style={styles.hero}>
        <Ionicons name="flask" size={36} color={colors.warning} />
        <Text style={styles.title}>AfriSend MVP</Text>
        <Text style={styles.subtitle}>A working prototype of the customer app. It shows the full product experience before the licensed backend is connected.</Text>
      </View>

      <Text style={styles.section}>What is simulated</Text>
      <Card>
        {[
          'No real money moves. Balances, top-ups and payouts are simulated on this device.',
          'One-time codes are not sent by SMS or email. Use the demo code instead.',
          'Exchange rates are realistic but simulated.',
          'Identity checks are approved automatically.',
          'Support replies come from a scripted demo agent.',
        ].map((s) => (
          <Bullet key={s} text={s} />
        ))}
      </Card>

      <Text style={styles.section}>Demo credentials</Text>
      <Card>
        <KeyValue label="Email" value={config.demoAccount.email} />
        <KeyValue label="Password" value={config.demoAccount.password} />
        <KeyValue label="One-time code" value={config.demoOtp} />
        <KeyValue label="Transaction PIN" value={config.demoAccount.pin} last />
      </Card>

      <Text style={styles.section}>Try these scenarios</Text>
      <Card>
        <Bullet text="Bank account ending in 0000: the account-name check fails." />
        <Bullet text="Bank account ending in 9999: the payout is rejected and the wallet is refunded." />
        <Bullet text="Card top-up: use 4242 4242 4242 4242, any future expiry and any CVV." />
        <Bullet text="Bank top-up: tap “Simulate bank receipt” to credit the wallet." />
      </Card>

      <Text style={styles.section}>Next: licensed backend</Text>
      <Card>
        <Bullet text="Partner with a QCB-licensed payment institution and safeguarding bank." />
        <Bullet text="Connect identity verification, sanctions screening and payout partners." />
        <Bullet text="Switch the app from mock to live API with one setting (EXPO_PUBLIC_API_MODE)." />
      </Card>
    </Screen>
  );
}

function Bullet({ text }: { text: string }) {
  return (
    <View style={styles.bullet}>
      <View style={styles.dot} />
      <Text style={styles.bulletText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm, marginVertical: spacing.lg },
  title: { fontSize: font.xl, fontWeight: '800', color: colors.textStrong },
  subtitle: { color: colors.textMuted, textAlign: 'center', fontSize: font.md, lineHeight: 20 },
  section: { fontSize: font.md, fontWeight: '800', color: colors.textStrong, marginTop: spacing.xl, marginBottom: spacing.sm },
  bullet: { flexDirection: 'row', gap: spacing.sm, paddingVertical: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary, marginTop: 7 },
  bulletText: { flex: 1, color: colors.textBody, fontSize: font.md, lineHeight: 20 },
});
