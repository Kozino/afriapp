import { useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';

import { colors, font, radius } from '@/theme';

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  autoFocus?: boolean;
}

/**
 * One hidden input behind visual boxes: supports paste, SMS autofill
 * (textContentType="oneTimeCode") and backspace without focus juggling.
 */
export function OtpInput({ length = 6, value, onChange, error, autoFocus = true }: OtpInputProps) {
  const ref = useRef<TextInputInstance>(null);
  const digits = value.split('');
  return (
    <Pressable onPress={() => ref.current?.focus()} style={styles.row} accessibilityLabel={`${length} digit code`}>
      {Array.from({ length }).map((_, i) => {
        const active = i === Math.min(value.length, length - 1);
        return (
          <View key={i} style={[styles.box, active && styles.boxActive, !!digits[i] && styles.boxFilled, error && styles.boxError]}>
            <Text style={styles.digit}>{digits[i] ?? ''}</Text>
          </View>
        );
      })}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        autoFocus={autoFocus}
        style={styles.hidden}
        caretHidden
        accessibilityLabel="Verification code"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  box: {
    width: 48, height: 56, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border,
    backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
  },
  boxActive: { borderColor: colors.primary },
  boxFilled: { backgroundColor: colors.primaryTint, borderColor: colors.primary },
  boxError: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  digit: { fontSize: font.xxl, fontWeight: '800', color: colors.textStrong },
  hidden: { position: 'absolute', opacity: 0, width: '100%', height: '100%' },
});
