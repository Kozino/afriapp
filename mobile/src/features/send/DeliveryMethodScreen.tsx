import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader, Avatar, Badge, Button, Screen } from '@/components/ui';
import { availablePayoutMethods, getCorridor } from '@/constants/corridors';
import { TRANSFER_FEES } from '@/constants/pricing';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import type { PayoutMethod } from '@/types/models';

const META: Record<PayoutMethod, { icon: keyof typeof MaterialCommunityIcons.glyphMap; titleKey: 'bankTransfer' | 'mobileMoney' | 'cashPickup'; desc: string }> = {
  bank: { icon: 'bank', titleKey: 'bankTransfer', desc: 'Paid straight into their bank account' },
  mobile: { icon: 'cellphone', titleKey: 'mobileMoney', desc: 'Paid to their mobile money wallet' },
  cash: { icon: 'storefront-outline', titleKey: 'cashPickup', desc: 'Collected with ID at a partner location' },
};

/** How the recipient receives the money. Methods need matching recipient details. */
export default function DeliveryMethodScreen() {
  const { t } = useT();
  const { beneficiaryId } = useLocalSearchParams<{ beneficiaryId: string }>();
  const ben = useAppStore((s) => s.beneficiaries.find((b) => b.id === beneficiaryId));
  const draft = useAppStore((s) => s.transferDraft);
  const setDraft = useAppStore((s) => s.setTransferDraft);
  const [selected, setSelected] = useState<PayoutMethod>(draft.payoutMethod ?? ben?.payoutMethod ?? 'bank');

  if (!ben) {
    return (
      <Screen header={<AppHeader title={t('deliveryMethod')} />}>
        <Text>Recipient not found.</Text>
      </Screen>
    );
  }
  const corridor = getCorridor(ben.country);
  const methods = availablePayoutMethods(corridor);
  const hasDetails = (m: PayoutMethod) => (m === 'bank' ? !!ben.accountNumber : m === 'mobile' ? !!ben.mobileNumber : !!(ben.cashPartner || ben.phone));

  const onContinue = () => {
    if (!hasDetails(selected)) {
      router.push({ pathname: '/beneficiaries/[id]', params: { id: ben.id, method: selected } });
      return;
    }
    setDraft({ beneficiaryId: ben.id, payoutMethod: selected });
    router.back();
  };

  return (
    <Screen
      header={<AppHeader title={t('deliveryMethod')} />}
      footer={<Button label={hasDetails(selected) ? t('continue') : `Add ${t(META[selected].titleKey).toLowerCase()} details`} onPress={onContinue} />}
    >
      <View style={styles.recipient}>
        <Avatar name={ben.fullName} badge={corridor.flag} />
        <View>
          <Text style={styles.name}>{ben.fullName}</Text>
          <Text style={styles.country}>
            {corridor.flag} {corridor.country}
          </Text>
        </View>
      </View>
      <Text style={styles.section}>{t('howShouldTheyReceive')}</Text>
      {methods.map((m) => {
        const active = m === selected;
        return (
          <Pressable key={m} onPress={() => setSelected(m)} style={[styles.card, active && styles.cardActive]} accessibilityRole="radio" accessibilityState={{ selected: active }}>
            <View style={[styles.icon, active && { backgroundColor: colors.primary }]}>
              <MaterialCommunityIcons name={META[m].icon} size={22} color={active ? colors.white : colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{t(META[m].titleKey)}</Text>
              <Text style={styles.desc}>{META[m].desc}</Text>
              <View style={styles.badges}>
                <Badge label={corridor.delivery[m]} tone="success" icon="time-outline" />
                <Badge label={`Fee ${TRANSFER_FEES[m]} QAR`} tone="neutral" />
                {!hasDetails(m) ? <Badge label="Needs details" tone="warning" /> : null}
              </View>
            </View>
            <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={22} color={colors.primary} />
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  recipient: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderSoft },
  name: { fontWeight: '800', fontSize: font.base, color: colors.text },
  country: { color: colors.textMuted, fontSize: font.sm, marginTop: 2 },
  section: { fontSize: font.lg, fontWeight: '800', color: colors.textStrong, marginTop: spacing.xxl, marginBottom: spacing.md },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.border, marginBottom: spacing.md },
  cardActive: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  icon: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontWeight: '800', fontSize: font.md, color: colors.text },
  desc: { fontSize: font.xs + 0.5, color: colors.textMuted, marginTop: 2 },
  badges: { flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' },
});
