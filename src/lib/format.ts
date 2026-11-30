import type { Locale, LocalizedText, ServiceItem } from '../types';

const LABEL_OVERRIDES: Record<string, string> = {
  CEO_EXECUTIVE: 'CEO / Executive',
  SALES_BD: 'Sales & Business Development',
  SUPER_ADMIN: 'Super Admin',
  CLIENT_PROJECT: 'Client Project',
  DEMONSTRATION: 'Demonstration',
  CONCEPT: 'Concept',
  TECHNICAL_DOC: 'Technical Document',
  BILLING_QUOTATION: 'Billing & Quotation',
};

export const SERVICE_FALLBACK_LABELS: Record<string, LocalizedText> = {
  'web-development-design': {
    en: 'Web Development & Design',
    om: 'Misoomaa fi Dizaayinii Weebsaayitii',
    am: 'የድረ-ገጽ ልማትና ዲዛይን',
    ar: 'تطوير وتصميم المواقع الإلكترونية',
  },
  'software-solutions': {
    en: 'Software Solutions',
    om: 'Furmaata Sooftiweerii',
    am: 'የሶፍትዌር መፍትሄዎች',
    ar: 'حلول البرمجيات',
  },
  'cybersecurity-solutions': {
    en: 'Cybersecurity Solutions',
    om: 'Furmaata Nageenya Saayibarii',
    am: 'የሳይበር ደህንነት መፍትሄዎች',
    ar: 'حلول الأمن السيبراني',
  },
  'computer-system-repair': {
    en: 'Computer & System Repair',
    om: 'Suphaa Kompiitaraa fi Sirnaa',
    am: 'የኮምፒውተርና ሲስተም ጥገና',
    ar: 'إصلاح الحواسيب والأنظمة',
  },
  'it-infrastructure-networking': {
    en: 'IT Infrastructure & Networking',
    om: 'Bu’uuraalee IT fi Neetworkii',
    am: 'የIT መሰረተ ልማትና ኔትወርኪንግ',
    ar: 'البنية التحتية لتقنية المعلومات والشبكات',
  },
  'technology-consulting-support': {
    en: 'Technology Consulting & Support',
    om: 'Gorsaa fi Deeggarsa Teeknoloojii',
    am: 'የቴክኖሎጂ አማካሪነትና ድጋፍ',
    ar: 'الاستشارات والدعم التقني',
  },
};

export function formatEnumLabel(value: string): string {
  if (!value) return '';
  if (LABEL_OVERRIDES[value]) return LABEL_OVERRIDES[value];
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatServiceLabel(
  slug: string,
  services?: ServiceItem[],
  locale: Locale = 'en',
): string {
  if (!slug) return '';
  const match = services?.find((item) => item.slug === slug);
  if (match?.title) {
    const localized = match.title[locale]?.trim() || match.title.en;
    if (localized) return localized;
  }
  const fallback = SERVICE_FALLBACK_LABELS[slug];
  if (fallback) {
    return fallback[locale]?.trim() || fallback.en;
  }
  return formatEnumLabel(slug.replace(/-/g, '_'));
}

export function isSafeHttpUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getErrorMessage(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }
  return fallback;
}
