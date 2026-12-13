import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { dialog } from '@/components/feedback/dialogStore';
import { AppHeader, Button, Notice, Screen, SelectField, SelectSheet, TextField } from '@/components/ui';
import { INCOME_BANDS, SOURCES_OF_FUNDS } from '@/constants/lists';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { pickFromLibrary, takeWithCamera, useCaptureStore } from './captureStore';

/** Tier 2 enhanced due diligence: occupation, source of funds, proof of address. */
export default function UpgradeTierScreen() {
  const profile = useAppStore((s) => s.profile);
  const submitKycLevel2 = useAppStore((s) => s.submitKycLevel2);
  const proof = useCaptureStore((s) => s.photos.address);
  const [occupation, setOccupation] = useState(profile?.occupation ?? '');
  const [employer, setEmployer] = useState('');
  const [source, setSource] = useState('');
  const [income, setIncome] = useState('');
  const [sheet, setSheet] = useState<null | 'source' | 'income'>(null);
  const [loading, setLoading] = useState(false);
  const valid = occupation.trim().length > 1 && employer.trim().length > 1 && !!source && !!income && !!proof;

  const addProof = () =>
    dialog({
      title: 'Proof of address',
      message: 'A utility bill (Kahramaa), tenancy contract or bank statement from the last 3 months.',
      icon: 'info',
      actions: [
        { label: 'Cancel', style: 'cancel' },
        { label: 'Choose file', onPress: () => void pickFromLibrary('address') },
        { label: 'Take photo', onPress: () => void takeWithCamera('address') },
      ],
    });

  const submit = async () => {
    if (!proof) return;
    setLoading(true);
    const res = await submitKycLevel2({ occupation, employer, sourceOfFunds: source, monthlyIncome: income, proofOfAddressUri: proof });
    setLoading(false);
    useCaptureStore.getState().clear();
    if (res.ok) router.replace('/kyc/success');
    else dialog({ title: 'Upgrade not approved', message: res.error, icon: 'danger' });
  };

  return (
    <Screen header={<AppHeader title="Upgrade to Tier 2" />} footer={<Button label="Submit" onPress={submit} disabled={!valid} loading={loading} />}>
      <Notice tone="info">Tier 2 raises your limit to 50,000 QAR a month. We need a little more about your work and where your money comes from.</Notice>
      <View style={{ height: spacing.xl }} />
      <TextField label="Occupation" icon="briefcase-outline" value={occupation} onChangeText={setOccupation} placeholder="e.g. Civil engineer" />
      <TextField label="Employer" icon="business-outline" value={employer} onChangeText={setEmployer} placeholder="Company name" />
      <SelectField label="Main source of funds" value={source} placeholder="Select" onPress={() => setSheet('source')} />
      <SelectField label="Monthly income" value={income} placeholder="Select range" onPress={() => setSheet('income')} />
      <Text style={styles.label}>Proof of address</Text>
      <Pressable style={[styles.upload, proof && styles.uploadDone]} onPress={addProof} accessibilityRole="button">
        {proof ? <Image source={{ uri: proof }} style={styles.thumb} /> : <Ionicons name="cloud-upload-outline" size={26} color={colors.primary} />}
        <View style={{ flex: 1 }}>
          <Text style={styles.uploadTitle}>{proof ? 'Document added' : 'Upload a document'}</Text>
          <Text style={styles.uploadSub}>{proof ? 'Tap to replace' : 'Utility bill, tenancy contract or bank statement'}</Text>
        </View>
      </Pressable>

      <SelectSheet visible={sheet === 'source'} onClose={() => setSheet(null)} title="Source of funds" options={SOURCES_OF_FUNDS.map((s) => ({ value: s, label: s }))} selected={source} onSelect={setSource} />
      <SelectSheet visible={sheet === 'income'} onClose={() => setSheet(null)} title="Monthly income" options={INCOME_BANDS.map((s) => ({ value: s, label: s }))} selected={income} onSelect={setIncome} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: font.sm, fontWeight: '700', color: colors.textBody, marginBottom: spacing.sm },
  upload: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.border, backgroundColor: colors.surface },
  uploadDone: { borderStyle: 'solid', borderColor: colors.success, backgroundColor: colors.mintSoft },
  thumb: { width: 48, height: 48, borderRadius: radius.sm },
  uploadTitle: { fontWeight: '800', color: colors.text },
  uploadSub: { color: colors.textMuted, fontSize: font.xs + 0.5, marginTop: 2 },
});
