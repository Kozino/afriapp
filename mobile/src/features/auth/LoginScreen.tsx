import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader, Button, Notice, Screen, TextField } from '@/components/ui';
import { config } from '@/constants/config';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import { isEmail } from '@/utils/validation';

export default function LoginScreen() {
  const { t } = useT();
  const startLogin = useAppStore((s) => s.startLogin);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canSubmit = isEmail(email) && password.length > 0;

  const submit = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    const res = await startLogin(email, password);
    setLoading(false);
    if (!res.ok) return setError(res.error);
    if (res.data.needsOtp) router.push({ pathname: '/verify-otp', params: { flow: 'login', target: email.trim().toLowerCase() } });
    else router.replace('/');
  };

  const fillDemo = () => {
    setEmail(config.demoAccount.email);
    setPassword(config.demoAccount.password);
  };

  return (
    <Screen header={<AppHeader />} background={colors.surface}>
      <Text style={styles.title}>{t('welcomeBack')}</Text>
      <Text style={styles.subtitle}>Sign in to send money and track your transfers.</Text>

      <TextField
        label="Email address"
        icon="mail-outline"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="username"
      />
      <TextField
        label="Password"
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        placeholder="Your password"
        secureToggle
        autoComplete="password"
        textContentType="password"
        onSubmitEditing={submit}
        returnKeyType="go"
      />
      <Pressable onPress={() => router.push({ pathname: '/forgot-password', params: { email } })} style={styles.forgot} hitSlop={8} accessibilityRole="button">
        <Text style={styles.link}>Forgot password?</Text>
      </Pressable>

      {error ? <Notice tone="danger">{error}</Notice> : null}

      <Button label="Sign in" onPress={submit} loading={loading} disabled={!canSubmit} style={{ marginTop: spacing.lg }} testID="login-submit" />

      {config.isDemo ? (
        <Pressable onPress={fillDemo} style={styles.demo} accessibilityRole="button">
          <Text style={styles.demoTitle}>Use the demo account</Text>
          <Text style={styles.demoText}>
            {config.demoAccount.email} · {config.demoAccount.password} · code {config.demoOtp}
          </Text>
        </Pressable>
      ) : null}

      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('alreadyHaveAccount').replace('Already', "Don't")} </Text>
        <Pressable onPress={() => router.replace('/create-account')} accessibilityRole="button">
          <Text style={styles.link}>Create one</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', color: colors.textStrong, marginTop: spacing.sm },
  subtitle: { fontSize: font.md, color: colors.textMuted, marginTop: 6, marginBottom: spacing.xxl },
  forgot: { alignSelf: 'flex-end', marginTop: -6, marginBottom: spacing.lg },
  link: { color: colors.primary, fontWeight: '800', fontSize: font.md },
  demo: { marginTop: spacing.xl, padding: spacing.md, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.warning, backgroundColor: colors.warningSoft },
  demoTitle: { fontWeight: '800', color: '#92400E', fontSize: font.sm },
  demoText: { color: '#92400E', fontSize: font.xs, marginTop: 2 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xxl },
  footerText: { color: colors.textMuted, fontSize: font.md },
});
