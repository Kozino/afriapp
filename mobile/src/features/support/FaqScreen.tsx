import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader, Chip, EmptyState, Screen } from '@/components/ui';
import { colors, font, radius, spacing } from '@/theme';
import { FAQ, type FaqItem } from './faqData';

const TOPICS = ['All', 'Sending', 'Fees', 'Wallet', 'Account', 'Security'] as const;

export function FaqList({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View style={{ gap: spacing.sm }}>
      {items.map((f) => {
        const isOpen = open === f.q;
        return (
          <Pressable
            key={f.q}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setOpen(isOpen ? null : f.q);
            }}
            style={[styles.item, isOpen && styles.itemOpen]}
            accessibilityRole="button"
            accessibilityState={{ expanded: isOpen }}
          >
            <View style={styles.qRow}>
              <Text style={styles.q}>{f.q}</Text>
              <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
            </View>
            {isOpen ? <Text style={styles.a}>{f.a}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export default function FaqScreen() {
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>('All');
  const items = useMemo(
    () => FAQ.filter((f) => (topic === 'All' || f.topic === topic) && `${f.q} ${f.a}`.toLowerCase().includes(q.trim().toLowerCase())),
    [q, topic],
  );
  return (
    <Screen header={<AppHeader title="Frequently asked questions" />}>
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.textSubtle} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search help articles" placeholderTextColor={colors.textSubtle} style={styles.input} />
      </View>
      <View style={styles.topics}>
        {TOPICS.map((tp) => (
          <Chip key={tp} label={tp} active={tp === topic} onPress={() => setTopic(tp)} />
        ))}
      </View>
      {items.length ? <FaqList items={items} /> : <EmptyState icon="help-circle-outline" title="No answers found" message="Try different words or contact support." />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border },
  input: { flex: 1, paddingVertical: 11, fontSize: font.md, color: colors.text, outlineStyle: 'none' } as never,
  topics: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginVertical: spacing.lg },
  item: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, borderWidth: 1, borderColor: colors.borderSoft },
  itemOpen: { borderColor: colors.primarySoft, backgroundColor: colors.primaryTint },
  qRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  q: { flex: 1, fontWeight: '800', color: colors.text, fontSize: font.md },
  a: { color: colors.textBody, fontSize: font.md, lineHeight: 21, marginTop: spacing.sm },
});
