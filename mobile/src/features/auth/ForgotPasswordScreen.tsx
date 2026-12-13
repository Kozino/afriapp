import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader, Button, Screen, TextField } from '@/components/ui';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { isEmail } from '@/utils/validation';

export default function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const requestPasswordReset = useAppStore((s) => s.requestPasswordReset);
  const [email, setEmail] = useState(params.email ?? '');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    await requestPasswordReset(email.trim().toLowerCase());
    setLoading(false);
    router.push({ pathname: '/reset-password', params: { email: email.trim().toLowerCase() } });
  };

  return (
    <Screen header={<AppHeader />} background={colors.surface}>
      <View style={styles.icon}>
        <Ionicons name="key-outline" size={32} color={colors.primary} />
      </View>
      <Text style={styles.title}>Reset your password</Text>
      <Text style={styles.subtitle}>Enter the email linked to your account. We will send you a 6-digit code to set a new password.</Text>
      <TextField label="Email address" icon="mail-outline" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <View style={{ flex: 1 }} />
      <Button label="Send reset code" onPress={submit} loading={loading} disabled={!isEmail(email)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  icon: { width: 72, height: 72, borderRadius: radius.xl, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginTop: spacing.lg },
  title: { fontSize: 24, fontWeight: '800', color: colors.textStrong, marginTop: spacing.xl },
  subtitle: { fontSize: font.md, color: colors.textMuted, marginTop: 6, marginBottom: spacing.xxl, lineHeight: 20 },
});
