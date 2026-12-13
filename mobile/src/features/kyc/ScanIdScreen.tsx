import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { useT } from '@/i18n';
import { colors, font, radius, spacing } from '@/theme';
import { pickFromLibrary, useCaptureStore } from './captureStore';

/** In-app document scanner with an ID-card frame, torch and camera flip. */
export default function ScanIdScreen() {
  const { t } = useT();
  const { side = 'front' } = useLocalSearchParams<{ side?: 'front' | 'back' }>();
  const [permission, requestPermission] = useCameraPermissions();
  const camRef = useRef<CameraView>(null);
  const [torch, setTorch] = useState(false);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [busy, setBusy] = useState(false);
  const setPhoto = useCaptureStore((s) => s.set);

  const capture = async () => {
    if (!camRef.current || busy) return;
    setBusy(true);
    try {
      const pic = await camRef.current.takePictureAsync({ quality: 0.7 });
      if (pic?.uri) {
        setPhoto(side, pic.uri);
        router.back();
      }
    } finally {
      setBusy(false);
    }
  };

  const chooseFromLibrary = async () => {
    await pickFromLibrary(side);
    if (useCaptureStore.getState().photos[side]) router.back();
  };

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Ionicons name="camera-outline" size={48} color={colors.mint} />
        <Text style={styles.permTitle}>{t('requestingCamera')}</Text>
        <Text style={styles.permText}>We need the camera to photograph your ID. You can also choose an existing photo.</Text>
        <View style={{ gap: spacing.sm, alignSelf: 'stretch', marginTop: spacing.xl }}>
          <Button label="Allow camera" variant="light" onPress={requestPermission} />
          <Button label="Choose from library" variant="ghost" onPress={chooseFromLibrary} style={{ borderColor: 'transparent' }} />
          <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={camRef} style={StyleSheet.absoluteFill} facing={facing} enableTorch={torch} />
      <SafeAreaView edges={['top']} style={styles.top}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} accessibilityLabel="Close scanner">
          <Ionicons name="close" size={24} color={colors.white} />
        </Pressable>
        <Text style={styles.topTitle}>{side === 'front' ? 'Front of ID' : 'Back of ID'}</Text>
        <Pressable onPress={chooseFromLibrary} style={styles.iconBtn} accessibilityLabel="Choose from library">
          <Ionicons name="images-outline" size={22} color={colors.white} />
        </Pressable>
      </SafeAreaView>

      <View style={styles.frameWrap} pointerEvents="none">
        <View style={styles.frame}>
          {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
            <View key={c} style={[styles.corner, styles[c]]} />
          ))}
        </View>
        <Text style={styles.instruction}>{t('alignQid')}</Text>
      </View>

      <SafeAreaView edges={['bottom']} style={styles.controls}>
        <Pressable style={styles.control} onPress={() => setTorch((v) => !v)} accessibilityLabel={torch ? t('flashOn') : t('flashOff')}>
          <View style={styles.controlCircle}>
            <Ionicons name={torch ? 'flash' : 'flash-off'} size={18} color={colors.white} />
          </View>
          <Text style={styles.controlText}>{torch ? t('flashOn') : t('flashOff')}</Text>
        </Pressable>
        <Pressable style={styles.shutter} onPress={capture} accessibilityLabel="Take photo" testID="shutter">
          {busy ? <ActivityIndicator color={colors.primary} /> : <View style={styles.shutterInner} />}
        </Pressable>
        <Pressable style={styles.control} onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))} accessibilityLabel={t('flip')}>
          <View style={styles.controlCircle}>
            <Ionicons name="camera-reverse" size={18} color={colors.white} />
          </View>
          <Text style={styles.controlText}>{t('flip')}</Text>
        </Pressable>
      </SafeAreaView>
      <View style={styles.info}>
        <MaterialIcons name="shield" size={14} color={colors.mint} />
        <Text style={styles.infoText}>{t('dataEncrypted')}</Text>
      </View>
    </View>
  );
}

const C = 30;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#04140F' },
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  permTitle: { color: colors.white, fontSize: font.lg, fontWeight: '800', marginTop: spacing.lg, textAlign: 'center' },
  permText: { color: colors.mint, textAlign: 'center', marginTop: spacing.sm },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  iconBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  topTitle: { color: colors.white, fontWeight: '800', fontSize: font.md },
  frameWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  frame: { width: '100%', maxWidth: 380, aspectRatio: 1.586, borderRadius: radius.lg },
  corner: { position: 'absolute', width: C, height: C, borderColor: colors.mint },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: radius.lg },
  tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: radius.lg },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: radius.lg },
  br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: radius.lg },
  instruction: { color: colors.white, textAlign: 'center', marginTop: spacing.xl, fontWeight: '600', backgroundColor: 'rgba(0,0,0,0.4)', padding: spacing.sm, borderRadius: radius.sm },
  controls: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingBottom: spacing.lg },
  control: { alignItems: 'center', gap: 6, width: 80 },
  controlCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  controlText: { color: colors.white, fontSize: font.xs, fontWeight: '600' },
  shutter: { width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.white },
  info: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingBottom: spacing.xl },
  infoText: { color: colors.mint, fontSize: font.xs },
});
