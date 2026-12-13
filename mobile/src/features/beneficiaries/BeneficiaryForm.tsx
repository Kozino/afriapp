import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, FlagCircle, Notice, SelectField, SelectSheet, TextField } from '@/components/ui';
import { availablePayoutMethods, CORRIDORS, getCorridor } from '@/constants/corridors';
import { RELATIONSHIPS, relationshipLabel } from '@/constants/lists';
import { api } from '@/services/api';
import { colors, font, radius, spacing } from '@/theme';
import type { Beneficiary, CountryCode, PayoutMethod, Relationship } from '@/types/models';

export type BeneficiaryInput = Omit<Beneficiary, 'id' | 'createdAt'>;

const METHOD_META: Record<PayoutMethod, { label: string; icon: keyof typeof MaterialCommunityIcons.glyphMap }> = {
  bank: { label: 'Bank account', icon: 'bank' },
  mobile: { label: 'Mobile money', icon: 'cellphone' },
  cash: { label: 'Cash pickup', icon: 'storefront-outline' },
};

/** Shared add/edit form with bank account-name lookup. */
export function BeneficiaryForm({
  initial,
  initialMethod,
  submitLabel,
  onSubmit,
}: {
  initial?: Beneficiary;
  initialMethod?: PayoutMethod;
  submitLabel: string;
  onSubmit: (b: BeneficiaryInput) => void;
}) {
  const [country, setCountry] = useState<CountryCode>(initial?.country ?? 'NG');
  const corridor = getCorridor(country);
  const methods = availablePayoutMethods(corridor);
  const [method, setMethod] = useState<PayoutMethod>(initialMethod ?? initial?.payoutMethod ?? 'bank');
  const [fullName, setFullName] = useState(initial?.fullName ?? '');
  const [relationship, setRelationship] = useState<Relationship | undefined>(initial?.relationship);
  const [bankCode, setBankCode] = useState(initial?.bankCode ?? corridor.banks[0]?.code ?? '');
  const [accountNumber, setAccountNumber] = useState(initial?.accountNumber ?? '');
  const [provider, setProvider] = useState(initial?.mobileProvider ?? corridor.mobileProviders[0] ?? '');
  const [mobileNumber, setMobileNumber] = useState(initial?.mobileNumber ?? '');
  const [cashPartner, setCashPartner] = useState(initial?.cashPartner ?? corridor.cashPartners[0] ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [verifiedName, setVerifiedName] = useState<string | undefined>(initial?.verifiedName);
  const [lookup, setLookup] = useState<'idle' | 'loading' | 'ok' | 'fail'>(initial?.verifiedName ? 'ok' : 'idle');
  const [sheet, setSheet] = useState<null | 'bank' | 'provider' | 'cash' | 'relationship'>(null);
  const [touched, setTouched] = useState(false);

  const resetLookup = () => {
    setVerifiedName(undefined);
    setLookup('idle');
  };

  // Changing country resets the method-specific fields.
  const changeCountry = (code: CountryCode) => {
    if (code === country) return;
    const c = getCorridor(code);
    setCountry(code);
    setBankCode(c.banks[0]?.code ?? '');
    setProvider(c.mobileProviders[0] ?? '');
    setCashPartner(c.cashPartners[0] ?? '');
    setAccountNumber('');
    resetLookup();
    if (!availablePayoutMethods(c).includes(method)) setMethod(availablePayoutMethods(c)[0]);
  };

  // Account-name lookup runs once the bank account number is complete.
  const lookupSeq = useRef(0);
  const runLookup = (account: string, bankCodeValue: string) => {
    if (account.length !== corridor.accountLength) {
      resetLookup();
      return;
    }
    const seq = ++lookupSeq.current;
    setLookup('loading');
    api
      .resolveAccount(country, bankCodeValue, account)
      .then((res) => {
        if (seq !== lookupSeq.current) return;
        if (res) {
          setVerifiedName(res.accountName);
          setLookup('ok');
          setFullName((name) => name || titleCase(res.accountName));
        } else {
          setVerifiedName(undefined);
          setLookup('fail');
        }
      })
      .catch(() => seq === lookupSeq.current && setLookup('fail'));
  };

  const onAccountChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, corridor.accountLength);
    setAccountNumber(digits);
    runLookup(digits, bankCode);
  };

  const onBankChange = (code: string) => {
    setBankCode(code);
    runLookup(accountNumber, code);
  };

  const bank = corridor.banks.find((b) => b.code === bankCode);
  const errors = {
    fullName: fullName.trim().split(' ').filter(Boolean).length < 2 ? 'Enter first and last name as on their ID.' : null,
    relationship: !relationship ? 'Select your relationship.' : null,
    account:
      method === 'bank' && accountNumber.length !== corridor.accountLength
        ? `${corridor.country} account numbers have ${corridor.accountLength} digits.`
        : method === 'mobile' && mobileNumber.replace(/\D/g, '').length < 9
          ? 'Enter a valid mobile money number.'
          : method === 'cash' && phone.replace(/\D/g, '').length < 8
            ? 'Enter the recipient phone number for pickup notifications.'
            : null,
    lookup: method === 'bank' && lookup === 'fail' ? 'We could not verify this account. Check the number and bank.' : null,
  };
  const valid = !errors.fullName && !errors.relationship && !errors.account && !errors.lookup && lookup !== 'loading';

  const submit = () => {
    setTouched(true);
    if (!valid || !relationship) return;
    onSubmit({
      fullName: fullName.trim(),
      country,
      payoutMethod: method,
      relationship,
      bankName: method === 'bank' ? bank?.name : initial?.bankName,
      bankCode: method === 'bank' ? bankCode : initial?.bankCode,
      accountNumber: method === 'bank' ? accountNumber : initial?.accountNumber,
      mobileProvider: method === 'mobile' ? provider : initial?.mobileProvider,
      mobileNumber: method === 'mobile' ? mobileNumber.replace(/\s/g, '') : initial?.mobileNumber,
      cashPartner: method === 'cash' ? cashPartner : initial?.cashPartner,
      phone: method === 'cash' ? phone : initial?.phone,
      verifiedName: method === 'bank' ? verifiedName : initial?.verifiedName,
      favourite: initial?.favourite,
    });
  };

  return (
    <View>
      <Text style={styles.section}>DESTINATION COUNTRY</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.countries}>
        {CORRIDORS.map((c) => {
          const active = c.code === country;
          return (
            <Pressable key={c.code} onPress={() => changeCountry(c.code)} style={[styles.country, active && styles.countryActive]} accessibilityRole="radio" accessibilityState={{ selected: active }} accessibilityLabel={c.country}>
              <FlagCircle colors={c.flagColors} size={30} />
              <Text style={[styles.countryName, active && { color: colors.primary }]} numberOfLines={1}>
                {c.country}
              </Text>
              <Text style={styles.countryCcy}>{c.currency}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.section}>PAYOUT METHOD</Text>
      <View style={styles.methods}>
        {methods.map((m) => {
          const active = m === method;
          return (
            <Pressable key={m} onPress={() => setMethod(m)} style={[styles.method, active && styles.methodActive]} accessibilityRole="radio" accessibilityState={{ selected: active }}>
              <MaterialCommunityIcons name={METHOD_META[m].icon} size={22} color={active ? colors.white : colors.primary} />
              <Text style={[styles.methodText, active && { color: colors.white }]}>{METHOD_META[m].label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: spacing.xl }}>
        {method === 'bank' ? (
          <>
            <SelectField label="Bank" value={bank?.name} placeholder="Select bank" onPress={() => setSheet('bank')} />
            <TextField
              label="Account number"
              value={accountNumber}
              onChangeText={onAccountChange}
              placeholder={`${corridor.accountLength}-digit account number`}
              keyboardType="number-pad"
              error={touched ? errors.account ?? errors.lookup : errors.lookup}
              suffix={lookup === 'loading' ? <ActivityIndicator size="small" color={colors.primary} /> : lookup === 'ok' ? <Ionicons name="checkmark-circle" size={20} color={colors.success} /> : null}
            />
            {lookup === 'ok' && verifiedName ? (
              <View style={styles.verified}>
                <Ionicons name="shield-checkmark" size={16} color={colors.success} />
                <Text style={styles.verifiedText}>
                  Account name: <Text style={{ fontWeight: '800' }}>{verifiedName}</Text>
                </Text>
              </View>
            ) : null}
          </>
        ) : method === 'mobile' ? (
          <>
            <SelectField label="Mobile money provider" value={provider} placeholder="Select provider" onPress={() => setSheet('provider')} />
            <TextField label="Mobile money number" value={mobileNumber} onChangeText={setMobileNumber} placeholder="e.g. 0712 345 678" keyboardType="phone-pad" error={touched ? errors.account : null} />
          </>
        ) : (
          <>
            <SelectField label="Pickup partner" value={cashPartner} placeholder="Select partner" onPress={() => setSheet('cash')} />
            <TextField label="Recipient phone number" value={phone} onChangeText={setPhone} placeholder="Used to send the pickup code" keyboardType="phone-pad" error={touched ? errors.account : null} hint="The recipient must bring a valid ID that matches the name below." />
          </>
        )}

        <TextField label="Recipient full legal name" icon="person-outline" value={fullName} onChangeText={setFullName} placeholder="As shown on their ID" autoComplete="off" error={touched ? errors.fullName : null} />
        <SelectField label="Relationship to you" value={relationship ? relationshipLabel(relationship) : undefined} placeholder="Select relationship" onPress={() => setSheet('relationship')} />
        {touched && errors.relationship ? <Text style={styles.error}>{errors.relationship}</Text> : null}
      </View>

      {method === 'bank' && lookup === 'ok' && verifiedName && fullName && !namesMatch(verifiedName, fullName) ? (
        <Notice tone="warning">The name you entered is different from the name on the account. Please double-check before sending.</Notice>
      ) : null}

      <Button label={submitLabel} onPress={submit} disabled={touched && !valid} style={{ marginTop: spacing.xl }} testID="beneficiary-submit" />

      <SelectSheet visible={sheet === 'bank'} onClose={() => setSheet(null)} title="Select bank" options={corridor.banks.map((b) => ({ value: b.code, label: b.name }))} selected={bankCode} onSelect={onBankChange} />
      <SelectSheet visible={sheet === 'provider'} onClose={() => setSheet(null)} title="Mobile money provider" options={corridor.mobileProviders.map((p) => ({ value: p, label: p }))} selected={provider} onSelect={setProvider} />
      <SelectSheet visible={sheet === 'cash'} onClose={() => setSheet(null)} title="Pickup partner" options={corridor.cashPartners.map((p) => ({ value: p, label: p }))} selected={cashPartner} onSelect={setCashPartner} />
      <SelectSheet visible={sheet === 'relationship'} onClose={() => setSheet(null)} title="Relationship" options={RELATIONSHIPS} selected={relationship} onSelect={setRelationship} />
    </View>
  );
}

const titleCase = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const namesMatch = (a: string, b: string) => {
  const norm = (x: string) => x.toLowerCase().split(/\s+/).filter(Boolean).sort().join(' ');
  return norm(a) === norm(b);
};

const styles = StyleSheet.create({
  section: { fontSize: font.xs, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8, marginTop: spacing.xl, marginBottom: spacing.sm },
  countries: { gap: spacing.sm, paddingRight: spacing.lg },
  country: { width: 92, alignItems: 'center', padding: spacing.sm, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface, gap: 4 },
  countryActive: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  countryName: { fontSize: font.xs, fontWeight: '700', color: colors.text },
  countryCcy: { fontSize: 10, color: colors.textMuted, fontWeight: '600' },
  methods: { flexDirection: 'row', gap: spacing.sm },
  method: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface },
  methodActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  methodText: { fontSize: font.xs + 0.5, fontWeight: '800', color: colors.primary },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.mintSoft, padding: spacing.md, borderRadius: radius.md, marginTop: -6, marginBottom: spacing.lg },
  verifiedText: { color: colors.success, fontSize: font.sm, flex: 1 },
  error: { color: colors.danger, fontSize: font.xs, fontWeight: '600', marginTop: -8, marginBottom: spacing.md },
});
