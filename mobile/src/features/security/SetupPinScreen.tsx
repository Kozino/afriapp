import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/feedback/dialogStore';
import { AppHeader, PinPad, Screen } from '@/components/ui';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import { validatePin } from '@/utils/validation';

/**
 * Create or change the 6-digit transaction PIN.
 * `next=kyc` is used right after sign-up; `mode=change` asks for the current PIN first.
 */
export default function SetupPinScreen() {
  const { next, mode } = useLocalSearchParams<{ next?: string; mode?: 'change' }>();
  const setPin = useAppStore((s) => s.setPin);
  const verifyPin = useAppStore((s) => s.verifyPin);
  const [step, setStep] = useState<'current' | 'create' | 'confirm'>(mode === 'change' ? 'current' : 'create');
  const [first, setFirst] = useState('');
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const onComplete = async (pin: string) => {
    if (step === 'current') {
      if (await verifyPin(pin)) {
        setStep('create');
        setValue('');
      } else {
        setError('That is not your current PIN.');
        setValue('');
      }
      return;
    }
    if (step === 'create') {
      const err = validatePin(pin);
      if (err) {
        setError(err);
        setValue('');
        return;
      }
      setFirst(pin);
      setValue('');
      setStep('confirm');
      return;
    }
    if (pin !== first) {
      setError('PINs did not match. Start again.');
      setFirst('');
      setValue('');
      setStep('create');
      return;
    }
    await setPin(pin);
    toast(mode === 'change' ? 'PIN changed' : 'PIN created');
    if (next === 'kyc') router.replace('/kyc');
    else router.back();
  };

  const copy = {
    current: { title: 'Enter current PIN', body: 'Confirm it is you before choosing a new PIN.' },
    create: { title: mode === 'change' ? 'Choose a new PIN' : 'Create your transaction PIN', body: 'You will use this 6-digit PIN to approve transfers and unlock the app.' },
    confirm: { title: 'Confirm your PIN', body: 'Enter the same 6 digits again.' },
  }[step];

  return (
    <Screen header={<AppHeader back={next !== 'kyc'} />} background={colors.surface} scroll={false}>
      <View style={styles.top}>
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.body}</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
      <PinPad
        value={value}
        onChange={(v) => {
          setError(null);
          setValue(v);
        }}
        error={!!error}
        onComplete={onComplete}
      />
      <Text style={styles.tip}>Avoid birthdays, repeated digits or sequences like 123456.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.xxxl, paddingHorizontal: spacing.lg },
  title: { fontSize: font.xxl, fontWeight: '800', color: colors.textStrong, textAlign: 'center' },
  subtitle: { fontSize: font.md, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 20 },
  error: { color: colors.danger, fontWeight: '700', marginTop: spacing.md },
  tip: { textAlign: 'center', color: colors.textSubtle, fontSize: font.xs, marginTop: spacing.xxl },
});
