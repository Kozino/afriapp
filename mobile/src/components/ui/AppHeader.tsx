import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, font, radius, spacing } from '@/theme';

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  /** Show the back chevron (default true). Pass a function to override. */
  back?: boolean | (() => void);
  backIcon?: 'chevron-back' | 'close';
  right?: ReactNode;
  tone?: 'light' | 'dark';
}

export function goBackOr(fallback: Parameters<typeof router.replace>[0]) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/** Top bar used by every stacked screen. */
export function AppHeader({ title, subtitle, back = true, backIcon = 'chevron-back', right, tone = 'light' }: AppHeaderProps) {
  const dark = tone === 'dark';
  const onBack = typeof back === 'function' ? back : () => goBackOr('/home');
  return (
    <View style={styles.header}>
      <View style={styles.side}>
        {back ? (
          <Pressable
            onPress={onBack}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [styles.iconBtn, dark && styles.iconBtnDark, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name={backIcon} size={22} color={dark ? colors.white : colors.textStrong} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.center}>
        {!!title && (
          <Text style={[styles.title, dark && { color: colors.white }]} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
        )}
        {!!subtitle && <Text style={[styles.subtitle, dark && { color: colors.mint }]}>{subtitle}</Text>}
      </View>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

/** Small round icon button for header right slots. */
export function HeaderIconButton({
  icon,
  onPress,
  label,
  badge,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  label: string;
  badge?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
      {badge ? <View style={styles.badge} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, minHeight: 56 },
  side: { width: 72, flexDirection: 'row' },
  right: { justifyContent: 'flex-end', gap: spacing.sm },
  center: { flex: 1, alignItems: 'center' },
  title: { fontSize: font.lg, fontWeight: '800', color: colors.textStrong },
  subtitle: { fontSize: font.xs, color: colors.textMuted, marginTop: 1 },
  iconBtn: {
    width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primaryTint,
    alignItems: 'center', justifyContent: 'center',
  },
  iconBtnDark: { backgroundColor: 'rgba(255,255,255,0.14)' },
  badge: { position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444', borderWidth: 1.5, borderColor: colors.white },
});
