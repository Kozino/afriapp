import Constants from 'expo-constants';

/**
 * Runtime configuration.
 * EXPO_PUBLIC_API_MODE=mock (default) keeps everything on the device.
 * EXPO_PUBLIC_API_MODE=http sends calls to EXPO_PUBLIC_API_URL (see /server).
 */
export const config = {
  appName: 'AfriSend',
  version: Constants.expoConfig?.version ?? '0.1.0',
  apiMode: (process.env.EXPO_PUBLIC_API_MODE ?? 'mock') as 'mock' | 'http',
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000/api',
  /** True while there is no licensed backend: shows the demo banner and demo hints. */
  isDemo: (process.env.EXPO_PUBLIC_API_MODE ?? 'mock') === 'mock',
  /** Fixed one-time code accepted by the mock API. */
  demoOtp: '123456',
  demoAccount: {
    email: 'demo@afrisend.app',
    password: 'Demo@2026',
    pin: '246810',
  },
  support: {
    whatsapp: '+97400000000',
    phone: '+97400000000',
    email: 'support@afrisend.app',
    hours: 'Every day, 8:00 – 22:00 (Doha time)',
  },
  company: {
    legalName: 'AfriSend (pre-launch)',
    address: 'Doha, Qatar',
  },
  /** Idle time (ms) after which the app asks for the PIN again. */
  autoLockMs: 5 * 60 * 1000,
} as const;
