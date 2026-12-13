import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { dialog, toast } from '@/components/feedback/dialogStore';
import { AppHeader, Badge, Button, Card, EmptyState, Label, Screen, SelectField, SelectSheet, Sheet, TextField } from '@/components/ui';
import { QATAR_BANKS } from '@/constants/lists';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import type { PaymentMethod } from '@/types/models';

/** Bank accounts and cards used to fund the wallet. */
export default function LinkedAccountsScreen() {
  const { t } = useT();
  const methods = useAppStore((s) => s.paymentMethods);
  const setDefault = useAppStore((s) => s.setDefaultPaymentMethod);
  const remove = useAppStore((s) => s.removePaymentMethod);
  const add = useAppStore((s) => s.addPaymentMethod);
  const [bankOpen, setBankOpen] = useState(false);
  const [bankPicker, setBankPicker] = useState(false);
  const [bankName, setBankName] = useState('');
  const [iban, setIban] = useState('');

  const banks = methods.filter((m) => m.type === 'bank');
  const cards = methods.filter((m) => m.type === 'card');
  const ibanDigits = iban.replace(/\s/g, '').toUpperCase();
  const ibanValid = /^QA\d{2}[A-Z]{4}[A-Z0-9]{21}$/.test(ibanDigits);

  const manage = (m: PaymentMethod) =>
    dialog({
      title: `${m.label} •••• ${m.last4}`,
      message: m.isDefault ? 'This is your default funding method.' : undefined,
      icon: 'info',
      actions: [
        { label: 'Cancel', style: 'cancel' },
        ...(!m.isDefault ? [{ label: 'Set as default', onPress: () => (setDefault(m.id), toast('Default updated')) }] : []),
        { label: 'Remove', style: 'destructive' as const, onPress: () => (remove(m.id), toast('Removed')) },
      ],
    });

  const saveBank = () => {
    add({ type: 'bank', label: bankName, bankName, last4: ibanDigits.slice(-4), accountType: 'Current account' });
    setBankOpen(false);
    setBankName('');
    setIban('');
    toast('Bank account added');
  };

  const Item = ({ m }: { m: PaymentMethod }) => (
    <Pressable onPress={() => manage(m)} style={styles.item} accessibilityRole="button">
      <View style={styles.icon}>
        <MaterialCommunityIcons name={m.type === 'card' ? 'credit-card-outline' : 'bank'} size={22} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{m.label}</Text>
        <Text style={styles.sub}>
          •••• {m.last4}
          {m.expiry ? ` · expires ${m.expiry}` : m.accountType ? ` · ${m.accountType}` : ''}
        </Text>
      </View>
      {m.isDefault ? <Badge label={t('default')} /> : null}
      <MaterialCommunityIcons name="dots-vertical" size={20} color={colors.textMuted} />
    </Pressable>
  );

  return (
    <Screen header={<AppHeader title={t('linkedAccounts')} />}>
      {!methods.length ? <EmptyState icon="card-outline" title="No payment methods" message="Add a Qatar bank account or a debit card to fund your wallet." /> : null}
      {banks.length ? (
        <>
          <Label>{t('bankAccounts')}</Label>
          <Card style={styles.list}>{banks.map((m) => <Item key={m.id} m={m} />)}</Card>
        </>
      ) : null}
      {cards.length ? (
        <>
          <Label>{t('cards')}</Label>
          <Card style={styles.list}>{cards.map((m) => <Item key={m.id} m={m} />)}</Card>
        </>
      ) : null}
      <View style={{ gap: spacing.sm, marginTop: spacing.xl }}>
        <Button label="Add bank account" icon="business-outline" variant="secondary" onPress={() => setBankOpen(true)} />
        <Button label="Add debit card" icon="card-outline" variant="outline" onPress={() => router.push({ pathname: '/fund/card', params: { mode: 'save' } })} />
      </View>
      <Text style={styles.note}>Only accounts and cards in your own name can be used. Card details are tokenised by our payment processor; AfriSend only keeps the last 4 digits.</Text>

      <Sheet visible={bankOpen} onClose={() => setBankOpen(false)} title="Add bank account">
        <SelectField label="Bank" value={bankName} placeholder="Select your bank" onPress={() => setBankPicker(true)} />
        <TextField
          label="IBAN"
          value={iban}
          onChangeText={(v) => setIban((v.replace(/\s/g, '').toUpperCase().slice(0, 29).match(/.{1,4}/g) ?? []).join(' '))}
          placeholder="QA00 XXXX 0000 0000 0000 0000 0000 0"
          autoCapitalize="characters"
          error={iban && !ibanValid ? 'Qatar IBANs start with QA and have 29 characters.' : null}
        />
        <Button label="Save bank account" onPress={saveBank} disabled={!bankName || !ibanValid} />
        <SelectSheet visible={bankPicker} onClose={() => setBankPicker(false)} title="Select bank" options={QATAR_BANKS.map((b) => ({ value: b, label: b }))} selected={bankName} onSelect={setBankName} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: 0, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  icon: { width: 42, height: 42, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  name: { fontWeight: '800', color: colors.text, fontSize: font.md },
  sub: { color: colors.textMuted, fontSize: font.xs + 0.5, marginTop: 2 },
  note: { color: colors.textMuted, fontSize: font.xs, textAlign: 'center', marginTop: spacing.lg, lineHeight: 16 },
});
