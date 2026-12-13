import { Ionicons } from '@expo/vector-icons';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader, Button, Screen, SelectField, SelectSheet, TextField } from '@/components/ui';
import { NATIONALITIES } from '@/constants/lists';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import { isEmail, isQatarMobile, isQid, passwordStrength, validatePassword } from '@/utils/validation';

type Errors = Partial<Record<'fullName' | 'email' | 'phone' | 'qid' | 'nationality' | 'password' | 'terms', string>>;

export default function CreateAccountScreen() {
  const { t } = useT();
  const startRegistration = useAppStore((s) => s.startRegistration);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [qid, setQid] = useState('');
  const [nationality, setNationality] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [natOpen, setNatOpen] = useState(false);

  const strength = passwordStrength(password);
  const strengthColor = [colors.border, colors.danger, '#F59E0B', colors.successBright][strength.score];

  const onPhone = (text: string) => {
    const d = text.replace(/\D/g, '').slice(0, 8);
    setPhone(d.length > 4 ? `${d.slice(0, 4)} ${d.slice(4)}` : d);
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (fullName.trim().split(' ').filter(Boolean).length < 2) e.fullName = 'Enter your first and last name as on your ID.';
    if (!isEmail(email)) e.email = 'Enter a valid email address.';
    if (!isQatarMobile(phone)) e.phone = 'Enter an 8-digit Qatar mobile number.';
    if (!isQid(qid)) e.qid = 'Qatar ID numbers have 11 digits.';
    if (!nationality) e.nationality = 'Select your nationality.';
    const pw = validatePassword(password);
    if (pw) e.password = pw;
    if (!agreed) e.terms = 'You need to accept the Terms and Privacy Policy.';
    return e;
  };

  // Errors show after the first submit attempt and update live as fields are fixed.
  const errors: Errors = submitted ? validate() : {};

  const submit = async () => {
    setSubmitted(true);
    if (Object.keys(validate()).length) return;
    setLoading(true);
    const fullPhone = `+974 ${phone}`;
    const res = await startRegistration({ fullName, email, phone: fullPhone, qid: qid.replace(/\D/g, ''), nationality, password });
    setLoading(false);
    if (res.ok) router.push({ pathname: '/verify-otp', params: { flow: 'signup', target: fullPhone } });
  };

  return (
    <Screen header={<AppHeader title={t('createNewAccount')} />} background={colors.surface}>
      <Text style={styles.subtitle}>{t('createAccountSubtitle')}</Text>
      <View style={styles.steps}>
        <Step n={1} label="Details" active />
        <View style={styles.stepLine} />
        <Step n={2} label="Verify phone" />
        <View style={styles.stepLine} />
        <Step n={3} label="Secure & verify ID" />
      </View>

      <TextField label="Full legal name" icon="person-outline" value={fullName} onChangeText={setFullName} placeholder="As shown on your Qatar ID" autoComplete="name" error={errors.fullName} />
      <TextField label="Email address" icon="mail-outline" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={errors.email} />
      <TextField
        label="Qatar mobile number"
        value={phone}
        onChangeText={onPhone}
        placeholder="5512 3456"
        keyboardType="phone-pad"
        prefix={<Text style={styles.prefix}>🇶🇦 +974</Text>}
        error={errors.phone}
      />
      <TextField label={t('qidNumber')} icon="card-outline" value={qid} onChangeText={(v) => setQid(v.replace(/\D/g, '').slice(0, 11))} placeholder={t('qidPlaceholder')} keyboardType="number-pad" error={errors.qid} />
      <SelectField label={t('nationality')} value={nationality} placeholder="Select nationality" onPress={() => setNatOpen(true)} />
      {errors.nationality ? <Text style={styles.error}>{errors.nationality}</Text> : null}
      <TextField label="Password" icon="lock-closed-outline" value={password} onChangeText={setPassword} placeholder={t('passwordPlaceholder')} secureToggle autoComplete="new-password" error={errors.password} />
      {password ? (
        <View style={styles.strengthRow}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={[styles.strengthBar, { backgroundColor: i <= strength.score ? strengthColor : colors.border }]} />
          ))}
          <Text style={[styles.strengthText, { color: strengthColor }]}>{strength.label}</Text>
        </View>
      ) : null}

      <Pressable style={styles.terms} onPress={() => setAgreed((a) => !a)} accessibilityRole="checkbox" accessibilityState={{ checked: agreed }}>
        <View style={[styles.checkbox, agreed && styles.checkboxOn]}>{agreed ? <Ionicons name="checkmark" size={14} color={colors.white} /> : null}</View>
        <Text style={styles.termsText}>
          I agree to the{' '}
          <Link href={{ pathname: '/legal/[doc]', params: { doc: 'terms' } }} style={styles.link}>
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href={{ pathname: '/legal/[doc]', params: { doc: 'privacy' } }} style={styles.link}>
            Privacy Policy
          </Link>
          , and confirm the information above is accurate.
        </Text>
      </Pressable>
      {errors.terms ? <Text style={[styles.error, { marginTop: spacing.sm }]}>{errors.terms}</Text> : null}

      <Button label={t('continue')} onPress={submit} loading={loading} style={{ marginTop: spacing.lg }} testID="signup-submit" />
      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('alreadyHaveAccount')} </Text>
        <Pressable onPress={() => router.replace('/login')} accessibilityRole="button">
          <Text style={styles.link}>Sign in</Text>
        </Pressable>
      </View>

      <SelectSheet
        visible={natOpen}
        onClose={() => setNatOpen(false)}
        title={t('nationality')}
        searchable
        options={NATIONALITIES.map((n) => ({ value: n, label: n }))}
        selected={nationality}
        onSelect={setNationality}
      />
    </Screen>
  );
}

function Step({ n, label, active }: { n: number; label: string; active?: boolean }) {
  return (
    <View style={styles.step}>
      <View style={[styles.stepDot, active && styles.stepDotActive]}>
        <Text style={[styles.stepNum, active && { color: colors.white }]}>{n}</Text>
      </View>
      <Text style={[styles.stepLabel, active && { color: colors.primary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  subtitle: { fontSize: font.md, color: colors.textMuted, marginBottom: spacing.lg },
  steps: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.xxl },
  step: { alignItems: 'center', width: 76 },
  stepDot: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.borderSoft, alignItems: 'center', justifyContent: 'center' },
  stepDotActive: { backgroundColor: colors.primary },
  stepNum: { fontWeight: '800', fontSize: font.sm, color: colors.textMuted },
  stepLabel: { fontSize: 10.5, color: colors.textMuted, marginTop: 4, textAlign: 'center', fontWeight: '600' },
  stepLine: { flex: 1, height: 2, backgroundColor: colors.borderSoft, marginTop: 12 },
  prefix: { fontWeight: '700', color: colors.textBody, fontSize: font.md },
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -8, marginBottom: spacing.lg },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthText: { fontSize: font.xs, fontWeight: '800', width: 52, textAlign: 'right' },
  terms: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', marginTop: spacing.sm },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkboxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  termsText: { flex: 1, fontSize: font.sm, color: colors.textBody, lineHeight: 19 },
  link: { color: colors.primary, fontWeight: '800' },
  error: { color: colors.danger, fontSize: font.xs, fontWeight: '600', marginTop: -8, marginBottom: spacing.md },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl },
  footerText: { color: colors.textMuted, fontSize: font.md },
});

