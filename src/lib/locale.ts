import type { Locale } from '../types';

export const LOCALE_STORAGE_KEY = 'afrinovera_locale';

export type TextDirection = 'ltr' | 'rtl';

export interface LocaleDefinition {
  code: Locale;
  shortLabel: string;
  nativeLabel: string;
  englishLabel: string;
  dir: TextDirection;
}

export const SUPPORTED_LOCALES: readonly LocaleDefinition[] = [
  {
    code: 'en',
    shortLabel: 'EN',
    nativeLabel: 'English',
    englishLabel: 'English',
    dir: 'ltr',
  },
  {
    code: 'om',
    shortLabel: 'OM',
    nativeLabel: 'Afaan Oromoo',
    englishLabel: 'Afaan Oromoo',
    dir: 'ltr',
  },
  {
    code: 'am',
    shortLabel: 'AM',
    nativeLabel: 'አማርኛ',
    englishLabel: 'Amharic',
    dir: 'ltr',
  },
  {
    code: 'ar',
    shortLabel: 'AR',
    nativeLabel: 'العربية',
    englishLabel: 'Arabic',
    dir: 'rtl',
  },
] as const;

export function isValidLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'om' || value === 'am' || value === 'ar';
}

export function getDirectionForLocale(locale: Locale): TextDirection {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

export function getLocaleMeta(locale: Locale): LocaleDefinition {
  return SUPPORTED_LOCALES.find((item) => item.code === locale) || SUPPORTED_LOCALES[0];
}

export function loadSavedLocale(storage?: Pick<Storage, 'getItem'> | null): Locale {
  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!target) return 'en';
  try {
    const raw = target.getItem(LOCALE_STORAGE_KEY);
    return isValidLocale(raw) ? raw : 'en';
  } catch {
    return 'en';
  }
}

export function saveLocale(locale: Locale, storage?: Pick<Storage, 'setItem'> | null): void {
  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!target) return;
  try {
    target.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage quota or private-mode access errors
  }
}

export function applyDocumentLocale(doc: Document | null | undefined, locale: Locale): void {
  if (!doc?.documentElement) return;
  const dir = getDirectionForLocale(locale);
  doc.documentElement.lang = locale;
  doc.documentElement.dir = dir;
}
