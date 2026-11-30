import { ArrowLeft, ArrowRight, Building, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import type { IndustryItem, Locale, ServiceItem } from '../types';
import { pickText, t } from '../i18n/translations';
import { getLocalizedIndustry } from '../i18n/industries';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Button, Card, EmptyState, PageHeroBanner, SkeletonGrid } from '../components/ui';
import { SeoHead } from '../lib/seo';

export function IndustriesDirectoryPage({
  industries,
  services,
  locale,
  loading = false,
}: {
  industries: IndustryItem[];
  services: ServiceItem[];
  locale: Locale;
  loading?: boolean;
}) {
  const navigate = useNavigate();

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title={`${t(locale, 'section.industries')} | AFRINOVERA Technologies`}
        description={t(locale, 'industries.heroSub')}
        path="/industries"
      />

      <PageHeroBanner
        eyebrow={t(locale, 'industries.eyebrow')}
        title={t(locale, 'section.industries')}
        description={t(locale, 'industries.heroSub')}
      />

      <div className={`${SPACING.container} ${SPACING.contentPadY}`}>
        {loading && industries.length === 0 ? (
          <SkeletonGrid count={6} heightClass="h-56" />
        ) : industries.length === 0 ? (
          <EmptyState
            icon={<Building className="h-10 w-10" />}
            title={t(locale, 'industries.notFoundTitle')}
            description={t(locale, 'industries.notFoundSub')}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {industries.map((ind, idx) => {
              const localized = getLocalizedIndustry(ind, locale);
              return (
                <Card key={ind.id} variant="interactive" padding="lg" className="flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <span dir="ltr" className={TYPOGRAPHY.scale.monoIndex}>
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h2 className="font-display text-xl font-bold text-navy-900">{localized.name}</h2>
                    <p className={TYPOGRAPHY.scale.body}>{localized.summary}</p>
                    <p className={TYPOGRAPHY.scale.meta}>
                      {ind.recommendedServiceSlugs
                        .map((slug) => {
                          const match = services.find((s) => s.slug === slug);
                          return match ? pickText(match.title, locale) : slug;
                        })
                        .join(' · ')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <Button variant="link" onClick={() => navigate(`/industries/${ind.slug}`)}>
                      {t(locale, 'industries.exploreSector')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </Button>
                    <button
                      type="button"
                      onClick={() => navigate(`/quote?service=${ind.recommendedServiceSlugs[0] || 'software-solutions'}`)}
                      className="min-h-[40px] text-xs font-semibold text-slate-600 hover:text-navy-900"
                    >
                      {t(locale, 'nav.quote')}
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <Card variant="muted" padding="lg" className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-display text-lg font-bold text-navy-900">
              {t(locale, 'industries.ctaTitle')}
            </h2>
            <p className={TYPOGRAPHY.scale.body}>
              {t(locale, 'industries.ctaSub')}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button onClick={() => navigate('/consultation')}>
              {t(locale, 'footer.bookConsultation')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Button>
            <Button variant="secondaryLight" onClick={() => navigate('/quote')}>
              {t(locale, 'cta.requestQuotation')}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function IndustryDetailPage({
  industries,
  services,
  locale,
  loading = false,
}: {
  industries: IndustryItem[];
  services: ServiceItem[];
  locale: Locale;
  loading?: boolean;
}) {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const industry = industries.find((i) => i.slug === slug);

  if (loading && !industry) {
    return (
      <div className={`${SPACING.container} ${SPACING.contentPadY}`}>
        <SkeletonGrid count={2} heightClass="h-64" columnsClass="lg:grid-cols-2" />
      </div>
    );
  }

  if (!industry) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24">
        <EmptyState
          title={t(locale, 'industries.notFoundTitle')}
          description={t(locale, 'industries.notFoundSub')}
          action={<Button onClick={() => navigate('/industries')}>{t(locale, 'industries.backAll')}</Button>}
        />
      </div>
    );
  }

  const localized = getLocalizedIndustry(industry, locale);
  const matchedServices = services.filter((s) => industry.recommendedServiceSlugs.includes(s.slug));

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title={`${localized.name} | AFRINOVERA Technologies`}
        description={localized.summary}
        path={`/industries/${industry.slug}`}
      />

      <section className={`${UI.darkBanner} ${SPACING.sectionY}`}>
        <div className={SPACING.container}>
          <button
            type="button"
            onClick={() => navigate('/industries')}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" /> {t(locale, 'industries.backAll')}
          </button>
          <div className="max-w-3xl space-y-4">
            <h1 className={TYPOGRAPHY.scale.pageTitle}>{localized.name}</h1>
            <p className={TYPOGRAPHY.scale.leadDark}>{localized.summary}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button onClick={() => navigate(`/quote?service=${industry.recommendedServiceSlugs[0] || 'software-solutions'}`)}>
                {t(locale, 'cta.requestQuotation')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Button>
              <Button variant="secondaryDark" onClick={() => navigate('/consultation')}>
                {t(locale, 'footer.bookConsultation')}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className={`${SPACING.sectionY} bg-[var(--color-surface)] border-b border-[var(--color-border)]`}>
        <div className={`${SPACING.container} grid gap-6 lg:grid-cols-2`}>
          <Card variant="muted" padding="lg">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0" />
              <h2>{t(locale, 'industries.challengesTitle')}</h2>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-slate-700 leading-relaxed">
              {localized.challenges.map((ch) => (
                <li key={ch} className="flex items-start gap-2">
                  <span aria-hidden="true">•</span>
                  <span>{ch}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card padding="lg">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <CheckCircle2 className="h-5 w-5 text-blue-700 shrink-0" />
              <h2>{t(locale, 'industries.helpsTitle')}</h2>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-slate-700 leading-relaxed">
              {localized.howAfrinoveraHelps.map((sol) => (
                <li key={sol} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                  <span>{sol}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {matchedServices.length > 0 && (
        <section className={`${SPACING.sectionY} bg-[var(--color-surface-muted)]`}>
          <div className={SPACING.container}>
            <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>
              {t(locale, 'industries.relevantServices')}
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {matchedServices.map((svc) => (
                <Card key={svc.id} variant="interactive" padding="md" className="flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-navy-900">
                      {pickText(svc.title, locale)}
                    </h3>
                    <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>{pickText(svc.summary, locale)}</p>
                  </div>
                  <Button variant="link" onClick={() => navigate(`/services/${svc.slug}`)}>
                    {t(locale, 'section.exploreDetails')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={`bg-navy-900 ${SPACING.sectionY} text-white`}>
        <div className={`${SPACING.container} flex flex-col sm:flex-row sm:items-center justify-between gap-6`}>
          <div className="max-w-xl space-y-1.5">
            <h2 className={TYPOGRAPHY.scale.sectionHeading}>
              {t(locale, 'industries.ctaTitle')}
            </h2>
            <p className={TYPOGRAPHY.scale.leadDark}>
              {t(locale, 'industries.ctaSub')}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button onClick={() => navigate(`/quote?service=${industry.recommendedServiceSlugs[0] || 'software-solutions'}`)}>
              {t(locale, 'cta.requestQuotation')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Button>
            <Button variant="secondaryDark" onClick={() => navigate('/contact')}>
              {t(locale, 'hero.ctaContact')}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
