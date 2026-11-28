import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Locale, ServiceItem } from '../types';
import { pickList, pickText } from '../i18n/translations';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Button, Card, EmptyState, PageHeroBanner, SkeletonGrid } from '../components/ui';
import { SeoHead } from '../lib/seo';

export function ServicesOverviewPage({
  locale,
  services,
  loading = false,
}: {
  locale: Locale;
  services: ServiceItem[];
  loading?: boolean;
}) {
  const navigate = useNavigate();

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title="Technology Services & Digital Solutions"
        description="Explore AFRINOVERA Technologies' six core service disciplines: Web Development, Software Solutions, Cybersecurity, Computer Repair, IT Infrastructure, and Consulting."
        path="/services"
      />
      <PageHeroBanner
        eyebrow="Technology Services & Digital Solutions"
        title="Our Services"
        description="Six practical technology practices built to solve everyday operational challenges—from websites and custom business software to authorized cybersecurity, computer servicing, and office networking."
      />

      <div className={`${SPACING.container} ${SPACING.contentPadY}`}>
        {loading && services.length === 0 ? (
          <SkeletonGrid count={6} heightClass="h-56" />
        ) : services.length === 0 ? (
          <EmptyState
            title="No Services Published"
            description="Published technology services will appear here once configured."
            action={
              <Button onClick={() => navigate('/contact')}>Contact AFRINOVERA</Button>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((svc, idx) => (
              <Card
                key={svc.id}
                variant="interactive"
                className="flex flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <p className={TYPOGRAPHY.scale.monoIndex}>0{idx + 1}.</p>
                  <h2 className="mt-2 text-xl font-bold text-navy-900">
                    {pickText(svc.title, locale)}
                  </h2>
                  <p className={`mt-2.5 ${TYPOGRAPHY.scale.body}`}>
                    {pickText(svc.summary, locale)}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                  <Button
                    variant="link"
                    onClick={() => navigate(`/services/${svc.slug}`)}
                  >
                    Service Details <ArrowRight className="h-4 w-4" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => navigate(`/quote?service=${svc.slug}`)}
                    className="min-h-[40px] px-2 text-xs font-semibold text-[var(--color-ink-secondary)] hover:text-navy-900 whitespace-nowrap shrink-0"
                  >
                    Get Quote
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Card variant="muted" padding="lg" className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1 max-w-xl">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Not Sure Which Service Fits Your Goal?
            </h2>
            <p className={TYPOGRAPHY.scale.body}>
              Tell us what challenge you are trying to solve. Our engineers will help clarify the practical options before you commit to a full build.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button onClick={() => navigate('/consultation')}>
              Book a Discovery Call <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondaryLight" onClick={() => navigate('/contact')}>
              Ask a Question
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function ServiceDetailPage({
  locale,
  services,
  loading = false,
}: {
  locale: Locale;
  services: ServiceItem[];
  loading?: boolean;
}) {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const service = services.find((s) => s.slug === slug);

  if (loading && !service) {
    return (
      <div className={`${SPACING.container} ${SPACING.contentPadY} space-y-6`}>
        <div className="h-44 rounded-[var(--radius-card)] bg-slate-200 animate-pulse" />
        <SkeletonGrid count={2} heightClass="h-64" columnsClass="lg:grid-cols-2" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24">
        <EmptyState
          title="Service Not Found"
          description="The requested service page is unavailable."
          action={
            <Button onClick={() => navigate('/services')}>View All Services</Button>
          }
        />
      </div>
    );
  }

  const problems = pickList(service.problemsAddressed, locale);
  const solutions = pickList(service.solutionsOffered, locale);
  const useCases = service.typicalUseCases ? pickList(service.typicalUseCases, locale) : [];
  const benefits = pickList(service.benefits, locale);
  const relatedServices = (service.relatedSlugs || [])
    .map((relSlug) => services.find((s) => s.slug === relSlug))
    .filter((s): s is ServiceItem => Boolean(s));

  const titleText = pickText(service.title, locale);
  const overviewText = pickText(service.overview, locale);

  return (
    <div>
      <SeoHead
        title={titleText}
        description={overviewText}
        path={`/services/${service.slug}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: titleText,
          description: overviewText,
          provider: {
            '@type': 'Organization',
            name: 'AFRINOVERA Technologies',
          },
        }}
      />

      <section className={`${UI.darkBanner} ${SPACING.sectionY}`}>
        <div className={SPACING.container}>
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Services
          </button>

          <div className="max-w-3xl space-y-5">
            <h1 className={TYPOGRAPHY.scale.pageTitle}>{titleText}</h1>
            <p className={TYPOGRAPHY.scale.leadDark}>{overviewText}</p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4 pt-2">
              <Button onClick={() => navigate(`/quote?service=${service.slug}`)}>
                Request a Quotation <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="secondaryDark" onClick={() => navigate('/consultation')}>
                Book a Consultation
              </Button>
            </div>
          </div>
        </div>
      </section>

      {service.slug === 'cybersecurity-solutions' && (
        <div className="border-b border-amber-200 bg-amber-50">
          <div className={`${SPACING.container} py-4 flex items-start gap-3 text-sm text-amber-900`}>
            <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Authorized Testing Standard:</strong> All security assessments and testing performed by AFRINOVERA Technologies require formal written authorization from the verified system or network owner.
            </p>
          </div>
        </div>
      )}

      <section className={`${SPACING.sectionY} bg-[var(--color-surface)] border-b border-[var(--color-border)]`}>
        <div className={SPACING.container}>
          <Card variant="muted" padding="lg" className="grid gap-6 lg:grid-cols-12 items-center">
            <div className="lg:col-span-8 space-y-2">
              <p className={TYPOGRAPHY.scale.eyebrowLight}>Our Approach</p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-900">
                How AFRINOVERA Approaches {titleText}
              </h2>
              <p className={TYPOGRAPHY.scale.body}>
                We start by listening carefully to how your organization works today, identifying the root operational or technical bottleneck, and recommending a phased solution you can review transparently—with itemized pricing, verified testing, and ongoing Client Portal support.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <Button variant="secondaryLight" onClick={() => navigate('/process')}>
                View 8-Step Process
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <section className={`${SPACING.sectionY} bg-[var(--color-surface-muted)] border-b border-[var(--color-border)]`}>
        <div className={`${SPACING.container} grid gap-6 lg:gap-8 lg:grid-cols-2`}>
          <Card padding="lg">
            <div className="flex items-center gap-2 text-lg font-bold text-navy-900">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
              <h2>Problems We Help Solve</h2>
            </div>
            <ul className="mt-5 space-y-3.5">
              {problems.map((p) => (
                <li key={p} className="text-sm leading-relaxed text-slate-700">
                  • {p}
                </li>
              ))}
            </ul>
          </Card>

          <Card padding="lg">
            <div className="flex items-center gap-2 text-lg font-bold text-navy-900">
              <CheckCircle2 className="h-5 w-5 text-blue-700 shrink-0" />
              <h2>What We Deliver</h2>
            </div>
            <ul className="mt-5 space-y-3.5">
              {solutions.map((s) => (
                <li key={s} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {useCases.length > 0 && (
        <section className={`${SPACING.sectionY} bg-[var(--color-surface)] border-b border-[var(--color-border)]`}>
          <div className={SPACING.container}>
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-blue-700" aria-hidden="true" />
              <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>Typical Use Cases</h2>
            </div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {useCases.map((uc, idx) => (
                <Card key={uc} variant="muted" padding="md">
                  <span className={TYPOGRAPHY.scale.monoIndex}>Use Case 0{idx + 1}</span>
                  <p className="mt-2 text-sm leading-relaxed font-medium text-navy-900">{uc}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={`${SPACING.sectionY} bg-[var(--color-surface)]`}>
        <div className={SPACING.container}>
          <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>Key Business Benefits</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {benefits.map((b, i) => (
              <Card key={b} variant="muted" padding="md">
                <span className={TYPOGRAPHY.scale.monoIndex}>0{i + 1}.</span>
                <p className="mt-2 text-sm leading-relaxed font-medium text-slate-800">{b}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className={`${SPACING.sectionY} bg-[var(--color-surface-muted)] border-t border-[var(--color-border)]`}>
        <div className={SPACING.container}>
          <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>Delivery Process</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {service.deliveryProcess.map((st) => (
              <Card key={st.step} padding="md">
                <span className={TYPOGRAPHY.scale.monoIndex}>0{st.step}.</span>
                <h3 className="mt-2 font-bold text-navy-900">{st.title}</h3>
                <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>{st.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {service.faqs.length > 0 && (
        <section className={`${SPACING.sectionY} bg-[var(--color-surface)] border-t border-[var(--color-border)]`}>
          <div className={`${SPACING.containerProse} lg:px-8`}>
            <h2 className="text-2xl font-bold text-navy-900 text-center">
              Frequently Asked Questions
            </h2>
            <div className="mt-8 space-y-3">
              {service.faqs.map((faq) => {
                const isOpen = openFaq === faq.id;
                return (
                  <Card key={faq.id} padding="none" className="overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                      className="flex min-h-[48px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-navy-900 hover:bg-[var(--color-surface-muted)]"
                    >
                      <span>{pickText(faq.question, locale)}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 bg-[var(--color-surface-muted)] px-5 py-4 text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                        {pickText(faq.answer, locale)}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {relatedServices.length > 0 && (
        <section className={`${SPACING.sectionY} bg-[var(--color-surface-muted)] border-t border-[var(--color-border)]`}>
          <div className={SPACING.container}>
            <h2 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>Related Services</h2>
            <div className="mt-7 grid gap-6 md:grid-cols-2">
              {relatedServices.map((rel) => (
                <Card key={rel.id} variant="interactive" padding="md" className="flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-navy-900">{pickText(rel.title, locale)}</h3>
                    <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>{pickText(rel.summary, locale)}</p>
                  </div>
                  <Button variant="link" onClick={() => navigate(`/services/${rel.slug}`)}>
                    Explore {pickText(rel.title, locale)} <ArrowRight className="h-4 w-4" />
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
            <h2 className={TYPOGRAPHY.scale.sectionHeading}>Ready to Discuss {titleText}?</h2>
            <p className={TYPOGRAPHY.scale.leadDark}>
              Share your requirements for a structured quotation or schedule a discovery consultation with our team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button onClick={() => navigate(`/quote?service=${service.slug}`)}>
              Request a Quotation <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondaryDark" onClick={() => navigate('/consultation')}>
              Book Consultation
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
