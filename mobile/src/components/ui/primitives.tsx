import { FlagRound } from '@/components/ui/Flag';
import { Icon, type IconName } from '@/components/ui/Icon';
import { isValidElement, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Switch, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { accentFor, colors, font, radius, shadow, spacing } from '@/theme';
import { initials } from '@/utils/format';


/* ------------------------------------------------------------------ Card */
export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.card, style, pressed && { opacity: 0.9 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

/* ------------------------------------------------------------------ Section title */
export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={styles.overline}>{children}</Text>;
}

/* ------------------------------------------------------------------ List row */
interface ListRowProps {
  icon?: IconName;
  iconColor?: string;
  iconBg?: string;
  left?: ReactNode;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  value?: string;
  onPress?: () => void;
  chevron?: boolean;
  danger?: boolean;
  last?: boolean;
}

export function ListRow({ icon, iconColor, iconBg, left, title, subtitle, right, value, onPress, chevron = !!onPress, danger, last }: ListRowProps) {
  // Each row gets its own accent colour (stable per title) unless one is given.
  const accent = danger ? { fg: colors.danger, bg: colors.dangerSoft } : accentFor(title);
  const content = (
    <>
      {left ??
        (icon ? (
          <View style={[styles.rowIcon, { backgroundColor: iconBg ?? accent.bg }]}>
            <Icon name={icon} size={19} color={iconColor ?? accent.fg} />
          </View>
        ) : null)}
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, danger && { color: colors.danger }]}>{title}</Text>
        {!!subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
      </View>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      {right}
      {chevron ? <Icon name="chevron-forward" size={18} color={colors.textSubtle} /> : null}
    </>
  );
  const rowStyle = [styles.row, !last && styles.rowDivider];
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} style={({ pressed }) => [...rowStyle, pressed && { backgroundColor: colors.background }]}>
      {content}
    </Pressable>
  ) : (
    <View style={rowStyle}>{content}</View>
  );
}

export function ToggleRow({ icon, title, subtitle, value, onValueChange, last }: { icon?: IconName; title: string; subtitle?: string; value: boolean; onValueChange: (v: boolean) => void; last?: boolean }) {
  return (
    <ListRow
      icon={icon}
      title={title}
      subtitle={subtitle}
      last={last}
      right={
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: colors.border, true: colors.successBright }}
          thumbColor={colors.white}
          accessibilityLabel={title}
        />
      }
    />
  );
}

