import { Icon } from '@/components/ui/Icon';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { toast } from '@/components/feedback/dialogStore';
import { AppHeader, Button, Card, EmptyState, FlagRound, Notice, Screen, SelectField, SelectSheet, Sheet, TextField } from '@/components/ui';
import { CORRIDORS, getCorridor } from '@/constants/corridors';
import { customerRate } from '@/constants/pricing';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import type { CountryCode } from '@/types/models';
import { formatRate, sanitizeAmountInput } from '@/utils/format';
import { simulatedRate } from '@/utils/rates';

export default function RateAlertsScreen() {
  const alerts = useAppStore((s) => s.rateAlerts);
  const enabled = useAppStore((s) => s.preferences.rateAlerts);
  const add = useAppStore((s) => s.addRateAlert);
  const toggle = useAppStore((s) => s.toggleRateAlert);
  const remove = useAppStore((s) => s.removeRateAlert);
  const [open, setOpen] = useState(false);
  const [picker, setPicker] = useState(false);
  const [country, setCountry] = useState<CountryCode>('NG');
  const [target, setTarget] = useState('');

  const current = customerRate(simulatedRate(country));
  const targetNum = Number(target) || 0;

  const save = () => {
    add({ country, targetRate: targetNum });
    setOpen(false);
    setTarget('');
    toast('Rate alert created');
  };

  return (
    <Screen header={<AppHeader title="Rate alerts" />} footer={<Button label="New rate alert" icon="add" onPress={() => setOpen(true)} />}>
      {!enabled ? <Notice tone="warning">Rate alerts are turned off in Settings, so you will not be notified.</Notice> : null}
      {alerts.length === 0 ? (
        <EmptyState icon="notifications-outline" title="No rate alerts" message="We will notify you as soon as the rate reaches your target." />
      ) : (
        alerts.map((a) => {
          const c = getCorridor(a.country);
          const now = customerRate(simulatedRate(a.country));
          return (
            <Card key={a.id} style={styles.card}>
              <FlagRound code={c.code} size={32} ring="transparent" />
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>
                  QAR → {c.currency} at {formatRate(a.targetRate)}
                </Text>
                <Text style={styles.sub}>
                  Now {formatRate(now)} · {a.active ? 'Watching' : 'Paused or reached'}
                </Text>
              </View>
              <Switch value={a.active} onValueChange={() => toggle(a.id)} trackColor={{ false: colors.border, true: colors.successBright }} thumbColor={colors.white} accessibilityLabel="Alert active" />
              <Pressable onPress={() => remove(a.id)} hitSlop={8} accessibilityLabel="Delete alert">
                <Icon name="trash-outline" size={20} color={colors.textMuted} />
              </Pressable>
            </Card>
          );
        })
      )}

      <Sheet visible={open} onClose={() => setOpen(false)} title="New rate alert">
        <SelectField label="Currency" value={`${getCorridor(country).flag} ${getCorridor(country).country} (${getCorridor(country).currency})`} placeholder="Select" onPress={() => setPicker(true)} />
        <TextField
          label={`Notify me when 1 QAR reaches`}
          value={target}
          onChangeText={(v) => setTarget(sanitizeAmountInput(v))}
          keyboardType="decimal-pad"
          placeholder={formatRate(current * 1.005)}
          suffix={<Text style={styles.suffix}>{getCorridor(country).currency}</Text>}
          hint={`Current rate: ${formatRate(current)}`}
          error={targetNum && targetNum <= current ? 'Choose a rate above the current rate.' : null}
        />
        <Button label="Create alert" onPress={save} disabled={!targetNum || targetNum <= current} />
        <SelectSheet visible={picker} onClose={() => setPicker(false)} title="Currency" searchable options={CORRIDORS.map((c) => ({ value: c.code, label: c.country, description: c.currency }))} selected={country} onSelect={(v) => setCountry(v as CountryCode)} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  title: { fontWeight: '800', color: colors.text, fontSize: font.md },
  sub: { color: colors.textMuted, fontSize: font.xs + 0.5, marginTop: 2 },
  suffix: { fontWeight: '800', color: colors.textMuted },
});
