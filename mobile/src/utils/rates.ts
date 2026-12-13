import { CORRIDORS, getCorridor } from '@/constants/corridors';
import type { CountryCode } from '@/types/models';

/**
 * Deterministic "live" rate simulation for the demo: each corridor drifts
 * gently (±0.4%) over time, so the ticker and rate alerts feel alive without
 * any network access. Replaced by the rates endpoint in production.
 */
export function simulatedRate(code: CountryCode, at: number = Date.now()): number {
  const corridor = getCorridor(code);
  const seed = code.charCodeAt(0) * 7 + code.charCodeAt(1);
  const drift = Math.sin(at / 3_600_000 + seed) * 0.004 + Math.sin(at / 600_000 + seed * 2) * 0.0015;
  return corridor.rate * (1 + drift);
}

export function simulatedChange24h(code: CountryCode, at: number = Date.now()): number {
  const now = simulatedRate(code, at);
  const before = simulatedRate(code, at - 86_400_000);
  return ((now - before) / before) * 100;
}

export function allSimulatedRates(at: number = Date.now()) {
  return CORRIDORS.map((c) => ({
    country: c.code,
    currency: c.currency,
    midMarket: simulatedRate(c.code, at),
    change24h: simulatedChange24h(c.code, at),
    updatedAt: new Date(at).toISOString(),
  }));
}
