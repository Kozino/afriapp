import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { dialog } from '@/components/feedback/dialogStore';
import { AppHeader, Button, Chip, Notice, Screen } from '@/components/ui';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import type { IdDocumentType } from '@/types/models';
import { pickFromLibrary, takeWithCamera, useCaptureStore, type CaptureSlot } from './captureStore';

/** Capture ID front/back and a selfie, then submit for verification. */
export default function KycDocumentsScreen() {
  const submitKycLevel1 = useAppStore((s) => s.submitKycLevel1);
  const { photos, clear } = useCaptureStore();
  const [docType, setDocType] = useState<IdDocumentType>('qid');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => clear, [clear]);

  const slots: { slot: CaptureSlot; title: string; hint: string }[] = [
    { slot: 'front', title: docType === 'qid' ? 'Front of Qatar ID' : 'Passport photo page', hint: 'All four corners visible, no glare' },
    ...(docType === 'qid' ? [{ slot: 'back' as const, title: 'Back of Qatar ID', hint: 'Make sure the text is readable' }] : []),
    { slot: 'selfie', title: 'Selfie', hint: 'Face the camera in good light, no glasses or hat' },
  ];
  const complete = slots.every((s) => photos[s.slot]);

  const capture = (slot: CaptureSlot) => {
    if (slot !== 'selfie' && Platform.OS !== 'web') {
      router.push({ pathname: '/kyc/scan', params: { side: slot } });
      return;
    }
    dialog({
      title: slot === 'selfie' ? 'Take a selfie' : 'Add document photo',
      message: 'Use your camera for the best result.',
      icon: 'info',
      actions: [
        { label: 'Cancel', style: 'cancel' },
        { label: 'Choose photo', style: 'default', onPress: () => void pickFromLibrary(slot) },
        { label: 'Open camera', onPress: () => void takeWithCamera(slot) },
      ],
    });
  };

  const submit = async () => {
    setSubmitting(true);
    const res = await submitKycLevel1({ documentType: docType, frontUri: photos.front!, backUri: photos.back, selfieUri: photos.selfie! });
    setSubmitting(false);
    clear();
    router.replace(res.ok ? '/kyc/success' : { pathname: '/kyc/failed', params: { reason: res.error } });
  };

  return (
    <Screen header={<AppHeader title="Upload documents" />} footer={<Button label="Submit for verification" onPress={submit} disabled={!complete} loading={submitting} testID="kyc-submit" />}>
      <Text style={styles.label}>DOCUMENT TYPE</Text>
      <View style={styles.types}>
        <Chip label="Qatar ID" icon="card-outline" active={docType === 'qid'} onPress={() => setDocType('qid')} />
        <Chip label="Passport" icon="book-outline" active={docType === 'passport'} onPress={() => setDocType('passport')} />
      </View>

      {slots.map((s, i) => {
        const uri = photos[s.slot];
        return (
          <Pressable key={s.slot} style={[styles.slot, uri && styles.slotDone]} onPress={() => capture(s.slot)} accessibilityRole="button" accessibilityLabel={s.title} testID={`kyc-${s.slot}`}>
            {uri ? (
              <Image source={{ uri }} style={styles.thumb} />
            ) : (
              <View style={styles.thumbEmpty}>
                <Ionicons name={s.slot === 'selfie' ? 'person-circle-outline' : 'camera-outline'} size={26} color={colors.primary} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.slotStep}>STEP {i + 1}</Text>
              <Text style={styles.slotTitle}>{s.title}</Text>
              <Text style={styles.slotHint}>{uri ? 'Captured · tap to retake' : s.hint}</Text>
            </View>
            <Ionicons name={uri ? 'checkmark-circle' : 'chevron-forward'} size={22} color={uri ? colors.success : colors.textSubtle} />
          </Pressable>
        );
      })}

      <View style={{ marginTop: spacing.md }}>
        <Notice tone="info" icon="lock-closed-outline">
          Your photos are encrypted and only used to verify your identity. In this demo they stay on your device.
        </Notice>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: font.xs, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8, marginBottom: spacing.sm },
  types: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  slot: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed', marginBottom: spacing.md },
  slotDone: { borderStyle: 'solid', borderColor: colors.success, backgroundColor: colors.mintSoft },
  thumb: { width: 64, height: 48, borderRadius: radius.sm },
  thumbEmpty: { width: 64, height: 48, borderRadius: radius.sm, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  slotStep: { fontSize: 10, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8 },
  slotTitle: { fontSize: font.md, fontWeight: '800', color: colors.text },
  slotHint: { fontSize: font.xs + 0.5, color: colors.textMuted, marginTop: 2 },
});
