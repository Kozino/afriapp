import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { toast } from '@/components/feedback/dialogStore';
import { AppHeader, Badge, Button, Label, Notice, Screen, TextField } from '@/components/ui';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import { isEmail } from '@/utils/validation';

/**
 * Personal details. Identity fields that were verified through KYC are
 * read-only; changing them requires support (prevents account takeover).
 */
export default function PersonalInfoScreen() {
  const { t } = useT();
  const profile = useAppStore((s) => s.profile);
  const tier = useAppStore((s) => s.kyc.tier);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const [email, setEmail] = useState(profile?.email ?? '');
  const [address, setAddress] = useState(profile?.address ?? '');
  const [occupation, setOccupation] = useState(profile?.occupation ?? '');
  const [dob, setDob] = useState(profile?.dateOfBirth ?? '');
  if (!profile) return null;
  const locked = tier > 0;
  const dirty = email !== profile.email || address !== profile.address || occupation !== profile.occupation || dob !== profile.dateOfBirth;

  const save = () => {
    if (!isEmail(email)) return toast('Enter a valid email address', 'error');
    if (dob && !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return toast('Use the date format YYYY-MM-DD', 'error');
    updateProfile({ email: email.trim().toLowerCase(), address: address.trim(), occupation: occupation.trim(), dateOfBirth: dob });
    toast('Profile updated');
    router.back();
  };

  return (
    <Screen header={<AppHeader title={t('personalInfo')} />} footer={<Button label={t('saveChanges')} onPress={save} disabled={!dirty} />}>
      {locked ? <Badge label="Verified identity" tone="success" icon="shield-checkmark" /> : null}
      <Label>Legal identity</Label>
      <TextField label="Full legal name" value={profile.fullName} editable={false} icon="person-outline" />
      <TextField label="Qatar ID number (QID)" value={profile.qid.replace(/(\d{3})(\d{4})(\d{4})/, '$1 $2 $3')} editable={false} icon="card-outline" />
      <TextField label={t('nationality')} value={profile.nationality} editable={false} icon="flag-outline" />
      <TextField label="Date of birth" value={dob} onChangeText={setDob} editable={!locked || !profile.dateOfBirth} placeholder="YYYY-MM-DD" icon="calendar-outline" />
      {locked ? (
        <Notice>Verified identity details can only be changed by our support team. <Text style={styles.link} onPress={() => router.push({ pathname: '/support/new', params: { category: 'account' } })}>Request a change</Text></Notice>
      ) : null}

      <Label>Contact & address</Label>
      <TextField label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" icon="mail-outline" />
      <TextField label="Mobile number" value={profile.phone} editable={false} icon="call-outline" hint="Contact support to change your registered number." />
      <TextField label="Residential address (Qatar)" value={address} onChangeText={setAddress} placeholder="Building, street, zone, city" icon="home-outline" multiline />
      <TextField label="Occupation" value={occupation} onChangeText={setOccupation} placeholder="e.g. Nurse" icon="briefcase-outline" />
      <Text style={styles.note}>Member since {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: { color: colors.primary, fontWeight: '800' },
  note: { textAlign: 'center', color: colors.textSubtle, fontSize: font.xs, marginTop: spacing.md },
});
