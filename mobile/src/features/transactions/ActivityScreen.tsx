import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TransactionRow, transactionSubtitle, transactionTitle } from '@/components/domain/TransactionRow';
import { Chip, EmptyState, HeaderIconButton } from '@/components/ui';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import type { Transaction } from '@/types/models';
import { formatAmount, formatMonth } from '@/utils/format';

type Filter = 'all' | 'transfer' | 'deposit' | 'open';

export default function ActivityScreen() {
  const { t } = useT();
  const transactions = useAppStore((s) => s.transactions);
  const hideBalance = useAppStore((s) => s.hideBalance);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = transactions.filter((tx) => {
      const matchFilter =
        filter === 'all' || (filter === 'open' ? tx.status === 'pending' || tx.status === 'processing' : tx.type === filter);
      const hay = `${transactionTitle(tx)} ${transactionSubtitle(tx)} ${tx.reference}`.toLowerCase();
      return matchFilter && (!q || hay.includes(q));
    });
    const groups = new Map<string, Transaction[]>();
    list.forEach((tx) => {
      const key = formatMonth(tx.createdAt);
      groups.set(key, [...(groups.get(key) ?? []), tx]);
    });
    return [...groups.entries()].map(([title, data]) => ({
      title,
      data,
      sent: data.filter((d) => d.type === 'transfer' && d.status === 'completed').reduce((s, d) => s + d.amount, 0),
    }));
  }, [transactions, query, filter]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.frame}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('activityHistory')}</Text>
          <HeaderIconButton icon="document-text-outline" label="Statements" onPress={() => router.push('/statements')} />
        </View>
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.textSubtle} />
          <TextInput value={query} onChangeText={setQuery} placeholder={t('searchTransactions')} placeholderTextColor={colors.textSubtle} style={styles.searchInput} accessibilityLabel="Search transactions" />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={colors.textSubtle} />
            </Pressable>
          ) : null}
        </View>
        <View style={styles.filters}>
          <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
          <Chip label="Transfers" active={filter === 'transfer'} onPress={() => setFilter('transfer')} />
          <Chip label="Top-ups" active={filter === 'deposit'} onPress={() => setFilter('deposit')} />
          <Chip label="In progress" active={filter === 'open'} onPress={() => setFilter('open')} />
        </View>
        <SectionList
          sections={sections}
          keyExtractor={(tx) => tx.id}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              {section.sent > 0 && !hideBalance ? <Text style={styles.sectionSum}>Sent {formatAmount(section.sent)} QAR</Text> : null}
            </View>
          )}
          renderItem={({ item }) => <TransactionRow tx={item} hidden={hideBalance} />}
          ListEmptyComponent={
            <EmptyState
              icon="receipt-outline"
              title={query || filter !== 'all' ? 'No matching transactions' : 'No transactions yet'}
              message={query || filter !== 'all' ? 'Try a different search or filter.' : 'When you send money or top up your wallet, it shows up here.'}
            />
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  title: { fontSize: font.xl, fontWeight: '800', color: colors.textStrong },
  search: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginHorizontal: spacing.xl, backgroundColor: colors.background, borderRadius: radius.md, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.borderSoft },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: font.md, color: colors.text, outlineStyle: 'none' } as never,
  filters: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.xl, marginTop: spacing.md, flexWrap: 'wrap' },
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.xxxl },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.sm, marginTop: spacing.xl, marginBottom: spacing.xs },
  sectionTitle: { fontSize: font.xs, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8 },
  sectionSum: { fontSize: font.xs, fontWeight: '700', color: colors.textMuted },
});
