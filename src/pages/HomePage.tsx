import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  Globe,
  Layers,
  Network,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type {
  BlogPostItem,
  CompanySettings,
  IndustryItem,
  Locale,
  ProjectItem,
  ServiceItem,
} from '../types';
import { pickText, t } from '../i18n/translations';
import { getLocalizedIndustry } from '../i18n/industries';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { useNavigate } from 'react-router-dom';
import { organizationJsonLd, SeoHead } from '../lib/seo';

const PROCESS_STEP_KEYS = [
  'process.step1',
  'process.step2',
  'process.step3',
  'process.step4',
  'process.step5',
  'process.step6',
  'process.step7',
  'process.step8',
] as const;

const SERVICE_ICONS: Record<string, typeof Globe> = {
  Globe,
  Cpu,
  ShieldCheck,
  Wrench,
  Network,
  Compass,
};

function formatProjectTypeLabel(projectType: ProjectItem['projectType'], locale: Locale) {
  if (projectType === 'DEMONSTRATION') return t(locale, 'projectType.demonstration');
  if (projectType === 'CONCEPT') return t(locale, 'projectType.concept');
  return t(locale, 'projectType.client');
}

export function HomePage({
  locale,
  services,
  industries = [],
  featuredProjects,
  latestPosts,
  settings,
  loading = false,
  error = null,
  onRetry,
}: {
  locale: Locale;
  onLocaleChange?: (next: Locale) => void;
  services: ServiceItem[];
  industries?: IndustryItem[];
  featuredProjects: ProjectItem[];
  latestPosts: BlogPostItem[];
  settings: CompanySettings | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}) {
  const navigate = useNavigate();
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div>
      <SeoHead
        title="AFRINOVERA Technologies | Innovation Beyond Boundaries."
        description="Building intelligent solutions. Creating global opportunities. Shaping the future through technology. Web development, software solutions, owner-authorized cybersecurity, computer repair, and IT infrastructure."
        path="/"
        jsonLd={origin ? organizationJsonLd(origin) : undefined}
      />

      {error && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-3">
          <div className={`${SPACING.container} flex flex-wrap items-center justify-between gap-3 text-sm text-red-800`}>
            <span>
              {t(locale, 'common.refreshError')}: {error}
            </span>
            {onRetry && (
              <button type="button" onClick={onRetry} className="font-semibold underline">
                {t(locale, 'common.retry')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 1. PROPOSITION: Asymmetric 2-Column Hero Split */}
      <section className={UI.darkBanner}>
        <div className={`${SPACING.container} py-12 sm:py-16 lg:py-20`}>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-navy-800/80 pb-4">
            <p className="text-sm font-medium text-cyan-400">
              {t(locale, 'hero.tagline')}
            </p>
          </div>

          <div className="grid gap-8 lg:gap-12 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6 py-1">
              <div className="space-y-4">
                <h1 className={`${TYPOGRAPHY.scale.heroDisplay} text-white max-w-xl`}>
                  {t(locale, 'hero.headline')}
                </h1>
                <p className="text-sm sm:text-base font-semibold text-cyan-400 max-w-xl">
                  {locale === 'en' && settings?.brandStatement
                    ? settings.brandStatement
                    : t(locale, 'hero.statement')}
                </p>
                <p className={`max-w-xl ${TYPOGRAPHY.scale.leadDark}`}>
                  {t(locale, 'hero.subcopy')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-5 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/services')}
                  className={`${UI.btnPrimary} whitespace-nowrap shrink-0`}
                >
                  {t(locale, 'hero.ctaPrimary')}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/consultation')}
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white underline underline-offset-4 decoration-slate-600 hover:decoration-cyan-400 transition-colors whitespace-nowrap shrink-0 py-2"
                >
                  {t(locale, 'hero.ctaSecondary')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="inline-flex min-h-[44px] items-center text-sm font-medium text-cyan-300 hover:text-white transition-colors whitespace-nowrap shrink-0 py-2"
                >
                  {t(locale, 'hero.ctaContact')}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px] overflow-hidden rounded-xl border border-navy-800 bg-navy-900">
                <img
                  src="/src/assets/images/hero_afrinovera_studio_1795542908967.jpg"
                  alt="AFRINOVERA Technologies software and systems engineering studio"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Verified Metrics Strip (only when enabled in Admin Settings) */}
      {settings?.showStatsOnHome && settings.verifiedStats?.length > 0 && (
        <section className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]">
          <div className={`${SPACING.container} py-8`}>
            <div className="grid gap-6 sm:grid-cols-3">
              {settings.verifiedStats.map((stat) => (
                <div key={stat.label.en} className="flex items-baseline gap-3">
                  <span dir="ltr" className={`${TYPOGRAPHY.scale.monoMetric} text-3xl text-navy-900`}>
                    {stat.value}
                  </span>
                  <span className="text-sm text-[var(--color-ink-secondary)]">
                    {pickText(stat.label, locale)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2. MECHANISM / CAPABILITIES: Asymmetric Bento Grid */}
      <section className={`${SPACING.sectionYLg} bg-[var(--color-surface)]`}>
        <div className={SPACING.container}>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end border-b border-[var(--color-border)] pb-8">
            <div className="max-w-2xl space-y-2">
              <h2 className={`${TYPOGRAPHY.scale.sectionHeadingLg} text-navy-900`}>
                {t(locale, 'section.capabilities')}
              </h2>
              <p className={TYPOGRAPHY.scale.leadLight}>
                {t(locale, 'section.capabilitiesSub')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className={`${UI.btnLink} whitespace-nowrap shrink-0 self-start sm:self-auto`}
            >
              {t(locale, 'section.viewAllServices')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>

          <div className="mt-10 grid gap-5 sm:gap-6 md:grid-cols-3">
            {loading && services.length === 0 ? (
              [0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`h-52 rounded-[var(--radius-card)] bg-[var(--color-surface-subtle)] animate-pulse ${
                    idx === 0 || idx === 3 ? 'md:col-span-2' : 'md:col-span-1'
                  }`}
                />
              ))
            ) : (
              services.map((svc, idx) => {
                const isWide = idx === 0 || idx === 3;
                const Icon = SERVICE_ICONS[svc.icon] || Globe;
                return (
                  <div
                    key={svc.id}
                    className={`flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-muted)]/70 p-6 sm:p-7 hover:bg-[var(--color-surface)] hover:border-[var(--color-border-strong)] transition-colors ${
                      isWide ? 'md:col-span-2' : 'md:col-span-1'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span dir="ltr" className={TYPOGRAPHY.scale.monoIndex}>
                          0{idx + 1}.
                        </span>
                        <Icon className="h-5 w-5 text-slate-400" aria-hidden="true" />
                      </div>
                      <h3 className="mt-3 text-xl font-bold text-navy-900">
                        {pickText(svc.title, locale)}
                      </h3>
                      <p className={`mt-2.5 max-w-xl ${TYPOGRAPHY.scale.body}`}>
                        {pickText(svc.summary, locale)}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)]/80 pt-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/services/${svc.slug}`)}
                        className={UI.btnLink}
                      >
                        {t(locale, 'section.exploreDetails')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/quote?service=${svc.slug}`)}
                        className="inline-flex min-h-[40px] items-center text-xs font-semibold text-[var(--color-ink-secondary)] hover:text-navy-900 whitespace-nowrap shrink-0"
                      >
                        {t(locale, 'nav.quote')}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* 2b. INDUSTRIES WE SERVE */}
      {industries.length > 0 && (
        <section className={`${SPACING.sectionY} bg-[var(--color-surface-muted)] border-t border-[var(--color-border)]`}>
          <div className={SPACING.container}>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-8">
              <div>
                <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>
                  {t(locale, 'section.industries')}
                </h2>
                <p className={`mt-2 max-w-2xl ${TYPOGRAPHY.scale.leadLight}`}>
                  {t(locale, 'section.industriesSub')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/industries')}
                className={`${UI.btnLink} whitespace-nowrap shrink-0 self-start sm:self-auto`}
              >
                {t(locale, 'section.exploreAllSectors')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {industries.slice(0, 10).map((ind) => {
                const localized = getLocalizedIndustry(ind, locale);
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => navigate(`/industries/${ind.slug}`)}
                    className={`text-start ${UI.surfaceCardInteractive} p-4 flex flex-col justify-between gap-3`}
                  >
                    <div>
                      <Layers className="h-4 w-4 text-blue-700" aria-hidden="true" />
                      <h3 className="mt-2.5 text-sm font-bold text-navy-900">{localized.name}</h3>
                      <p className="mt-1 text-xs text-[var(--color-ink-secondary)] line-clamp-2">
                        {localized.summary}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                      {t(locale, 'section.sectorGuide')} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 3. PROOF / DEMONSTRATION SHOWCASES */}
      <section className={`${SPACING.sectionYLg} bg-[var(--color-surface)] border-y border-[var(--color-border)]`}>
        <div className={SPACING.container}>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-10">
            <div>
              <h2 className={`${TYPOGRAPHY.scale.sectionHeadingLg} text-navy-900`}>
                {t(locale, 'section.proof')}
              </h2>
              <p className={`mt-2 max-w-2xl ${TYPOGRAPHY.scale.leadLight}`}>
                {t(locale, 'section.proofSub')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/portfolio')}
              className={`${UI.btnLink} whitespace-nowrap shrink-0 self-start sm:self-auto`}
            >
              {t(locale, 'section.viewOurWork')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>

          <div className={`grid ${SPACING.gridGap} md:grid-cols-2 lg:grid-cols-3`}>
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                className={`flex flex-col overflow-hidden ${UI.surfaceCardInteractive}`}
              >
                <div className="aspect-[4/3] bg-navy-900 overflow-hidden">
                  {project.coverImageUrl ? (
                    <img
                      src={project.coverImageUrl}
                      alt={pickText(project.title, locale)}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-4 text-center text-xs font-medium text-slate-300">
                      {pickText(project.title, locale)}
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className={TYPOGRAPHY.scale.meta}>
                    <span>{formatProjectTypeLabel(project.projectType, locale)}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="capitalize">{project.category.replace(/-/g, ' ')}</span>
                    <span aria-hidden="true"> · </span>
                    <span dir="ltr" className="font-mono tabular-nums inline-block">
                      {project.referenceNumber}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-navy-900">
                    <button
                      type="button"
                      onClick={() => navigate(`/portfolio?project=${encodeURIComponent(project.slug)}`)}
                      className="text-start hover:text-blue-700 transition-colors"
                    >
                      {pickText(project.title, locale)}
                    </button>
                  </h3>
                  <p className={`mt-2 flex-1 ${TYPOGRAPHY.scale.body}`}>
                    {pickText(project.summary, locale)}
                  </p>
                  {project.results && (
                    <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-emerald-800">
                      {t(locale, 'section.scopeHighlight')}: {pickText(project.results, locale)}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE AFRINOVERA + 8-STEP PROCESS */}
      <section className={`${SPACING.sectionYLg} bg-[var(--color-surface-muted)]`}>
        <div className={`${SPACING.container} grid gap-10 lg:gap-12 lg:grid-cols-12 items-start`}>
          <div className="lg:col-span-5 space-y-5">
            <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>
              {t(locale, 'section.whyHeading')}
            </h2>
            <p className={TYPOGRAPHY.scale.body}>{t(locale, 'section.whySub')}</p>
            <ul className="space-y-3 pt-2">
              {(
                [
                  'section.whyBullet1',
                  'section.whyBullet2',
                  'section.whyBullet3',
                  'section.whyBullet4',
                ] as const
              ).map((key) => (
                <li key={key} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                  <span>{t(locale, key)}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-5">
              <button
                type="button"
                onClick={() => navigate('/process')}
                className={UI.btnLink}
              >
                {t(locale, 'section.exploreProcess')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/company/why-afrinovera')}
                className="inline-flex min-h-[40px] items-center text-sm font-semibold text-slate-600 hover:text-navy-900"
              >
                {t(locale, 'section.whyChoose')}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid gap-3.5 sm:gap-4 sm:grid-cols-2">
            {PROCESS_STEP_KEYS.map((stepKey, index) => (
              <div
                key={stepKey}
                className={`flex items-center gap-3.5 ${UI.surfaceCard} px-4 py-3.5`}
              >
                <span dir="ltr" className={TYPOGRAPHY.scale.monoIndex}>
                  0{index + 1}.
                </span>
                <span className="text-sm font-semibold text-navy-900">{t(locale, stepKey)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. LATEST RESOURCES & KNOWLEDGE CENTER */}
      <section className={`${SPACING.sectionYLg} bg-[var(--color-surface)] border-t border-[var(--color-border)]`}>
        <div className={SPACING.container}>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-10">
            <div>
              <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>
                {t(locale, 'section.insights')}
              </h2>
              <p className={`mt-2 ${TYPOGRAPHY.scale.leadLight}`}>
                {t(locale, 'section.insightsSub')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/resources')}
              className={`${UI.btnLink} whitespace-nowrap shrink-0 self-start sm:self-auto`}
            >
              {t(locale, 'section.visitKnowledgeCenter')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>

          <div className={`grid ${SPACING.gridGap} md:grid-cols-2 lg:grid-cols-3`}>
            {latestPosts.map((post) => (
              <article
                key={post.id}
                className={`flex flex-col overflow-hidden ${UI.surfaceCardInteractive}`}
              >
                {post.coverImageUrl && (
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={post.coverImageUrl}
                      alt={pickText(post.title, locale)}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <div className={TYPOGRAPHY.scale.meta}>
                    <span>{pickText(post.categoryName, locale)}</span>
                    <span aria-hidden="true"> · </span>
                    <span dir="ltr" className="inline-block tabular-nums">
                      {new Date(post.publishedAt).toLocaleDateString()}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-bold text-navy-900 leading-snug">
                    <button
                      type="button"
                      onClick={() => navigate(`/resources/${post.slug}`)}
                      className="text-start hover:text-blue-700 transition-colors"
                    >
                      {pickText(post.title, locale)}
                    </button>
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-ink-secondary)] line-clamp-3 flex-1">
                    {pickText(post.excerpt, locale)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CONVERSION BANNER */}
      <section className={`bg-navy-900 ${SPACING.sectionY} text-white`}>
        <div className={`${SPACING.container} flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center`}>
          <div className="max-w-2xl">
            <h2 className={TYPOGRAPHY.scale.sectionHeading}>{t(locale, 'cta.bannerTitle')}</h2>
            <p className={`mt-2 ${TYPOGRAPHY.scale.leadBanner}`}>
              {t(locale, 'cta.bannerSub')}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/quote')}
              className={UI.btnPrimary}
            >
              {t(locale, 'cta.requestQuotation')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className={UI.btnSecondaryDark}
            >
              {t(locale, 'cta.contactUs')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
