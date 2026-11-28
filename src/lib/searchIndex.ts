import type {
  BlogPostItem,
  FaqItem,
  IndustryItem,
  Locale,
  ProjectItem,
  ServiceItem,
} from '../types';
import { pickText } from '../i18n/translations';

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

function allLocalizedStrings(text?: { en?: string; om?: string; am?: string } | null): string {
  if (!text) return '';
  return [text.en, text.om, text.am].filter(Boolean).join(' ');
}

const STATIC_DIRECTORY_ITEMS: SearchResultItem[] = [
  {
    id: 'page-company',
    kind: 'company',
    title: 'About AFRINOVERA Technologies',
    subtitle: 'Our story, vision, mission, eight core values, approach, governance, and downloadable company profile.',
    meta: 'Company',
    href: '/company',
    searchableText: 'about company overview our story vision mission values approach why choose governance history corporate responsibility profile',
  },
  {
    id: 'page-company-approach',
    kind: 'company',
    title: 'Our Approach & Why Choose AFRINOVERA',
    subtitle: 'How we combine engineering discipline, clear communication, and owner-authorized security.',
    meta: 'Company',
    href: '/company/approach',
    searchableText: 'our approach why choose afrinovera transparent delivery client portal reliability',
  },
  {
    id: 'page-process',
    kind: 'company',
    title: 'Eight-Step Delivery Process',
    subtitle: 'How every engagement moves from initial consultation through testing, launch, and support.',
    meta: 'Process',
    href: '/process',
    searchableText: 'delivery process 8 step consultation requirement analysis quotation testing deployment maintenance',
  },
  {
    id: 'page-business',
    kind: 'company',
    title: 'Business Solutions & Partnerships',
    subtitle: 'Enterprise collaboration, partnership opportunities, and corporate consultation.',
    meta: 'Business',
    href: '/business',
    searchableText: 'business solutions enterprise partnership collaboration become partner',
  },
  {
    id: 'page-careers',
    kind: 'company',
    title: 'Careers & Internships',
    subtitle: 'Open engineering, infrastructure, and internship opportunities at AFRINOVERA.',
    meta: 'Careers',
    href: '/careers',
    searchableText: 'careers jobs internships recruitment open vacancies apply',
  },
  {
    id: 'page-privacy',
    kind: 'company',
    title: 'Privacy Policy, Terms & Data Requests',
    subtitle: 'Data processing disclosures, terms of service, and privacy request submission.',
    meta: 'Legal & Privacy',
    href: '/privacy-policy',
    searchableText: 'privacy policy terms service data protection retention request deletion',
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

  const serviceItems: SearchResultItem[] = services.map((svc) => {
    const title = pickText(svc.title, locale);
    const summary = pickText(svc.summary, locale);
    return {
      id: `svc-${svc.id}`,
      kind: 'service',
      title,
      subtitle: summary,
      meta: 'Service',
      href: `/services/${svc.slug}`,
      searchableText: `${allLocalizedStrings(svc.title)} ${allLocalizedStrings(svc.summary)}`.toLowerCase(),
    };
  });

  const industryItems: SearchResultItem[] = industries.map((ind) => ({
    id: `ind-${ind.id}`,
    kind: 'industry',
    title: ind.name,
    subtitle: ind.summary,
    meta: 'Industry',
    href: `/industries/${ind.slug}`,
    searchableText: `${ind.name} ${ind.summary} ${ind.challenges.join(' ')}`.toLowerCase(),
  }));

  const portfolioItems: SearchResultItem[] = projects
    .filter((p) => p.isPublicPortfolio && p.clientDisplayConsent)
    .map((prj) => {
      const title = pickText(prj.title, locale);
      const description = pickText(prj.summary, locale);
      const badgeLabel =
        prj.projectType === 'DEMONSTRATION'
          ? 'Demonstration'
          : prj.projectType === 'CONCEPT'
          ? 'Concept'
          : 'Portfolio';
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
      meta: `Resource · ${pickText(post.categoryName, locale)}`,
      href: `/resources/${post.slug}`,
      searchableText: `${allLocalizedStrings(post.title)} ${allLocalizedStrings(post.excerpt)} ${post.tags.join(' ')}`.toLowerCase(),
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

  return [...serviceItems, ...industryItems, ...portfolioItems, ...insightItems, ...faqItems, ...STATIC_DIRECTORY_ITEMS];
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
