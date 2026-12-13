import { useCallback } from 'react';

import { useAppStore } from '@/store/appStore';
import type { LanguageCode } from '@/types/models';
import { ar } from './locales/ar';
import { en, type TranslationKey, type Translations } from './locales/en';
import { fr } from './locales/fr';
import { lg } from './locales/lg';
import { sw } from './locales/sw';
import { tw } from './locales/tw';

export type { TranslationKey };

const dictionaries: Record<LanguageCode, Partial<Translations>> = { en, fr, ar, sw, lg, tw };

export const LANGUAGES: { id: LanguageCode; name: string; nativeName: string; flag: string }[] = [
  { id: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { id: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { id: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇶🇦' },
  { id: 'sw', name: 'Swahili', nativeName: 'Kiswahili', flag: '🇰🇪' },
  { id: 'lg', name: 'Luganda', nativeName: 'Oluganda', flag: '🇺🇬' },
  { id: 'tw', name: 'Twi', nativeName: 'Akan / Twi', flag: '🇬🇭' },
];

export type TranslateParams = Record<string, string | number>;

export function translate(lang: LanguageCode, key: TranslationKey, params?: TranslateParams): string {
  const raw = dictionaries[lang]?.[key] ?? en[key] ?? key;
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`));
}

/** `const { t, lang } = useT(); t('sendMoney')` */
export function useT() {
  const lang = useAppStore((s) => s.preferences.language);
  const t = useCallback((key: TranslationKey, params?: TranslateParams) => translate(lang, key, params), [lang]);
  return { t, lang };
}
