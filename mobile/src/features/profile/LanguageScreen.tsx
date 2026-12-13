import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toast } from '@/components/feedback/dialogStore';
import { AppHeader, Card, Notice, Screen } from '@/components/ui';
import { LANGUAGES, useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';

export default function LanguageScreen() {
  const { t, lang } = useT();
  const setLanguage = useAppStore((s) => s.setLanguage);
  return (
    <Screen header={<AppHeader title={t('languageAndRegion')} />}>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {LANGUAGES.map((l, i) => {
          const active = l.id === lang;
          return (
            <Pressable
              key={l.id}
              onPress={() => {
                setLanguage(l.id);
                toast(`Language: ${l.nativeName}`);
              }}
              style={[styles.row, i < LANGUAGES.length - 1 && styles.divider, active && { backgroundColor: colors.primaryTint }]}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
            >
              <Text style={styles.flag}>{l.flag}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{l.nativeName}</Text>
                <Text style={styles.sub}>{l.name}</Text>
              </View>
              <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={22} color={colors.primary} />
            </Pressable>
          );
        })}
      </Card>
      <View style={{ marginTop: spacing.lg }}>
        <Notice>Currency is QAR for your wallet. Some newer screens are in English while translations are completed.</Notice>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  flag: { fontSize: 26 },
  name: { fontWeight: '800', color: colors.text, fontSize: font.md },
  sub: { color: colors.textMuted, fontSize: font.xs + 0.5 },
});
