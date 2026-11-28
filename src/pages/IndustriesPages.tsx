import { ArrowLeft, ArrowRight, Building, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import type { IndustryItem, Locale, ServiceItem } from '../types';
import { pickText } from '../i18n/translations';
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
        title="Industries We Serve | AFRINOVERA Technologies"
        description="Explore how AFRINOVERA Technologies supports Education, Healthcare, Finance, Retail, Government, NGOs, Startups, SMEs, Manufacturing, and Hospitality."
        path="/industries"
      />

      <PageHeroBanner
        eyebrow="Sector Capabilities"
        title="Industries We Serve"
        description="Every sector has distinct operational realities, compliance needs, and daily bottlenecks. Explore how AFRINOVERA tailors software, websites, security, and IT infrastructure across ten core industries."
      />

      <div className={`${SPACING.container} ${SPACING.contentPadY}`}>
        {loading && industries.length === 0 ? (
          <SkeletonGrid count={6} heightClass="h-56" />
        ) : industries.length === 0 ? (
          <EmptyState
            icon={<Building className="h-10 w-10" />}
            title="Industry Directory Updating"
            description="Sector guides will appear here shortly."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {industries.map((ind, idx) => (
              <Card key={ind.id} variant="interactive" padding="lg" className="flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <span className={TYPOGRAPHY.scale.monoIndex}>
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <h2 className="font-display text-xl font-bold text-navy-900">{ind.name}</h2>
                  <p className={TYPOGRAPHY.scale.body}>{ind.summary}</p>
                  <p className={TYPOGRAPHY.scale.meta}>
                    Recommended:{' '}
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
                    Sector Challenges & Solutions <ArrowRight className="h-4 w-4" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => navigate(`/quote?service=${ind.recommendedServiceSlugs[0] || 'software-solutions'}`)}
                    className="min-h-[40px] text-xs font-semibold text-slate-600 hover:text-navy-900"
                  >
                    Request Quote
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Card variant="muted" padding="lg" className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Working in a Specialized Field?
            </h2>
            <p className={TYPOGRAPHY.scale.body}>
              Even if your organization spans multiple sectors or unique workflows, our consulting team helps adapt the right digital tools to your daily operations.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button onClick={() => navigate('/consultation')}>
              Schedule a Discovery Call <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondaryLight" onClick={() => navigate('/quote')}>
              Request a Quotation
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
          title="Industry Page Not Found"
          description="The requested industry guide could not be found."
          action={<Button onClick={() => navigate('/industries')}>All Industries</Button>}
        />
      </div>
    );
  }

  const matchedServices = services.filter((s) => industry.recommendedServiceSlugs.includes(s.slug));

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title={`${industry.name} Technology Solutions`}
        description={industry.summary}
        path={`/industries/${industry.slug}`}
      />

      <section className={`${UI.darkBanner} ${SPACING.sectionY}`}>
        <div className={SPACING.container}>
          <button
            type="button"
            onClick={() => navigate('/industries')}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Industries
          </button>
          <div className="max-w-3xl space-y-4">
            <h1 className={TYPOGRAPHY.scale.pageTitle}>{industry.name}</h1>
            <p className={TYPOGRAPHY.scale.leadDark}>{industry.summary}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button onClick={() => navigate(`/quote?service=${industry.recommendedServiceSlugs[0] || 'software-solutions'}`)}>
                Request Sector Quotation <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="secondaryDark" onClick={() => navigate('/consultation')}>
                Schedule Consultation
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
              <h2>Common Technology Challenges</h2>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-slate-700 leading-relaxed">
              {industry.challenges.map((ch) => (
                <li key={ch}>• {ch}</li>
              ))}
            </ul>
          </Card>

          <Card padding="lg">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <CheckCircle2 className="h-5 w-5 text-blue-700 shrink-0" />
              <h2>How AFRINOVERA Addresses These Needs</h2>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-slate-700 leading-relaxed">
              {industry.howAfrinoveraHelps.map((sol) => (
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
              Applicable AFRINOVERA Services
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
                    Explore Service <ArrowRight className="h-4 w-4" />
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
              Need Technology Adapted for {industry.name}?
            </h2>
            <p className={TYPOGRAPHY.scale.leadDark}>
              Speak with our team about your current tools, bottlenecks, and goals for a clear, itemized proposal.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button onClick={() => navigate(`/quote?service=${industry.recommendedServiceSlugs[0] || 'software-solutions'}`)}>
              Request Sector Quotation <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondaryDark" onClick={() => navigate('/contact')}>
              Contact Our Team
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
