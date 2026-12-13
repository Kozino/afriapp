import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, radius, spacing } from '@/theme';
import { useFeedbackStore } from './dialogStore';

const ICONS = {
  success: { name: 'checkmark-circle', color: colors.success, bg: colors.successSoft },
  warning: { name: 'warning', color: colors.warning, bg: colors.warningSoft },
  danger: { name: 'alert-circle', color: colors.danger, bg: colors.dangerSoft },
  info: { name: 'information-circle', color: colors.primary, bg: colors.primarySoft },
} as const;

/** Renders the active dialog and toast. Mounted once in the root layout. */
export function FeedbackHost() {
  const { dialog, hideDialog, toast, hideToast } = useFeedbackStore();
  const insets = useSafeAreaInsets();
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!toast) return;
    Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => hideToast());
    }, 2600);
    return () => clearTimeout(timer);
  }, [toast, opacity, hideToast]);

  const actions = dialog?.actions?.length ? dialog.actions : [{ label: 'OK', style: 'default' as const }];
  const icon = dialog?.icon ? ICONS[dialog.icon] : null;

  return (
    <>
      <Modal visible={!!dialog} transparent animationType="fade" onRequestClose={hideDialog}>
        <View style={styles.backdrop}>
          <View style={styles.dialog} accessibilityRole="alert">
            {icon && (
              <View style={[styles.iconWrap, { backgroundColor: icon.bg }]}>
                <Ionicons name={icon.name} size={28} color={icon.color} />
              </View>
            )}
            <Text style={styles.title}>{dialog?.title}</Text>
            {!!dialog?.message && <Text style={styles.message}>{dialog.message}</Text>}
            <View style={[styles.actions, actions.length > 2 && styles.actionsStacked]}>
              {actions.map((a) => (
                <Pressable
                  key={a.label}
                  accessibilityRole="button"
                  onPress={() => {
                    hideDialog();
                    a.onPress?.();
                  }}
                  style={({ pressed }) => [
                    styles.action,
                    actions.length > 2 && styles.actionStacked,
                    a.style === 'cancel' ? styles.actionCancel : a.style === 'destructive' ? styles.actionDanger : styles.actionPrimary,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text style={[styles.actionText, a.style === 'cancel' && { color: colors.textBody }]}>{a.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {toast && (
        <Animated.View pointerEvents="none" style={[styles.toast, { top: insets.top + 12, opacity }]}>
          <Ionicons
            name={toast.tone === 'error' ? 'alert-circle' : toast.tone === 'info' ? 'information-circle' : 'checkmark-circle'}
            size={18}
            color={toast.tone === 'error' ? '#FCA5A5' : colors.mint}
          />
          <Text style={styles.toastText}>{toast.message}</Text>
        </Animated.View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  dialog: { width: '100%', maxWidth: 380, backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xxl, alignItems: 'center' },
  iconWrap: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  title: { fontSize: font.lg, fontWeight: '800', color: colors.text, textAlign: 'center' },
  message: { fontSize: font.md, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xl, alignSelf: 'stretch' },
  actionsStacked: { flexDirection: 'column' },
  action: { flex: 1, paddingVertical: 13, borderRadius: radius.md, alignItems: 'center' },
  actionStacked: { flex: 0 },
  actionPrimary: { backgroundColor: colors.primary },
  actionDanger: { backgroundColor: colors.danger },
  actionCancel: { backgroundColor: colors.borderSoft },
  actionText: { color: colors.white, fontWeight: '700', fontSize: font.md },
  toast: {
    position: 'absolute', left: spacing.lg, right: spacing.lg, backgroundColor: colors.primaryDark, borderRadius: radius.md,
    paddingVertical: 12, paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    maxWidth: 480, alignSelf: 'center', zIndex: 1000,
  },
  toastText: { color: colors.white, fontSize: font.md, fontWeight: '600', flex: 1 },
});
