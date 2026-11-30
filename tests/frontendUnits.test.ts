import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INDUSTRY_TRANSLATIONS, getAllIndustrySearchStrings, getLocalizedIndustry } from '../src/i18n/industries.ts';
import { UI_COPY, pickList, pickText, t } from '../src/i18n/translations.ts';
import { formatEnumLabel, formatServiceLabel, getErrorMessage, isSafeHttpUrl } from '../src/lib/format.ts';
import {
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  applyDocumentLocale,
  getDirectionForLocale,
  isValidLocale,
  loadSavedLocale,
  saveLocale,
} from '../src/lib/locale.ts';
import { buildPlatformSearchIndex, searchPlatformIndex } from '../src/lib/searchIndex.ts';

describe('frontend utility modules', () => {
  it('formats enum labels and overrides cleanly', () => {
    assert.equal(formatEnumLabel('CEO_EXECUTIVE'), 'CEO / Executive');
    assert.equal(formatEnumLabel('SALES_BD'), 'Sales & Business Development');
    assert.equal(formatEnumLabel('QUOTATION_SENT'), 'Quotation Sent');
    assert.equal(formatEnumLabel('UNDER_REVIEW'), 'Under Review');
    assert.equal(formatEnumLabel(''), '');

    assert.equal(formatServiceLabel('software-solutions', undefined, 'en'), 'Software Solutions');
    assert.equal(formatServiceLabel('cybersecurity-solutions', undefined, 'ar'), 'حلول الأمن السيبراني');
    assert.equal(formatServiceLabel('web-development-design', undefined, 'om'), 'Misoomaa fi Dizaayinii Weebsaayitii');
    assert.equal(formatServiceLabel('computer-system-repair', undefined, 'am'), 'የኮምፒውተርና ሲስተም ጥገና');

    assert.equal(isSafeHttpUrl('https://github.com/afrinovera'), true);
    assert.equal(isSafeHttpUrl('http://example.com'), true);
    assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
    assert.equal(isSafeHttpUrl('data:text/html,<script>'), false);
    assert.equal(isSafeHttpUrl(''), false);
  });

  it('extracts user-facing messages from unknown error values', () => {
    assert.equal(getErrorMessage(new Error('Network timeout')), 'Network timeout');
    assert.equal(getErrorMessage('Validation error'), 'Validation error');
    assert.equal(getErrorMessage({ status: 500 }, 'Fallback error'), 'Fallback error');
  });

  it('maintains key parity across English, Afaan Oromoo, Amharic, and Arabic UI translations', () => {
    const enKeys = Object.keys(UI_COPY.en).sort();
    const omKeys = Object.keys(UI_COPY.om).sort();
    const amKeys = Object.keys(UI_COPY.am).sort();
    const arKeys = Object.keys(UI_COPY.ar).sort();

    assert.deepEqual(omKeys, enKeys);
    assert.deepEqual(amKeys, enKeys);
    assert.deepEqual(arKeys, enKeys);

    for (const key of enKeys) {
      assert.ok(t('en', key).trim().length > 0);
      assert.ok(t('om', key).trim().length > 0);
      assert.ok(t('am', key).trim().length > 0);
      assert.ok(t('ar', key).trim().length > 0);
    }

    assert.equal(pickText({ en: 'English Title', am: '', ar: '' }, 'am'), 'English Title');
    assert.equal(pickText({ en: 'English Title', ar: 'عنوان عربي' }, 'ar'), 'عنوان عربي');
    assert.deepEqual(pickList({ en: ['One', 'Two'], om: [], ar: [] }, 'om'), ['One', 'Two']);
    assert.deepEqual(pickList({ en: ['One', 'Two'], ar: ['واحد', 'اثنان'] }, 'ar'), ['واحد', 'اثنان']);
  });

  it('validates supported locales, persists preference, and synchronizes document lang/dir', () => {
    assert.equal(SUPPORTED_LOCALES.length, 4);
    assert.deepEqual(
      SUPPORTED_LOCALES.map((item) => item.code),
      ['en', 'om', 'am', 'ar']
    );

    assert.equal(getDirectionForLocale('en'), 'ltr');
    assert.equal(getDirectionForLocale('om'), 'ltr');
    assert.equal(getDirectionForLocale('am'), 'ltr');
    assert.equal(getDirectionForLocale('ar'), 'rtl');

    assert.equal(isValidLocale('ar'), true);
    assert.equal(isValidLocale('fr'), false);
    assert.equal(isValidLocale(null), false);

    const store = new Map<string, string>();
    const mockStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };

    assert.equal(loadSavedLocale(mockStorage), 'en');
    saveLocale('ar', mockStorage);
    assert.equal(store.get(LOCALE_STORAGE_KEY), 'ar');
    assert.equal(loadSavedLocale(mockStorage), 'ar');

    store.set(LOCALE_STORAGE_KEY, 'invalid-locale');
    assert.equal(loadSavedLocale(mockStorage), 'en');

    const mockDoc = { documentElement: { lang: 'en', dir: 'ltr' } } as unknown as Document;
    applyDocumentLocale(mockDoc, 'ar');
    assert.equal(mockDoc.documentElement.lang, 'ar');
    assert.equal(mockDoc.documentElement.dir, 'rtl');

    applyDocumentLocale(mockDoc, 'om');
    assert.equal(mockDoc.documentElement.lang, 'om');
    assert.equal(mockDoc.documentElement.dir, 'ltr');
  });

  it('provides full 4-language industry translations across all ten sectors', () => {
    const expectedSlugs = [
      'education-elearning',
      'healthcare-medical',
      'finance-professional',
      'retail-ecommerce',
      'government-public',
      'ngos-nonprofits',
      'startups-entrepreneurs',
      'small-medium-businesses',
      'manufacturing-logistics',
      'hospitality-tourism',
    ];

    for (const slug of expectedSlugs) {
      const entry = INDUSTRY_TRANSLATIONS[slug];
      assert.ok(entry, `Missing industry translation entry for ${slug}`);
      for (const locale of ['en', 'om', 'am', 'ar'] as const) {
        assert.ok(entry[locale].name.trim().length > 0);
        assert.ok(entry[locale].summary.trim().length > 0);
        assert.ok(entry[locale].challenges.length >= 2);
        assert.ok(entry[locale].howAfrinoveraHelps.length >= 2);
      }
    }

    const sampleIndustry = {
      id: 'ind-edu',
      slug: 'education-elearning',
      name: 'Education & E-Learning',
      summary: 'Summary',
      challenges: ['Challenge'],
      howAfrinoveraHelps: ['Help'],
      recommendedServiceSlugs: ['software-solutions'],
      isPublished: true,
    };

    const localized = getLocalizedIndustry(sampleIndustry, 'ar');
    assert.equal(localized.name, 'التعليم والتعلم الإلكتروني');

    const searchStrings = getAllIndustrySearchStrings(sampleIndustry);
    assert.ok(searchStrings.some((s) => s.includes('التعليم')));
  });

  it('builds searchable platform directory across locales and filters portfolio items by display authorization', () => {
    const index = buildPlatformSearchIndex({
      locale: 'ar',
      services: [
        {
          id: 'svc-1',
          slug: 'software-solutions',
          title: { en: 'Custom Software Solutions', ar: 'حلول برمجية مخصصة' },
          summary: { en: 'Tailored web and enterprise applications.', ar: 'تطبيقات ويب ومؤسسات مصممة حسب الطلب.' },
          overview: { en: 'Overview' },
          icon: 'code',
          problemsAddressed: { en: [] },
          solutionsOffered: { en: [] },
          benefits: { en: [] },
          deliveryProcess: [],
          faqs: [],
        },
      ],
      industries: [
        {
          id: 'ind-1',
          slug: 'education-elearning',
          name: 'Education & E-Learning',
          summary: 'Education solutions',
          challenges: ['Paper admissions'],
          howAfrinoveraHelps: ['Student portals'],
          recommendedServiceSlugs: ['software-solutions'],
          isPublished: true,
        },
      ],
      projects: [
        {
          id: 'prj-pub',
          referenceNumber: 'AFR-PRJ-1',
          slug: 'public-demo',
          title: { en: 'Public Showcase Portal', ar: 'بوابة العرض العامة' },
          summary: { en: 'Authorized showcase item', ar: 'نموذج عرض معتمد' },
          category: 'software-solutions',
          projectType: 'DEMONSTRATION',
          technologies: ['TypeScript'],
          status: 'COMPLETED',
          progressPercent: 100,
          isPublicPortfolio: true,
          clientDisplayConsent: true,
          isFeatured: true,
          updates: [],
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
        {
          id: 'prj-priv',
          referenceNumber: 'AFR-PRJ-2',
          slug: 'private-client',
          title: { en: 'Confidential Internal System', ar: 'نظام داخلي سري' },
          summary: { en: 'Should not be indexed publicly' },
          category: 'software-solutions',
          projectType: 'CLIENT_PROJECT',
          technologies: ['TypeScript'],
          status: 'IN_PROGRESS',
          progressPercent: 40,
          isPublicPortfolio: true,
          clientDisplayConsent: false,
          isFeatured: false,
          updates: [],
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      posts: [],
    });

    const publicResults = searchPlatformIndex(index, 'Public Showcase');
    assert.equal(publicResults.length, 1);
    assert.equal(publicResults[0].kind, 'portfolio');

    const arabicServiceResults = searchPlatformIndex(index, 'برمجية');
    assert.ok(arabicServiceResults.some((r) => r.kind === 'service' && r.href === '/services/software-solutions'));

    const arabicIndustryResults = searchPlatformIndex(index, 'التعليم');
    assert.ok(arabicIndustryResults.some((r) => r.kind === 'industry' && r.href === '/industries/education-elearning'));

    const privateResults = searchPlatformIndex(index, 'Confidential Internal');
    assert.equal(privateResults.length, 0);

    const companyResults = searchPlatformIndex(index, 'vision values');
    assert.ok(companyResults.some((r) => r.href === '/company'));
  });
});

