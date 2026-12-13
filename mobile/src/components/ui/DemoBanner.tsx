import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { config } from '@/constants/config';
import { colors, font, spacing } from '@/theme';

/**
 * Thin strip reminding reviewers that this is a prototype: no real money,
 * no licensed partner yet. Tapping it opens the "About this demo" page.
 */
export function DemoBanner() {
  if (!config.isDemo) return null;
  return (
    <Pressable style={styles.bar} onPress={() => router.push('/about-demo')} accessibilityRole="button" accessibilityLabel="About this demo">
      <Ionicons name="flask-outline" size={13} color={colors.warning} />
      <Text style={styles.text}>Demo mode · no real money moves</Text>
      <Ionicons name="information-circle-outline" size={13} color={colors.warning} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: colors.warningSoft, paddingVertical: 5, paddingHorizontal: spacing.md,
  },
  text: { fontSize: font.xs, fontWeight: '700', color: '#92400E' },
});
