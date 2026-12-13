import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState, type ReactNode } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, radius, spacing } from '@/theme';

/** Bottom sheet built on Modal (works on iOS, Android and web). */
export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close">
            <Ionicons name="close" size={24} color={colors.textMuted} />
          </Pressable>
        </View>
        {children}
      </View>
    </Modal>
  );
}

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  left?: ReactNode;
}

/** Searchable single-choice picker. */
export function SelectSheet<T extends string>({
  visible,
  onClose,
  title,
  options,
  selected,
  onSelect,
  searchable,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: SelectOption<T>[];
  selected?: T;
  onSelect: (v: T) => void;
  searchable?: boolean;
}) {
  const [q, setQ] = useState('');
  const filtered = useMemo(
    () => options.filter((o) => `${o.label} ${o.description ?? ''}`.toLowerCase().includes(q.trim().toLowerCase())),
    [options, q],
  );
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {searchable ? (
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.textSubtle} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search" placeholderTextColor={colors.textSubtle} style={styles.searchInput} />
        </View>
      ) : null}
      <FlatList
        data={filtered}
        keyExtractor={(o) => o.value}
        style={{ maxHeight: 440 }}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const active = item.value === selected;
          return (
            <Pressable
              onPress={() => {
                onSelect(item.value);
                onClose();
                setQ('');
              }}
              style={[styles.option, active && styles.optionActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              {item.left}
              <View style={{ flex: 1 }}>
                <Text style={[styles.optionLabel, active && { color: colors.primary }]}>{item.label}</Text>
                {!!item.description && <Text style={styles.optionDesc}>{item.description}</Text>}
              </View>
              {active ? <Ionicons name="checkmark-circle" size={22} color={colors.primary} /> : null}
            </Pressable>
          );
        }}
        ListEmptyComponent={<Text style={styles.noResults}>No results</Text>}
      />
    </Sheet>
  );
}

/** Field-looking button that opens a SelectSheet. */
export function SelectField({ label, value, placeholder, onPress, left }: { label?: string; value?: string; placeholder: string; onPress: () => void; left?: ReactNode }) {
  return (
    <View style={{ marginBottom: spacing.lg }}>
      {!!label && <Text style={styles.fieldLabel}>{label}</Text>}
      <Pressable onPress={onPress} style={styles.field} accessibilityRole="button" accessibilityLabel={label ?? placeholder}>
        {left}
        <Text style={[styles.fieldValue, !value && { color: colors.textSubtle }]} numberOfLines={1}>
          {value || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.surface, borderTopLeftRadius: radius.xxl, borderTopRightRadius: radius.xxl,
    paddingHorizontal: spacing.xl, paddingTop: spacing.sm, maxHeight: '85%', width: '100%', maxWidth: 560, alignSelf: 'center',
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginBottom: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  title: { fontSize: font.lg, fontWeight: '800', color: colors.textStrong },
  search: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.background, borderRadius: radius.md, paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: font.md, color: colors.text, outlineStyle: 'none' } as never,
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 13, paddingHorizontal: spacing.sm, borderRadius: radius.md },
  optionActive: { backgroundColor: colors.primaryTint },
  optionLabel: { fontSize: font.md, fontWeight: '700', color: colors.text },
  optionDesc: { fontSize: font.sm - 0.5, color: colors.textMuted, marginTop: 2 },
  noResults: { textAlign: 'center', color: colors.textMuted, padding: spacing.xl },
  fieldLabel: { fontSize: font.sm, fontWeight: '700', color: colors.textBody, marginBottom: spacing.sm },
  field: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 52, borderRadius: radius.md, borderWidth: 1.5,
    borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: spacing.md,
  },
  fieldValue: { flex: 1, fontSize: font.base, color: colors.text, fontWeight: '600' },
});
