import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { dialog } from '@/components/feedback/dialogStore';
import { AppHeader, Button, Label, Notice, OtpInput, Screen, TextField } from '@/components/ui';
import { config } from '@/constants/config';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import { maskEmail } from '@/utils/format';
import { validatePassword } from '@/utils/validation';

export default function ResetPasswordScreen() {
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const resetPassword = useAppStore((s) => s.resetPassword);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pwError = password ? validatePassword(password) : null;
  const mismatch = confirmPw.length > 0 && confirmPw !== password;
  const canSubmit = code.length === 6 && !!password && !pwError && !mismatch && confirmPw.length > 0;

  const submit = async () => {
    setLoading(true);
    setError(null);
    const res = await resetPassword(email, code, password);
    setLoading(false);
    if (!res.ok) return setError(res.error);
    dialog({
      title: 'Password updated',
      message: 'You can now sign in with your new password.',
      icon: 'success',
      actions: [{ label: 'Sign in', onPress: () => router.dismissTo('/login') }],
    });
  };

  return (
    <Screen header={<AppHeader title="New password" />} background={colors.surface}>
      <Text style={styles.subtitle}>Enter the code sent to {maskEmail(email)} and choose a new password.</Text>
      <Label>Verification code</Label>
      <OtpInput value={code} onChange={setCode} autoFocus />
      {config.isDemo ? <Text style={styles.demo}>Demo code: {config.demoOtp}</Text> : null}
      <Label>New password</Label>
      <TextField icon="lock-closed-outline" value={password} onChangeText={setPassword} placeholder="At least 8 characters" secureToggle autoComplete="new-password" error={pwError} />
      <TextField icon="lock-closed-outline" value={confirmPw} onChangeText={setConfirmPw} placeholder="Repeat new password" secureToggle error={mismatch ? 'Passwords do not match.' : null} />
      {error ? <Notice tone="danger">{error}</Notice> : null}
      <Button label="Update password" onPress={submit} loading={loading} disabled={!canSubmit} style={{ marginTop: spacing.lg }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { fontSize: font.md, color: colors.textMuted, lineHeight: 20 },
  demo: { textAlign: 'center', color: colors.warning, fontWeight: '700', marginTop: spacing.md, fontSize: font.sm },
});
