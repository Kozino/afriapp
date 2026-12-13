import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { confirm, toast } from '@/components/feedback/dialogStore';
import { AppHeader, Button, EmptyState, Screen } from '@/components/ui';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, spacing } from '@/theme';
import type { PayoutMethod } from '@/types/models';
import { BeneficiaryForm } from './BeneficiaryForm';

export default function EditBeneficiaryScreen() {
  const { t } = useT();
  const { id, method } = useLocalSearchParams<{ id: string; method?: PayoutMethod }>();
  const ben = useAppStore((s) => s.beneficiaries.find((b) => b.id === id));
  const updateBeneficiary = useAppStore((s) => s.updateBeneficiary);
  const removeBeneficiary = useAppStore((s) => s.removeBeneficiary);
  const setDraft = useAppStore((s) => s.setTransferDraft);

  if (!ben) {
    return (
      <Screen header={<AppHeader title={t('editBeneficiary')} />}>
        <EmptyState icon="person-outline" title="Recipient not found" />
      </Screen>
    );
  }

  return (
    <Screen header={<AppHeader title={t('editBeneficiary')} />} background={colors.surface}>
      <BeneficiaryForm
        initial={ben}
        initialMethod={method}
        submitLabel={t('saveChanges')}
        onSubmit={(input) => {
          updateBeneficiary(ben.id, input);
          if (method) setDraft({ beneficiaryId: ben.id, payoutMethod: input.payoutMethod });
          toast('Recipient updated');
          router.back();
        }}
      />
      <View style={{ marginTop: spacing.md }}>
        <Button
          label={t('deleteBeneficiary')}
          variant="danger"
          icon="trash-outline"
          onPress={() =>
            confirm({
              title: `Delete ${ben.fullName}?`,
              message: 'Past transfers stay in your history.',
              confirmLabel: 'Delete',
              destructive: true,
              onConfirm: () => {
                removeBeneficiary(ben.id);
                toast('Recipient deleted');
                router.back();
              },
            })
          }
        />
      </View>
    </Screen>
  );
}
