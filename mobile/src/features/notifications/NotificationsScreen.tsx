import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { confirm } from '@/components/feedback/dialogStore';
import { AppHeader, Chip, EmptyState, Screen } from '@/components/ui';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import type { NotificationCategory } from '@/types/models';
import { timeAgo } from '@/utils/format';

const META: Record<NotificationCategory, { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }> = {
  transfer: { icon: 'paper-plane', color: colors.success, bg: colors.primarySoft },
  wallet: { icon: 'wallet', color: colors.primary, bg: colors.primarySoft },
  rates: { icon: 'trending-up', color: colors.info, bg: colors.infoSoft },
  security: { icon: 'shield-checkmark', color: colors.warning, bg: colors.warningSoft },
  account: { icon: 'person-circle', color: colors.primary, bg: colors.mintSoft },
};

type Filter = 'all' | 'transfer' | 'rates' | 'security';

export default function NotificationsScreen() {
  const { t } = useT();
  const notifications = useAppStore((s) => s.notifications);
  const markRead = useAppStore((s) => s.markNotificationRead);
  const markAll = useAppStore((s) => s.markAllNotificationsRead);
  const clearAll = useAppStore((s) => s.clearNotifications);
  const [filter, setFilter] = useState<Filter>('all');

  const list = notifications.filter((n) => filter === 'all' || n.category === filter || (filter === 'transfer' && n.category === 'wallet') || (filter === 'security' && n.category === 'account'));
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <Screen
      scroll={false}
      padded={false}
      header={
        <AppHeader
          title={t('notifications')}
          subtitle={unread ? `${unread} unread` : undefined}
          right={
            <Pressable onPress={markAll} hitSlop={8} disabled={!unread} accessibilityRole="button">
              <Text style={[styles.action, !unread && { color: colors.textSubtle }]}>{t('markAllRead')}</Text>
            </Pressable>
          }
        />
      }
    >
      <View style={styles.filters}>
        <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label="Money" active={filter === 'transfer'} onPress={() => setFilter('transfer')} />
        <Chip label="Rates" active={filter === 'rates'} onPress={() => setFilter('rates')} />
        <Chip label="Security" active={filter === 'security'} onPress={() => setFilter('security')} />
      </View>
      <FlatList
        data={list}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const m = META[item.category];
          return (
            <Pressable
              style={[styles.item, !item.read && styles.unread]}
              onPress={() => {
                markRead(item.id);
                if (item.link) router.push(item.link as Href);
              }}
              accessibilityRole="button"
            >
              <View style={[styles.icon, { backgroundColor: m.bg }]}>
                <Ionicons name={m.icon} size={20} color={m.color} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text style={styles.title} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {!item.read ? <View style={styles.dot} /> : null}
                </View>
                <Text style={styles.body}>{item.body}</Text>
                <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={<EmptyState icon="notifications-off-outline" title="You're all caught up" message="Transfer updates, rate alerts and security notices will appear here." />}
        ListFooterComponent={
          notifications.length ? (
            <Pressable onPress={() => confirm({ title: 'Clear all notifications?', confirmLabel: 'Clear', destructive: true, onConfirm: clearAll })} style={styles.clear}>
              <Text style={styles.clearText}>Clear all</Text>
            </Pressable>
          ) : undefined
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  action: { color: colors.primary, fontWeight: '800', fontSize: font.sm },
  filters: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.xl, paddingBottom: spacing.sm, flexWrap: 'wrap' },
  list: { padding: spacing.lg, gap: spacing.sm },
  item: { flexDirection: 'row', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSoft },
  unread: { backgroundColor: colors.primaryTint, borderColor: colors.primarySoft },
  icon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontWeight: '800', color: colors.text, fontSize: font.md, flexShrink: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.successBright },
  body: { color: colors.textBody, fontSize: font.sm, marginTop: 2, lineHeight: 18 },
  time: { color: colors.textSubtle, fontSize: font.xs, marginTop: 4 },
  clear: { alignItems: 'center', padding: spacing.lg },
  clearText: { color: colors.textMuted, fontWeight: '700' },
});
