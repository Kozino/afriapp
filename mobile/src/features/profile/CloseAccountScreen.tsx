import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { confirm } from '@/components/feedback/dialogStore';
import { PinConfirmSheet } from '@/components/domain/PinConfirmSheet';
import { AppHeader, Button, Chip, Notice, Screen } from '@/components/ui';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import { formatAmount } from '@/utils/format';

const REASONS = ['I no longer need it', 'Fees or rates', 'Moving out of Qatar', 'Privacy concerns', 'Other'];

export default function CloseAccountScreen() {
  const balance = useAppStore((s) => s.balance);
  const open = useAppStore((s) => s.transactions.some((t) => t.status === 'processing' || t.status === 'pending'));
  const closeAccount = useAppStore((s) => s.closeAccount);
  const [reason, setReason] = useState<string | null>(null);
  const [pinOpen, setPinOpen] = useState(false);
  const blocked = balance > 0 || open;

  return (
    <Screen header={<AppHeader title="Close account" />} footer={<Button label="Close my account" variant="danger" disabled={blocked || !reason} onPress={() => setPinOpen(true)} />}>
      <Text style={styles.title}>We are sorry to see you go</Text>
      <Text style={styles.body}>Closing your account signs you out everywhere and deletes your recipients and settings from this device. By law we keep transaction records for the period required by Qatar AML regulations.</Text>
      {balance > 0 ? (
        <Notice tone="warning" title="Withdraw your balance first">
          You still have {formatAmount(balance)} QAR in your wallet. Send it to a recipient or contact support to withdraw it to your bank.
        </Notice>
      ) : null}
      {open ? (
        <View style={{ marginTop: spacing.sm }}>
          <Notice tone="warning">You have transfers or top-ups still in progress. Wait until they finish.</Notice>
        </View>
      ) : null}
      <Text style={styles.label}>Why are you leaving?</Text>
      <View style={styles.reasons}>
        {REASONS.map((r) => (
          <Chip key={r} label={r} active={reason === r} onPress={() => setReason(r)} />
        ))}
      </View>
      <PinConfirmSheet
        visible={pinOpen}
        onClose={() => setPinOpen(false)}
        title="Confirm with PIN"
        onConfirmed={() =>
          confirm({
            title: 'Close account permanently?',
            message: 'This cannot be undone.',
            confirmLabel: 'Close account',
            destructive: true,
            onConfirm: () => {
              closeAccount();
              router.replace('/');
            },
          })
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: font.xl, fontWeight: '800', color: colors.textStrong },
  body: { color: colors.textMuted, fontSize: font.md, lineHeight: 20, marginVertical: spacing.lg },
  label: { fontSize: font.sm, fontWeight: '700', color: colors.textBody, marginTop: spacing.xl, marginBottom: spacing.sm },
  reasons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
