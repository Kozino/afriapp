import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PAYOUT_LABEL } from '@/components/domain/TransactionRow';
import { Avatar, Button, EmptyState, HeaderIconButton } from '@/components/ui';
import { getCorridor } from '@/constants/corridors';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { maskAccount } from '@/utils/format';

/** "Send" tab: everyone the user can send to, with search and favourites. */
export default function RecipientsScreen() {
  const { t } = useT();
  const beneficiaries = useAppStore((s) => s.beneficiaries);
  const updateBeneficiary = useAppStore((s) => s.updateBeneficiary);
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return beneficiaries
      .filter((b) => !query || `${b.fullName} ${getCorridor(b.country).country} ${b.bankName ?? b.mobileProvider ?? ''}`.toLowerCase().includes(query))
      .sort((a, b) => Number(!!b.favourite) - Number(!!a.favourite) || a.fullName.localeCompare(b.fullName));
  }, [beneficiaries, q]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.frame}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('recipients')}</Text>
          <HeaderIconButton icon="person-add-outline" label="Add recipient" onPress={() => router.push('/beneficiaries/new')} />
        </View>

        <Pressable style={styles.sendNew} onPress={() => router.push('/send')} accessibilityRole="button">
          <View style={styles.sendIcon}>
            <Ionicons name="paper-plane" size={20} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sendTitle}>{t('sendMoney')}</Text>
            <Text style={styles.sendSub}>Bank, mobile money or cash pickup in 16 countries</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.white} />
        </Pressable>

        {beneficiaries.length > 3 ? (
          <View style={styles.search}>
            <Ionicons name="search" size={18} color={colors.textSubtle} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search recipients" placeholderTextColor={colors.textSubtle} style={styles.searchInput} />
          </View>
        ) : null}

        <FlatList
          data={list}
          keyExtractor={(b) => b.id}
          contentContainerStyle={styles.list}
          renderItem={({ item: b }) => {
            const c = getCorridor(b.country);
            return (
              <View style={styles.card}>
                <Pressable style={styles.cardMain} onPress={() => router.push({ pathname: '/send', params: { beneficiaryId: b.id } })} accessibilityRole="button" accessibilityLabel={`Send to ${b.fullName}`}>
                  <Avatar name={b.fullName} badge={c.flag} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{b.fullName}</Text>
                    <Text style={styles.sub} numberOfLines={1}>
                      {PAYOUT_LABEL[b.payoutMethod]} · {b.bankName ?? b.mobileProvider ?? b.cashPartner} {maskAccount(b.accountNumber ?? b.mobileNumber)}
                    </Text>
                  </View>
                </Pressable>
                <Pressable onPress={() => updateBeneficiary(b.id, { favourite: !b.favourite })} hitSlop={8} accessibilityLabel={b.favourite ? 'Remove from favourites' : 'Add to favourites'}>
                  <Ionicons name={b.favourite ? 'star' : 'star-outline'} size={20} color={b.favourite ? '#F59E0B' : colors.textSubtle} />
                </Pressable>
                <Pressable onPress={() => router.push({ pathname: '/beneficiaries/[id]', params: { id: b.id } })} hitSlop={8} accessibilityLabel={`Edit ${b.fullName}`}>
                  <Ionicons name="create-outline" size={20} color={colors.textMuted} />
                </Pressable>
              </View>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title={q ? 'No recipients found' : 'No recipients yet'}
              message={q ? undefined : 'Add the people you send money to and pay them in a few taps.'}
              action={q ? undefined : <Button label={t('addBeneficiary')} icon="person-add-outline" onPress={() => router.push('/beneficiaries/new')} />}
            />
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  title: { fontSize: font.xl, fontWeight: '800', color: colors.textStrong },
  sendNew: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.primary, marginHorizontal: spacing.xl, padding: spacing.lg, borderRadius: radius.lg },
  sendIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primaryMid, alignItems: 'center', justifyContent: 'center' },
  sendTitle: { color: colors.white, fontWeight: '800', fontSize: font.base },
  sendSub: { color: colors.mint, fontSize: font.xs + 0.5, marginTop: 2 },
  search: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginHorizontal: spacing.xl, marginTop: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: font.md, color: colors.text, outlineStyle: 'none' } as never,
  list: { padding: spacing.xl, gap: spacing.sm },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg, paddingRight: spacing.lg, borderWidth: 1, borderColor: colors.borderSoft },
  cardMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  name: { fontSize: font.md, fontWeight: '800', color: colors.text },
  sub: { fontSize: font.xs + 0.5, color: colors.textMuted, marginTop: 2 },
});
