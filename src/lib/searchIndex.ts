import type {
  BlogPostItem,
  FaqItem,
  IndustryItem,
  Locale,
  LocalizedText,
  ProjectItem,
  ServiceItem,
} from '../types';
import { pickText, t } from '../i18n/translations';
import { getAllIndustrySearchStrings, getLocalizedIndustry } from '../i18n/industries';

export type SearchResultKind = 'service' | 'industry' | 'portfolio' | 'insight' | 'company';

export interface SearchResultItem {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  meta: string;
  href: string;
  searchableText: string;
}

function allLocalizedStrings(text?: LocalizedText | null): string {
  if (!text) return '';
  return [text.en, text.om, text.am, text.ar].filter(Boolean).join(' ');
}

interface StaticDirectoryDefinition {
  id: string;
  kind: SearchResultKind;
  titleKey: string;
  subtitle: Record<Locale, string>;
  meta: Record<Locale, string>;
  href: string;
  extraTerms: string;
}

const STATIC_DIRECTORY_ITEMS: StaticDirectoryDefinition[] = [
  {
    id: 'page-company',
    kind: 'company',
    titleKey: 'nav.companyStory',
    subtitle: {
      en: 'Our story, vision, mission, eight core values, approach, governance, and downloadable company profile.',
      om: 'Seenaa keenya, mul’ata, ergama, duudhaalee saddeet, mala hojii fi piroofaayilii dhaabbataa.',
      am: 'ታሪካችን፣ ራዕያችን፣ ተልዕኳችን፣ ስምንት እሴቶቻችን፣ አሰራራችን እና የኩባንያ መገለጫ።',
      ar: 'قصتنا ورؤيتنا ورسالتنا وقيمنا الثماني ومنهجيتنا والحوكمة والملف التعريفي للشركة.',
    },
    meta: { en: 'Company', om: 'Dhaabbata', am: 'ኩባንያ', ar: 'الشركة' },
    href: '/company',
    extraTerms: 'about company overview our story vision mission values approach governance profile حول الشركة من نحن الرؤية الرسالة القيم',
  },
  {
    id: 'page-company-approach',
    kind: 'company',
    titleKey: 'nav.companyApproach',
    subtitle: {
      en: 'How we combine engineering discipline, clear communication, and owner-authorized security.',
      om: 'Akkaataa ogummaa injinariingii, qunnamtii ifaa fi nageenya hayyamamaa walitti qabsiisnu.',
      am: 'የኢንጂነሪንግ ጥንካሬን፣ ግልጽ ግንኙነትን እና የተፈቀደ ደህንነትን እንዴት እንደምናጣምር።',
      ar: 'كيف نجمع بين الانضباط الهندسي والتواصل الواضح والأمن المفوّض من المالك.',
    },
    meta: { en: 'Company', om: 'Dhaabbata', am: 'ኩባንያ', ar: 'الشركة' },
    href: '/company/approach',
    extraTerms: 'our approach why choose afrinovera transparent delivery client portal reliability منهجيتنا لماذا أفرينوفيرا',
  },
  {
    id: 'page-process',
    kind: 'company',
    titleKey: 'section.process',
    subtitle: {
      en: 'How every engagement moves from initial consultation through testing, launch, and support.',
      om: 'Akkaataa hojiin hundi marii jalqabaa irraa gara qorannoo, tamsaasaa fi deeggarsaatti deemu.',
      am: 'እያንዳንዱ ስራ ከመጀመሪያ ምክክር እስከ ሙከራ፣ ስራ ማስጀመር እና ድጋፍ እንዴት እንደሚሄድ።',
      ar: 'كيف ينتقل كل مشروع من الاستشارة الأولية إلى الاختبار والإطلاق والدعم المستمر.',
    },
    meta: { en: 'Process', om: 'Adeemsa', am: 'ሂደት', ar: 'المنهجية' },
    href: '/process',
    extraTerms: 'delivery process 8 step consultation requirement analysis quotation testing deployment maintenance مراحل التسليم استشارة عرض سعر',
  },
  {
    id: 'page-business',
    kind: 'company',
    titleKey: 'nav.mobileBusiness',
    subtitle: {
      en: 'Enterprise collaboration, partnership opportunities, and corporate consultation.',
      om: 'Walta’iinsa dhaabbilee, carraalee michummaa fi marii daldalaa.',
      am: 'የተቋማት ትብብር፣ የአጋርነት እድሎች እና የድርጅት ምክክር።',
      ar: 'التعاون المؤسسي وفرص الشراكة والاستشارات التجارية للشركات.',
    },
    meta: { en: 'Business', om: 'Daldala', am: 'ንግድ', ar: 'الأعمال' },
    href: '/business',
    extraTerms: 'business solutions enterprise partnership collaboration become partner حلول الأعمال شراكة شركات',
  },
  {
    id: 'page-careers',
    kind: 'company',
    titleKey: 'nav.careers',
    subtitle: {
      en: 'Open engineering, infrastructure, and internship opportunities at AFRINOVERA.',
      om: 'Carraa hojii injinariingii, bu’uuraalee IT fi shaakala ogummaa AFRINOVERA keessatti.',
      am: 'በAFRINOVERA ውስጥ ያሉ ክፍት የኢንጂነሪንግ፣ የመሰረተ ልማት እና የልምምድ እድሎች።',
      ar: 'فرص التوظيف والتدريب في الهندسة والبنية التحتية لدى AFRINOVERA.',
    },
    meta: { en: 'Careers', om: 'Carraa Hojii', am: 'ስራዎች', ar: 'الوظائف' },
    href: '/careers',
    extraTerms: 'careers jobs internships recruitment open vacancies apply وظائف تدريب توظيف شواغر',
  },
  {
    id: 'page-privacy',
    kind: 'company',
    titleKey: 'footer.privacyPolicy',
    subtitle: {
      en: 'Data processing disclosures, terms of service, and privacy request submission.',
      om: 'Ibsa itti fayyadama daataa, waliigaltee tajaajilaa fi dhiyeessii gaaffii iccitii.',
      am: 'የመረጃ አያያዝ ማብራሪያ፣ የአገልግሎት ውሎች እና የግላዊነት ጥያቄ ማቅረቢያ።',
      ar: 'إفصاحات معالجة البيانات، شروط الخدمة، وتقديم طلبات الخصوصية وحماية البيانات.',
    },
    meta: { en: 'Legal & Privacy', om: 'Seeraa fi Iccitii', am: 'ህግ እና ግላዊነት', ar: 'القانون والخصوصية' },
    href: '/privacy-policy',
    extraTerms: 'privacy policy terms service data protection retention request deletion سياسة الخصوصية شروط الخدمة حماية البيانات',
  },
];

