import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { create } from 'zustand';

import { dialog } from '@/components/feedback/dialogStore';

export type CaptureSlot = 'front' | 'back' | 'selfie' | 'address';

/** Photos captured during KYC, kept in memory until the submission is sent. */
interface CaptureState {
  photos: Partial<Record<CaptureSlot, string>>;
  set: (slot: CaptureSlot, uri: string) => void;
  clear: () => void;
}

export const useCaptureStore = create<CaptureState>((set) => ({
  photos: {},
  set: (slot, uri) => set((s) => ({ photos: { ...s.photos, [slot]: uri } })),
  clear: () => set({ photos: {} }),
}));

/** Pick a photo from the library (also the camera fallback on web). */
export async function pickFromLibrary(slot: CaptureSlot) {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsEditing: slot !== 'selfie' });
  if (!res.canceled && res.assets[0]) useCaptureStore.getState().set(slot, res.assets[0].uri);
}

/** Use the system camera (front camera for selfies). */
export async function takeWithCamera(slot: CaptureSlot) {
  if (Platform.OS === 'web') return pickFromLibrary(slot);
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    dialog({ title: 'Camera access needed', message: 'Allow camera access in Settings, or choose a photo from your library.', icon: 'warning' });
    return;
  }
  const res = await ImagePicker.launchCameraAsync({
    quality: 0.7,
    cameraType: slot === 'selfie' ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
  });
  if (!res.canceled && res.assets[0]) useCaptureStore.getState().set(slot, res.assets[0].uri);
}