/* ------------------------------------------------------------------ Key / value */
export function KeyValue({ label, value, strong, onCopy, valueColor, last }: { label: string; value: string; strong?: boolean; onCopy?: () => void; valueColor?: string; last?: boolean }) {
  return (
    <View style={[styles.kv, !last && styles.kvDivider]}>
      <Text style={styles.kvLabel}>{label}</Text>
      <View style={styles.kvRight}>
        <Text style={[styles.kvValue, strong && styles.kvStrong, valueColor ? { color: valueColor } : null]} selectable>
          {value}
        </Text>
        {onCopy ? (
          <Pressable onPress={onCopy} hitSlop={8} accessibilityLabel={`Copy ${label}`}>
            <Icon name="copy-outline" size={16} color={colors.primary} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ Chips & badges */
export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress?: () => void; icon?: IconName }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={[styles.chip, active && styles.chipActive]}
    >
      {icon ? <Icon name={icon} size={14} color={active ? colors.white : colors.textMuted} /> : null}
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brand';
const toneColors: Record<Tone, { bg: string; fg: string }> = {
  success: { bg: colors.mintSoft, fg: colors.success },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  info: { bg: colors.infoSoft, fg: colors.info },
  neutral: { bg: colors.borderSoft, fg: colors.textMuted },
  brand: { bg: colors.primarySoft, fg: colors.primary },
};

export function Badge({ label, tone = 'brand', icon }: { label: string; tone?: Tone; icon?: IconName }) {
  const c = toneColors[tone];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      {icon ? <Icon name={icon} size={11} color={c.fg} /> : null}
      <Text style={[styles.badgeText, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

/* ------------------------------------------------------------------ Avatar & flag */
export function Avatar({ name, uri, size = 44, color, country }: { name: string; uri?: string; size?: number; color?: string; country?: string }) {
  const accent = accentFor(name);
  return (
    <View style={{ width: size, height: size }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} accessibilityIgnoresInvertColors />
      ) : (
        <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: color ?? accent.bg }]}>
          <Text style={[styles.avatarText, { fontSize: size * 0.36, color: accent.fg }]}>{initials(name)}</Text>
        </View>
      )}
      {country ? (
        <View style={styles.avatarBadge}>
          <FlagRound code={country} size={Math.max(18, Math.round(size * 0.42))} />
        </View>
      ) : null}
    </View>
  );
}

export function FlagCircle({ colors: stripes, size = 32 }: { colors: string[]; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', borderWidth: 1, borderColor: '#E2E8F0' }}>
      {stripes.map((c, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: c }} />
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ Empty state & notes */
export function EmptyState({ icon, title, message, action }: { icon: IconName; title: string; message?: string; action?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={30} color={colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {!!message && <Text style={styles.emptyMessage}>{message}</Text>}
      {action ? <View style={{ marginTop: spacing.lg, alignSelf: 'stretch' }}>{action}</View> : null}
    </View>
  );
}

export function Notice({ tone = 'info', icon, title, children }: { tone?: Tone; icon?: IconName; title?: string; children: ReactNode }) {
  const c = toneColors[tone];
  return (
    <View style={[styles.notice, { backgroundColor: c.bg }]}>
      <Icon name={icon ?? (tone === 'warning' ? 'warning-outline' : tone === 'danger' ? 'alert-circle-outline' : 'information-circle-outline')} size={18} color={c.fg} />
      <View style={{ flex: 1 }}>
        {!!title && <Text style={[styles.noticeTitle, { color: c.fg }]}>{title}</Text>}
        {isValidElement(children) ? children : <Text style={styles.noticeText}>{children}</Text>}
      </View>
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.borderSoft, marginVertical: spacing.md }} />;
}

/* ------------------------------------------------------------------ Progress */
export function ProgressBar({ value, color = colors.primary }: { value: number; color?: string }) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View style={styles.progressBg} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}>
      <View style={[styles.progressFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.borderSoft, ...shadow.card },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xxl, marginBottom: spacing.md },
  sectionTitle: { fontSize: font.lg, fontWeight: '800', color: colors.textStrong },
  sectionAction: { fontSize: font.sm, fontWeight: '700', color: colors.primary },
  overline: { fontSize: font.xs, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8, marginTop: spacing.xxl, marginBottom: spacing.sm, textTransform: 'uppercase' },

  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: spacing.lg, gap: spacing.md, backgroundColor: colors.surface },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  rowIcon: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  rowTitle: { fontSize: font.md, fontWeight: '700', color: colors.text },
  rowSubtitle: { fontSize: font.sm - 0.5, color: colors.textMuted, marginTop: 2 },
  rowValue: { fontSize: font.sm, color: colors.textMuted, fontWeight: '600' },

  kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingVertical: 11, gap: spacing.lg },
  kvDivider: { borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  kvLabel: { fontSize: font.sm, color: colors.textMuted, flexShrink: 0, maxWidth: '45%' },
  kvRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1, justifyContent: 'flex-end' },
  kvValue: { fontSize: font.sm, color: colors.text, fontWeight: '600', textAlign: 'right', flexShrink: 1 },
  kvStrong: { fontSize: font.md, fontWeight: '800', color: colors.textStrong },

  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: font.sm, fontWeight: '700', color: colors.textMuted },
  chipTextActive: { color: colors.white },

  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10.5, fontWeight: '800' },

  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '800', color: colors.primary },
  avatarBadge: { position: 'absolute', right: -4, bottom: -4, borderRadius: 999, ...shadow.card },

  empty: { alignItems: 'center', paddingVertical: spacing.xxxl, paddingHorizontal: spacing.xl },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  emptyTitle: { fontSize: font.lg, fontWeight: '800', color: colors.text, textAlign: 'center' },
  emptyMessage: { fontSize: font.md, color: colors.textMuted, textAlign: 'center', marginTop: 6, lineHeight: 20 },

  notice: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, alignItems: 'flex-start' },
  noticeTitle: { fontWeight: '800', fontSize: font.sm, marginBottom: 2 },
  noticeText: { fontSize: font.sm, color: colors.textBody, lineHeight: 18 },

  progressBg: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
});