export function buildPlatformSearchIndex(params: {
  locale: Locale;
  services: ServiceItem[];
  industries?: IndustryItem[];
  projects: ProjectItem[];
  posts: BlogPostItem[];
  faqs?: FaqItem[];
}): SearchResultItem[] {
  const { locale, services, industries = [], projects, posts, faqs = [] } = params;

  const serviceMeta: Record<Locale, string> = {
    en: 'Service',
    om: 'Tajaajila',
    am: 'አገልግሎት',
    ar: 'خدمة',
  };

  const industryMeta: Record<Locale, string> = {
    en: 'Industry',
    om: 'Damee',
    am: 'ዘርፍ',
    ar: 'قطاع',
  };

  const resourceMeta: Record<Locale, string> = {
    en: 'Resource',
    om: 'Qabeenya',
    am: 'ምንጭ',
    ar: 'مورد معرفي',
  };

  const serviceItems: SearchResultItem[] = services.map((svc) => {
    const title = pickText(svc.title, locale);
    const summary = pickText(svc.summary, locale);
    return {
      id: `svc-${svc.id}`,
      kind: 'service',
      title,
      subtitle: summary,
      meta: serviceMeta[locale] || serviceMeta.en,
      href: `/services/${svc.slug}`,
      searchableText: `${allLocalizedStrings(svc.title)} ${allLocalizedStrings(svc.summary)}`.toLowerCase(),
    };
  });

  const industryItems: SearchResultItem[] = industries.map((ind) => {
    const localized = getLocalizedIndustry(ind, locale);
    return {
      id: `ind-${ind.id}`,
      kind: 'industry',
      title: localized.name,
      subtitle: localized.summary,
      meta: industryMeta[locale] || industryMeta.en,
      href: `/industries/${ind.slug}`,
      searchableText: getAllIndustrySearchStrings(ind).join(' ').toLowerCase(),
    };
  });

  const portfolioItems: SearchResultItem[] = projects
    .filter((p) => p.isPublicPortfolio && p.clientDisplayConsent)
    .map((prj) => {
      const title = pickText(prj.title, locale);
      const description = pickText(prj.summary, locale);
      const badgeLabel =
        prj.projectType === 'DEMONSTRATION'
          ? t(locale, 'projectType.demonstration')
          : prj.projectType === 'CONCEPT'
          ? t(locale, 'projectType.concept')
          : t(locale, 'projectType.client');
      return {
        id: `prj-${prj.id}`,
        kind: 'portfolio',
        title,
        subtitle: description,
        meta: `${badgeLabel} · ${prj.category.replace(/-/g, ' ')}`,
        href: `/portfolio?project=${encodeURIComponent(prj.slug)}`,
        searchableText: `${allLocalizedStrings(prj.summary)} ${allLocalizedStrings(prj.objectives)} ${allLocalizedStrings(prj.results)} ${allLocalizedStrings(prj.title)} ${prj.technologies.join(' ')}`.toLowerCase(),
      };
    });

  const insightItems: SearchResultItem[] = posts.map((post) => {
    const title = pickText(post.title, locale);
    const excerpt = pickText(post.excerpt, locale);
    return {
      id: `post-${post.id}`,
      kind: 'insight',
      title,
      subtitle: excerpt,
      meta: `${resourceMeta[locale] || resourceMeta.en} · ${pickText(post.categoryName, locale)}`,
      href: `/resources/${post.slug}`,
      searchableText: `${allLocalizedStrings(post.title)} ${allLocalizedStrings(post.excerpt)} ${allLocalizedStrings(post.categoryName)} ${post.tags.join(' ')}`.toLowerCase(),
    };
  });

  const faqItems: SearchResultItem[] = faqs.map((faq) => ({
    id: `faq-${faq.id}`,
    kind: 'insight',
    title: pickText(faq.question, locale),
    subtitle: pickText(faq.answer, locale),
    meta: `FAQ · ${faq.category}`,
    href: `/resources#faqs`,
    searchableText: `${allLocalizedStrings(faq.question)} ${allLocalizedStrings(faq.answer)} ${faq.category}`.toLowerCase(),
  }));

  const directoryItems: SearchResultItem[] = STATIC_DIRECTORY_ITEMS.map((entry) => {
    const title = t(locale, entry.titleKey);
    const allTitles = (['en', 'om', 'am', 'ar'] as Locale[]).map((l) => t(l, entry.titleKey)).join(' ');
    const allSubtitles = Object.values(entry.subtitle).join(' ');
    return {
      id: entry.id,
      kind: entry.kind,
      title,
      subtitle: entry.subtitle[locale] || entry.subtitle.en,
      meta: entry.meta[locale] || entry.meta.en,
      href: entry.href,
      searchableText: `${allTitles} ${allSubtitles} ${entry.extraTerms}`.toLowerCase(),
    };
  });

  return [...serviceItems, ...industryItems, ...portfolioItems, ...insightItems, ...faqItems, ...directoryItems];
}

export function searchPlatformIndex(
  index: SearchResultItem[],
  rawQuery: string
): SearchResultItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const tokens = q.split(/\s+/).filter(Boolean);

  return index
    .map((item) => {
      const titleLower = item.title.toLowerCase();
      const subtitleLower = item.subtitle.toLowerCase();
      const allMatch = tokens.every((tok) => item.searchableText.includes(tok));
      if (!allMatch) return null;

      let score = 0;
      if (titleLower.includes(q)) score += 10;
      if (subtitleLower.includes(q)) score += 6;
      for (const tok of tokens) {
        if (titleLower.includes(tok)) score += 4;
        if (subtitleLower.includes(tok)) score += 2;
      }
      return { item, score };
    })
    .filter((entry): entry is { item: SearchResultItem; score: number } => entry !== null)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}
