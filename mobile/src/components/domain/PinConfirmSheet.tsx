import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PinPad, Sheet } from '@/components/ui';
import { config } from '@/constants/config';
import { useBiometrics } from '@/hooks/useBiometrics';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';

const MAX_ATTEMPTS = 5;

interface Props {
  visible: boolean;
  onClose: () => void;
  onConfirmed: () => void;
  title?: string;
  subtitle?: string;
}

/** Asks for the transaction PIN (or biometrics) before a sensitive action. */
export function PinConfirmSheet({ visible, onClose, onConfirmed, title = 'Enter your PIN', subtitle }: Props) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {/* Body mounts fresh each time the sheet opens, so the entered PIN never lingers. */}
      {visible ? <PinBody onClose={onClose} onConfirmed={onConfirmed} subtitle={subtitle} /> : null}
    </Sheet>
  );
}

function PinBody({ onClose, onConfirmed, subtitle }: Omit<Props, 'visible' | 'title'>) {
  const verifyPin = useAppStore((s) => s.verifyPin);
  const biometricsEnabled = useAppStore((s) => !!s.security?.biometricsEnabled);
  const bio = useBiometrics();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const succeed = () => {
    onClose();
    onConfirmed();
  };

  const check = async (value: string) => {
    if (await verifyPin(value)) return succeed();
    const n = attempts + 1;
    setAttempts(n);
    setPin('');
    setError(n >= MAX_ATTEMPTS ? 'Too many attempts. Reset your PIN in Security settings.' : `Incorrect PIN. ${MAX_ATTEMPTS - n} attempts left.`);
  };

  const approveWithBiometrics = async () => {
    if (await bio.authenticate('Approve this action')) succeed();
  };

  return (
    <>
      {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      <View style={{ paddingVertical: spacing.lg }}>
        <PinPad
          value={pin}
          onChange={(v) => {
            setError(null);
            setPin(v);
          }}
          error={!!error}
          onComplete={attempts >= MAX_ATTEMPTS ? undefined : check}
          leftAction={biometricsEnabled && bio.available ? { icon: 'finger-print', label: `Use ${bio.label}`, onPress: approveWithBiometrics } : undefined}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : config.isDemo ? <Text style={styles.hint}>Demo account PIN: {config.demoAccount.pin}</Text> : null}
    </>
  );
}

const styles = StyleSheet.create({
  subtitle: { fontSize: font.md, color: colors.textMuted, marginBottom: spacing.sm },
  error: { color: colors.danger, textAlign: 'center', fontWeight: '700', fontSize: font.sm },
  hint: { color: colors.textSubtle, textAlign: 'center', fontSize: font.xs },
});
