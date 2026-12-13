import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader, EmptyState, Notice, Screen } from '@/components/ui';
import { colors, font, spacing } from '@/theme';
import { LEGAL_DOCS, type LegalDocId } from './documents';

export default function LegalDocScreen() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const d = LEGAL_DOCS[doc as LegalDocId];
  if (!d) {
    return (
      <Screen header={<AppHeader title="Legal" />}>
        <EmptyState icon="document-outline" title="Document not found" />
      </Screen>
    );
  }
  return (
    <Screen header={<AppHeader title={d.title} />} background={colors.surface}>
      <Text style={styles.updated}>Last updated: {d.updated}</Text>
      <Notice tone="warning">Draft for the MVP. The final text will be approved by legal counsel and our licensed partner before launch.</Notice>
      {d.sections.map((s, i) => (
        <View key={s.heading} style={styles.section}>
          <Text style={styles.heading}>
            {i + 1}. {s.heading}
          </Text>
          <Text style={styles.body}>{s.body}</Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  updated: { color: colors.textMuted, fontSize: font.sm, marginBottom: spacing.md },
  section: { marginTop: spacing.xl },
  heading: { fontSize: font.base, fontWeight: '800', color: colors.textStrong, marginBottom: 6 },
  body: { fontSize: font.md, color: colors.textBody, lineHeight: 22 },
});
