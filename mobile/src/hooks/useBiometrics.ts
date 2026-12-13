import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

/** Biometric availability and a prompt helper. Always unavailable on web. */
export function useBiometrics() {
  const [available, setAvailable] = useState(false);
  const [label, setLabel] = useState('Biometrics');

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let mounted = true;
    (async () => {
      const [hasHw, enrolled, types] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
        LocalAuthentication.supportedAuthenticationTypesAsync(),
      ]);
      if (!mounted) return;
      setAvailable(hasHw && enrolled);
      setLabel(types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION) ? 'Face ID' : 'Fingerprint');
    })().catch(() => setAvailable(false));
    return () => {
      mounted = false;
    };
  }, []);

  const authenticate = async (reason: string) => {
    if (!available) return false;
    const res = await LocalAuthentication.authenticateAsync({ promptMessage: reason, disableDeviceFallback: true, cancelLabel: 'Use PIN' });
    return res.success;
  };

  return { available, label, authenticate };
}
