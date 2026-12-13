import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/feedback/dialogStore';
import { AppHeader, Button, Notice, OtpInput, Screen } from '@/components/ui';
import { config } from '@/constants/config';
import { api } from '@/services/api';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { maskEmail } from '@/utils/format';

const RESEND_SECONDS = 30;

/** One-time code step for sign-in and sign-up. */
export default function VerifyOtpScreen() {
  const { flow = 'login', target = '' } = useLocalSearchParams<{ flow?: 'login' | 'signup'; target?: string }>();
  const completeLogin = useAppStore((s) => s.completeLogin);
  const completeRegistration = useAppStore((s) => s.completeRegistration);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  const verify = async (value = code) => {
    if (value.length < 6) return;
    setLoading(true);
    setError(null);
    const res = flow === 'signup' ? await completeRegistration(value) : await completeLogin(value);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      setCode('');
      return;
    }
    // The root index decides where to go next (home, or PIN setup for new accounts).
    router.replace('/');
  };

  const resend = async () => {
    if (seconds > 0) return;
    await api.sendOtp(target, flow);
    setSeconds(RESEND_SECONDS);
    setCode('');
    toast('A new code has been sent');
  };

  const destination = flow === 'signup' ? target : maskEmail(target);

  return (
    <Screen header={<AppHeader />} background={colors.surface}>
      <View style={styles.iconWrap}>
        <Ionicons name={flow === 'signup' ? 'phone-portrait-outline' : 'shield-checkmark-outline'} size={34} color={colors.primary} />
      </View>
      <Text style={styles.title}>Enter the 6-digit code</Text>
      <Text style={styles.subtitle}>
        We sent a verification code {flow === 'signup' ? 'by SMS to' : 'to'} <Text style={styles.strong}>{destination}</Text>.
      </Text>

      <OtpInput
        value={code}
        onChange={(v) => {
          setError(null);
          setCode(v);
          if (v.length === 6) void verify(v);
        }}
        error={!!error}
      />

      {error ? <View style={{ marginTop: spacing.lg }}><Notice tone="danger">{error}</Notice></View> : null}
      {config.isDemo ? <Text style={styles.demo}>Demo code: {config.demoOtp}</Text> : null}

      <Pressable onPress={resend} disabled={seconds > 0} style={styles.resend} accessibilityRole="button">
        <Text style={[styles.resendText, seconds > 0 && { color: colors.textSubtle }]}>
          {seconds > 0 ? `Resend code in 0:${String(seconds).padStart(2, '0')}` : 'Resend code'}
        </Text>
      </Pressable>

      <View style={{ flex: 1 }} />
      <Button label="Verify" onPress={() => verify()} loading={loading} disabled={code.length < 6} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconWrap: { width: 72, height: 72, borderRadius: radius.xl, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginTop: spacing.lg },
  title: { fontSize: 24, fontWeight: '800', color: colors.textStrong, marginTop: spacing.xl },
  subtitle: { fontSize: font.md, color: colors.textMuted, marginTop: 6, marginBottom: spacing.xxl, lineHeight: 20 },
  strong: { fontWeight: '800', color: colors.text },
  demo: { textAlign: 'center', color: colors.warning, fontWeight: '700', marginTop: spacing.lg, fontSize: font.sm },
  resend: { alignSelf: 'center', marginTop: spacing.xl, padding: spacing.sm },
  resendText: { color: colors.primary, fontWeight: '800', fontSize: font.md },
});
