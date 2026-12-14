import { Icon } from '@/components/ui/Icon';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Flag } from '@/components/ui';
import { getCorridor } from '@/constants/corridors';
import { colors, font, radius, spacing } from '@/theme';
import type { Transaction, TransactionStatus } from '@/types/models';
import { formatAmount, formatRelative } from '@/utils/format';

export const STATUS_META: Record<TransactionStatus, { label: string; tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }> = {
  completed: { label: 'Completed', tone: 'success' },
  processing: { label: 'Processing', tone: 'info' },
  pending: { label: 'Awaiting funds', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

export const PAYOUT_LABEL = { bank: 'Bank transfer', mobile: 'Mobile money', cash: 'Cash pickup' } as const;

export function transactionTitle(tx: Transaction) {
  return tx.type === 'transfer' ? tx.beneficiary?.fullName ?? 'Transfer' : 'Wallet top-up';
}

export function transactionSubtitle(tx: Transaction) {
  if (tx.type === 'deposit') return tx.fundingLabel ?? 'Deposit';
  const c = getCorridor(tx.beneficiary?.country);
  return `${tx.beneficiary?.institution ?? ''} • ${c.country}`;
}

/** One line in the activity feed. */
export function TransactionRow({ tx, hidden }: { tx: Transaction; hidden?: boolean }) {
  const isSend = tx.type === 'transfer';
  const corridor = isSend ? getCorridor(tx.beneficiary?.country) : null;
  const meta = STATUS_META[tx.status];
  const muted = tx.status === 'failed' || tx.status === 'cancelled';
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.background }]}
      accessibilityRole="button"
      accessibilityLabel={`${transactionTitle(tx)}, ${formatAmount(tx.amount)} QAR, ${meta.label}`}
    >
      <View style={[styles.icon, { backgroundColor: isSend ? colors.orangeSoft : colors.primarySoft }]}>
        <Icon name={isSend ? 'arrow-outward' : 'arrow-downward'} size={20} color={isSend ? colors.orange : colors.primary} />
      </View>
      <View style={styles.mid}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {transactionTitle(tx)}
          </Text>
          <Flag code={corridor?.code ?? 'QA'} width={18} />
        </View>
        <Text style={styles.sub} numberOfLines={1}>
          {transactionSubtitle(tx)}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.date}>{formatRelative(tx.createdAt)}</Text>
          {tx.status !== 'completed' ? <Badge label={meta.label} tone={meta.tone} /> : null}
        </View>
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, { color: isSend ? colors.text : colors.success }, muted && styles.strike]}>
          {hidden ? '••••' : `${isSend ? '−' : '+'} ${formatAmount(tx.amount)}`}
        </Text>
        <Text style={styles.sub}>{isSend && tx.payoutAmount && !hidden ? `${formatAmount(tx.payoutAmount, 0)} ${tx.payoutCurrency}` : 'QAR'}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 12, paddingHorizontal: spacing.sm, borderRadius: radius.md },
  icon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  mid: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: font.md, fontWeight: '800', color: colors.text, flexShrink: 1 },
  sub: { fontSize: font.xs + 0.5, color: colors.textMuted, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  date: { fontSize: font.xs, color: colors.textSubtle },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: font.md, fontWeight: '800' },
  strike: { textDecorationLine: 'line-through', color: colors.textSubtle },
});
