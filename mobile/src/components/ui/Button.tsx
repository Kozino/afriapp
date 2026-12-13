import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { colors, font, radius, spacing } from '@/theme';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'light';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  size?: 'md' | 'sm';
  style?: ViewStyle;
  testID?: string;
}

const palette: Record<Variant, { bg: string; fg: string; border?: string }> = {
  primary: { bg: colors.primary, fg: colors.white },
  secondary: { bg: colors.primarySoft, fg: colors.primary },
  outline: { bg: colors.surface, fg: colors.primary, border: colors.border },
  ghost: { bg: 'transparent', fg: colors.primary },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  light: { bg: colors.white, fg: colors.primary },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconPosition = 'left',
  loading,
  disabled,
  size = 'md',
  style,
  testID,
}: ButtonProps) {
  const p = palette[variant];
  const isDisabled = disabled || loading;
  const iconEl = icon ? <Ionicons name={icon} size={size === 'sm' ? 16 : 18} color={p.fg} /> : null;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' && styles.small,
        { backgroundColor: p.bg, borderColor: p.border ?? 'transparent' },
        isDisabled && styles.disabled,
        pressed && !isDisabled && { opacity: 0.88, transform: [{ scale: 0.99 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={p.fg} />
      ) : (
        <View style={styles.row}>
          {iconPosition === 'left' && iconEl}
          <Text style={[styles.label, size === 'sm' && styles.labelSmall, { color: p.fg }]}>{label}</Text>
          {iconPosition === 'right' && iconEl}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: spacing.xl, borderWidth: 1,
  },
  small: { minHeight: 40, borderRadius: radius.md, paddingHorizontal: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { fontSize: font.base, fontWeight: '800' },
  labelSmall: { fontSize: font.sm },
  disabled: { opacity: 0.45 },
});
