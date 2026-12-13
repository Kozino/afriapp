import { Ionicons } from '@expo/vector-icons';
import { forwardRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { colors, font, radius, spacing } from '@/theme';

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string | null;
  hint?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** Shows an eye toggle for passwords. */
  secureToggle?: boolean;
}

export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextField(
  { label, error, hint, icon, prefix, suffix, secureToggle, secureTextEntry, style, editable = true, ...rest },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const secure = secureToggle ? hidden : secureTextEntry;
  return (
    <View style={styles.wrap}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.field,
          focused && styles.focused,
          !!error && styles.errored,
          !editable && styles.readOnly,
        ]}
      >
        {icon ? <Ionicons name={icon} size={18} color={focused ? colors.primary : colors.textSubtle} /> : null}
        {prefix}
        <TextInput
          {...rest}
          ref={ref}
          placeholderTextColor={colors.textSubtle}
          style={[styles.input, style]}
          secureTextEntry={secure}
          editable={editable}
          accessibilityLabel={label ?? rest.placeholder}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
        />
        {secureToggle ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8} accessibilityLabel={hidden ? 'Show password' : 'Hide password'}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
        {suffix}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  label: { fontSize: font.sm, fontWeight: '700', color: colors.textBody, marginBottom: spacing.sm },
  field: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, borderRadius: radius.md,
    borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: spacing.md,
  },
  focused: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  errored: { borderColor: colors.danger },
  readOnly: { backgroundColor: colors.borderSoft },
  input: { flex: 1, fontSize: font.base, color: colors.text, paddingVertical: 12, outlineStyle: 'none' } as never,
  error: { color: colors.danger, fontSize: font.xs, marginTop: 6, fontWeight: '600' },
  hint: { color: colors.textMuted, fontSize: font.xs, marginTop: 6 },
});
