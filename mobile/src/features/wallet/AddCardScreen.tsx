import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AppHeader, Button, Notice, Screen, TextField, ToggleRow } from '@/components/ui';
import { cardFundingFee } from '@/constants/pricing';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { formatAmount } from '@/utils/format';
import { cardBrand, isValidCardNumber, isValidExpiry } from '@/utils/validation';

/**
 * Card entry. Only the last 4 digits, brand and expiry are kept on the device;
 * in production the full number goes straight to the PCI-DSS payment
 * processor's SDK and never touches AfriSend's servers.
 */
export default function AddCardScreen() {
  const { t } = useT();
  const { amount, mode } = useLocalSearchParams<{ amount?: string; mode?: 'save' }>();
  const profileName = useAppStore((s) => s.profile?.fullName ?? '');
  const addPaymentMethod = useAppStore((s) => s.addPaymentMethod);
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [holder, setHolder] = useState(profileName.toUpperCase());
  const [save, setSave] = useState(true);
  const [touched, setTouched] = useState(false);

  const digits = number.replace(/\D/g, '');
  const brand = cardBrand(digits);
  const errors = {
    number: !isValidCardNumber(digits) ? 'Enter a valid card number.' : null,
    expiry: !isValidExpiry(expiry) ? 'Enter a future expiry date (MM/YY).' : null,
    cvv: !/^\d{3,4}$/.test(cvv) ? 'Enter the 3 or 4 digit code.' : null,
    holder: holder.trim().length < 3 ? 'Enter the name on the card.' : null,
  };
  const valid = !Object.values(errors).some(Boolean);
  const saveOnly = mode === 'save' || !Number(amount);

  const submit = () => {
    setTouched(true);
    if (!valid) return;
    const label = brand === 'visa' ? 'Visa debit' : brand === 'mastercard' ? 'Mastercard' : 'Debit card';
    let cardId = '';
    if (save || saveOnly) {
      cardId = addPaymentMethod({ type: 'card', label, brand, last4: digits.slice(-4), expiry, holderName: holder.trim() }).id;
    }
    if (saveOnly) {
      router.back();
      return;
    }
    router.replace({ pathname: '/fund/otp', params: { amount: amount ?? '0', cardId, last4: digits.slice(-4), label } });
  };

  return (
    <Screen
      header={<AppHeader title={saveOnly ? 'Add a card' : t('addCard')} />}
      footer={<Button label={saveOnly ? 'Save card' : `${t('saveAndPay')} · ${formatAmount(Number(amount ?? 0) + cardFundingFee(Number(amount ?? 0)))} QAR`} onPress={submit} disabled={touched && !valid} testID="card-submit" />}
    >
      <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.card}>
        <Text style={styles.brand}>{brand === 'visa' ? 'VISA' : brand === 'mastercard' ? 'Mastercard' : 'CARD'}</Text>
        <Text style={styles.number}>{(digits.padEnd(16, '•').match(/.{1,4}/g) ?? []).join('  ')}</Text>
        <View style={styles.cardRow}>
          <View>
            <Text style={styles.cardLabel}>{t('cardHolder').toUpperCase()}</Text>
            <Text style={styles.cardValue} numberOfLines={1}>{holder || 'NAME SURNAME'}</Text>
          </View>
          <View>
            <Text style={styles.cardLabel}>EXPIRES</Text>
            <Text style={styles.cardValue}>{expiry || 'MM/YY'}</Text>
          </View>
        </View>
      </LinearGradient>

      <TextField
        label={t('cardNumber')}
        value={number}
        onChangeText={(v) => setNumber((v.replace(/\D/g, '').slice(0, 19).match(/.{1,4}/g) ?? []).join(' '))}
        placeholder="1234 5678 9012 3456"
        keyboardType="number-pad"
        autoComplete="cc-number"
        icon="card-outline"
        error={touched ? errors.number : null}
      />
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <TextField
            label={t('expiryDate')}
            value={expiry}
            onChangeText={(v) => {
              const d = v.replace(/\D/g, '').slice(0, 4);
              setExpiry(d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
            }}
            placeholder="MM/YY"
            keyboardType="number-pad"
            autoComplete="cc-exp"
            error={touched ? errors.expiry : null}
          />
        </View>
        <View style={{ flex: 1 }}>
          <TextField label="CVV" value={cvv} onChangeText={(v) => setCvv(v.replace(/\D/g, '').slice(0, 4))} placeholder="123" keyboardType="number-pad" secureTextEntry autoComplete="cc-csc" error={touched ? errors.cvv : null} />
        </View>
      </View>
      <TextField label={t('cardHolder')} value={holder} onChangeText={(v) => setHolder(v.toUpperCase())} placeholder="NAME ON CARD" autoCapitalize="characters" autoComplete="cc-name" error={touched ? errors.holder : null} />
      {!saveOnly ? (
        <View style={styles.toggle}>
          <ToggleRow icon="bookmark-outline" title={t('saveCardTitle')} subtitle={t('saveCardDesc')} value={save} onValueChange={setSave} last />
        </View>
      ) : null}
      <Notice tone="info" icon="lock-closed-outline">
        Demo: use any valid test number such as 4242 4242 4242 4242. Only the last 4 digits are stored, and the CVV is never stored.
      </Notice>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.xl, padding: spacing.xl, marginBottom: spacing.xl, minHeight: 180, justifyContent: 'space-between' },
  brand: { color: colors.white, fontWeight: '900', fontSize: font.lg, alignSelf: 'flex-end', fontStyle: 'italic' },
  number: { color: colors.white, fontSize: 20, fontWeight: '700', letterSpacing: 1.5, marginVertical: spacing.lg },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between' },
  cardLabel: { color: colors.mint, fontSize: 10, fontWeight: '700' },
  cardValue: { color: colors.white, fontWeight: '700', fontSize: font.md, marginTop: 2, maxWidth: 200 },
  row: { flexDirection: 'row', gap: spacing.md },
  toggle: { borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.lg },
});
