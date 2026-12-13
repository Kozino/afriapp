import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { dialog } from '@/components/feedback/dialogStore';
import { AppHeader, Screen } from '@/components/ui';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font } from '@/theme';
import { BeneficiaryForm } from './BeneficiaryForm';

export default function AddBeneficiaryScreen() {
  const { t } = useT();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const addBeneficiary = useAppStore((s) => s.addBeneficiary);
  const setDraft = useAppStore((s) => s.setTransferDraft);

  return (
    <Screen header={<AppHeader title={t('addBeneficiary')} />} background={colors.surface}>
      <Text style={styles.subtitle}>Add someone you send money to. You can pay them by bank, mobile money or cash pickup.</Text>
      <BeneficiaryForm
        submitLabel={t('saveBeneficiary')}
        onSubmit={(input) => {
          const b = addBeneficiary(input);
          if (returnTo === 'send') {
            setDraft({ beneficiaryId: b.id, payoutMethod: b.payoutMethod });
            router.back();
            return;
          }
          dialog({
            title: 'Recipient saved',
            message: `${b.fullName} has been added to your recipients.`,
            icon: 'success',
            actions: [
              { label: 'Done', style: 'cancel', onPress: () => router.back() },
              { label: t('sendMoneyNow'), onPress: () => router.replace({ pathname: '/send', params: { beneficiaryId: b.id } }) },
            ],
          });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({ subtitle: { fontSize: font.md, color: colors.textMuted, lineHeight: 20 } });
