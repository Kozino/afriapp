import * as Crypto from 'expo-crypto';

/** Random id for local records. */
export const uid = () => Crypto.randomUUID();

const digits = (n: number) => {
  let s = '';
  for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10);
  return s;
};

/** Human-friendly references, e.g. AFS-TR-48201937 */
export const makeReference = (kind: 'TR' | 'DP' | 'TK') => `AFS-${kind}-${digits(8)}`;

export const makeWalletId = () => `AFS${digits(8)}`;

export const makeReferralCode = (name: string) =>
  `${name.replace(/[^A-Za-z]/g, '').slice(0, 5).toUpperCase() || 'AFRI'}${digits(3)}`;

/**
 * Hashes a secret (password / PIN) with a salt before it is stored.
 * In the MVP this only protects data kept on the device; the real backend
 * will verify credentials server-side and the app will never store them.
 */
export async function hashSecret(secret: string, salt = 'afrisend.v1'): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${secret}`);
}
