import { useState } from 'react';
import { ArrowRight, Briefcase, CheckCircle2, Handshake } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { JobVacancyItem, Locale } from '../types';
import { t } from '../i18n/translations';
import { apiRequest } from '../lib/api';
import { COUNTRIES } from '../lib/countries';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Alert, Button, Card, EmptyState, FormField, PageHeroBanner, SelectField, TextArea, TextInput } from '../components/ui';
import { SeoHead } from '../lib/seo';

type PartnershipType = 'TECHNOLOGY' | 'RESELLER' | 'STRATEGIC_ALLIANCE' | 'ACADEMIC_NGO' | 'SUPPLIER';

export function BusinessSolutionsPage({ locale = 'en' }: { locale?: Locale }) {
  const navigate = useNavigate();
  return (
    <div className={UI.pageShell}>
      <SeoHead
        title="Business Solutions & Corporate Collaboration"
        description="Enterprise digital transformation, custom business systems, partnership opportunities, and business consultations from AFRINOVERA Technologies."
        path="/business"
      />
      <PageHeroBanner
        eyebrow={t(locale, 'business.eyebrow')}
        title={t(locale, 'nav.business')}
        description="Structured technology planning, custom business software, infrastructure deployment, and practical long-term partnerships for organizations."
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={() => navigate('/consultation')}>
            {t(locale, 'footer.bookConsultation')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Button>
          <Button variant="secondaryDark" onClick={() => navigate('/partnerships')}>
            {t(locale, 'nav.partnerships')}
          </Button>
        </div>
      </PageHeroBanner>

      <div className={`${SPACING.container} ${SPACING.contentPadY} space-y-14`}>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: 'Business Operations Systems',
              desc: 'Replace manual spreadsheets with custom inventory, billing, school, or CRM applications governed by role-based access control.',
              cta: 'Explore Software Solutions',
              href: '/services/software-solutions',
            },
            {
              title: 'Partnership Opportunities',
              desc: 'Collaborate with AFRINOVERA as a technology partner, regional reseller, NGO collaborator, or hardware supplier.',
              cta: 'Apply for Partnership',
              href: '/partnerships',
            },
            {
              title: 'Careers & Internships',
              desc: 'Join our software engineering, infrastructure, or technical support teams through structured roles and internships.',
              cta: 'View Open Roles',
              href: '/careers',
            },
          ].map((item) => (
            <Card key={item.title} padding="lg" className="flex flex-col justify-between gap-5">
              <div>
                <h2 className="font-display text-lg font-bold text-navy-900">{item.title}</h2>
                <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>{item.desc}</p>
              </div>
              <Button variant="link" onClick={() => navigate(item.href)}>
                {item.cta} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Button>
            </Card>
          ))}
        </div>

        {/* Organizational Engagement Models */}
        <section className="space-y-6">
          <div className="max-w-2xl">
            <p className={TYPOGRAPHY.scale.eyebrowLight}>Engagement Models</p>
            <h2 className={`mt-1 ${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>
              Structured Delivery Built for Organizational Accountability
            </h2>
            <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>
              Choose the engagement structure that fits your internal team, procurement process, and operational timeline.
            </p>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            {[
              {
                index: '01.',
                name: 'Fixed-Scope Project Delivery',
                summary:
                  'Ideal for corporate websites, custom internal platforms, and office network deployments with clear scope boundaries.',
                points: [
                  'Itemized multi-currency quotation (USD, ETB, or EUR)',
                  'Milestone sign-off and document tracking in the Client Portal',
                  'Full source, diagram, and operator documentation handover',
                ],
              },
              {
                index: '02.',
                name: 'Ongoing Maintenance & Support Retainer',
                summary:
                  'Predictable post-launch reliability for growing companies, schools, clinics, and NGOs without hiring a full IT department.',
                points: [
                  'Scheduled workstation & server health checks',
                  'Priority support ticketing and system updates',
                  'Quarterly backup restore verification & uptime reviews',
                ],
              },
              {
                index: '03.',
                name: 'Authorized Security & Infrastructure Audit',
                summary:
                  'Focused technical review for teams launching portals, handling sensitive data, or reorganizing office connectivity.',
                points: [
                  'Strict written authorization from verified system owner',
                  'Severity-ranked findings written for leadership & engineers',
                  'VLAN segmentation, HTTPS, and access-control hardening plan',
                ],
              },
            ].map((model) => (
              <Card key={model.name} variant="muted" padding="lg" className="flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <span dir="ltr" className={TYPOGRAPHY.scale.monoIndex}>{model.index}</span>
                  <h3 className="font-display text-lg font-bold text-navy-900">{model.name}</h3>
                  <p className={TYPOGRAPHY.scale.body}>{model.summary}</p>
                  <ul className="space-y-2 pt-2 border-t border-[var(--color-border)]">
                    {model.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                        <CheckCircle2 className="h-3.5 w-3.5 text-blue-700 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Button variant="link" onClick={() => navigate('/quote')}>
                  {t(locale, 'cta.requestQuotation')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Button>
              </Card>
            ))}
          </div>
        </section>

        {/* Organizational Onboarding & Multi-Currency Quotations */}
        <Card variant="dark" padding="lg" className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 space-y-3">
            <p className={TYPOGRAPHY.scale.eyebrowDark}>Organizational Onboarding</p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Multi-Currency Quotations & Transparent Governance
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Whether your organization budgets in USD, ETB, or EUR, AFRINOVERA prepares formal itemized quotations and tracks every milestone, approval, and deliverable inside your private Client Portal.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Button onClick={() => navigate('/quote')}>Start Scope Request</Button>
              <Button variant="secondaryDark" onClick={() => navigate('/consultation')}>
                Schedule Briefing
              </Button>
            </div>
          </div>
          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-3">
            {[
              {
                step: 'Stage 01',
                title: 'Discovery & Authorization',
                desc: 'Align operational objectives, user roles, compliance constraints, and written authorization when security reviews apply.',
              },
              {
                step: 'Stage 02',
                title: 'Formal Quotation (USD/ETB/EUR)',
                desc: 'Review itemized scope, schedule, tax/discount breakdown, and approve or request revisions directly online.',
              },
              {
                step: 'Stage 03',
                title: 'Tracked Delivery & Support',
                desc: 'Follow active milestones, message project leads, download deliverables, and manage ongoing support tickets.',
              },
            ].map((stage) => (
              <div
                key={stage.step}
                className="rounded-[var(--radius-control)] border border-navy-800 bg-navy-900/70 p-4 space-y-1.5"
              >
                <p className="font-mono text-xs font-semibold text-cyan-400">{stage.step}</p>
                <h3 className="font-display text-sm font-bold text-white">{stage.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{stage.desc}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function PartnershipsPage({ locale = 'en' }: { locale?: Locale }) {
  const [organizationName, setOrganizationName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Ethiopia');
  const [dialCode, setDialCode] = useState('+251');
  const [phone, setPhone] = useState('');
  const [partnershipType, setPartnershipType] = useState<PartnershipType>('TECHNOLOGY');
  const [proposalSummary, setProposalSummary] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refNumber, setRefNumber] = useState<string | null>(null);

  function handleCountryChange(name: string) {
    setCountry(name);
    const match = COUNTRIES.find((c) => c.name === name);
    if (match) setDialCode(match.dialCode);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const fullPhone = phone.startsWith('+') ? phone : `${dialCode} ${phone}`.trim();
      const res = await apiRequest<{ referenceNumber: string }>('/api/v1/partnership-applications', {
        method: 'POST',
        body: JSON.stringify({
          organizationName,
          contactName,
          email,
          phone: fullPhone,
          country,
          partnershipType,
          proposalSummary,
          consentAccepted,
        }),
      });
      setRefNumber(res.referenceNumber);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title="Partnerships & Become a Partner"
        description="Submit a corporate partnership or technology collaboration proposal to AFRINOVERA Technologies."
        path="/partnerships"
      />
      <PageHeroBanner
        eyebrow={t(locale, 'partnerships.eyebrow')}
        title={t(locale, 'nav.partnerships')}
        description="Partner with AFRINOVERA Technologies on technology delivery, academic programs, regional reselling, and infrastructure projects."
      />

      <div className={`${SPACING.containerNarrow} ${SPACING.contentPadY}`}>
        <Card padding="lg">
          {refNumber ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="font-display text-2xl font-bold text-navy-900">Partnership Proposal Logged</h2>
              <p className={TYPOGRAPHY.scale.body}>
                Reference Number: <span dir="ltr" className={`${TYPOGRAPHY.scale.monoMetric} text-blue-700`}>{refNumber}</span>. Our partnership managers will review your proposal and follow up by email.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-center gap-2.5 text-xl font-display font-bold text-navy-900">
                <Handshake className="h-6 w-6 text-blue-700 shrink-0" />
                <h2>Become a Partner</h2>
              </div>
              {error && <Alert>{error}</Alert>}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Organization Name" required>
                  {(id) => <TextInput id={id} required value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} />}
                </FormField>
                <FormField label="Primary Contact Name" required>
                  {(id) => <TextInput id={id} required value={contactName} onChange={(e) => setContactName(e.target.value)} />}
                </FormField>
                <FormField label="Business Email" required>
                  {(id) => <TextInput id={id} required type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />}
                </FormField>
                <FormField label="Country" required>
                  {(id) => (
                    <SelectField id={id} value={country} onChange={(e) => handleCountryChange(e.target.value)}>
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.name}>{c.name}</option>
                      ))}
                    </SelectField>
                  )}
                </FormField>
                <FormField label={`Phone Number (${dialCode})`} required>
                  {(id) => (
                    <div dir="ltr" className="flex gap-2">
                      <span className="inline-flex min-h-[44px] items-center rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-3 font-mono text-xs font-semibold text-slate-700">
                        {dialCode}
                      </span>
                      <TextInput id={id} required type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" />
                    </div>
                  )}
                </FormField>
                <FormField label="Partnership Category" required>
                  {(id) => (
                    <SelectField id={id} value={partnershipType} onChange={(e) => setPartnershipType(e.target.value as PartnershipType)}>
                      <option value="TECHNOLOGY">Technology Integration Partner</option>
                      <option value="RESELLER">Solutions & Services Reseller</option>
                      <option value="STRATEGIC_ALLIANCE">Strategic Delivery Alliance</option>
                      <option value="ACADEMIC_NGO">Academic / NGO Collaboration</option>
                      <option value="SUPPLIER">Hardware & Infrastructure Supplier</option>
                    </SelectField>
                  )}
                </FormField>
              </div>

              <FormField label="Partnership Proposal Summary" required>
                {(id) => (
                  <TextArea
                    id={id}
                    required
                    minLength={20}
                    rows={5}
                    value={proposalSummary}
                    onChange={(e) => setProposalSummary(e.target.value)}
                    placeholder="Outline your organization's capabilities, target market, and proposed collaboration..."
                  />
                )}
              </FormField>

              <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" required checked={consentAccepted} onChange={(e) => setConsentAccepted(e.target.checked)} className="mt-1 h-4 w-4 shrink-0" />
                <span>I consent to AFRINOVERA Technologies processing this partnership application in accordance with the Privacy Policy.</span>
              </label>

              <Button type="submit" loading={submitting}>Submit Partnership Proposal</Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}

export function CareersPage({
  vacancies,
  locale = 'en',
}: {
  vacancies: JobVacancyItem[];
  locale?: Locale;
}) {
  const [selectedVacancy, setSelectedVacancy] = useState<JobVacancyItem | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Ethiopia');
  const [dialCode, setDialCode] = useState('+251');
  const [phone, setPhone] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refNumber, setRefNumber] = useState<string | null>(null);

  function handleCountryChange(name: string) {
    setCountry(name);
    const match = COUNTRIES.find((c) => c.name === name);
    if (match) setDialCode(match.dialCode);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const fullPhone = phone.startsWith('+') ? phone : `${dialCode} ${phone}`.trim();
      const res = await apiRequest<{ referenceNumber: string }>('/api/v1/job-applications', {
        method: 'POST',
        body: JSON.stringify({
          vacancyId: selectedVacancy?.id,
          vacancyTitle: selectedVacancy?.title || 'General Talent Application',
          fullName,
          email,
          phone: fullPhone,
          country,
          portfolioUrl: portfolioUrl.trim() || undefined,
          coverNote,
          attachmentName: attachmentName || undefined,
          consentAccepted,
        }),
      });
      setRefNumber(res.referenceNumber);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title="Careers & Internships"
        description="Explore open software engineering, IT infrastructure, and internship opportunities at AFRINOVERA Technologies."
        path="/careers"
      />
      <PageHeroBanner
        eyebrow={t(locale, 'careers.eyebrow')}
        title={t(locale, 'nav.careers')}
        description="Join a disciplined technology team building web platforms, custom software, security practices, and IT infrastructure."
      />

      <div className={`${SPACING.container} ${SPACING.contentPadY} grid gap-8 lg:grid-cols-12`}>
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-navy-900">Open Positions & Internships</h2>
          {vacancies.length === 0 ? (
            <EmptyState
              icon={<Briefcase className="h-9 w-9" />}
              title="No Specific Openings Posted"
              description="You can still submit a general talent application on the right for future consideration."
            />
          ) : (
            vacancies.map((v) => (
              <Card key={v.id} padding="md" className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className={TYPOGRAPHY.scale.meta}>
                      {v.department} · {v.employmentType.replace(/_/g, ' ')} · {v.location}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-navy-900">{v.title}</h3>
                  </div>
                  <Button
                    variant={selectedVacancy?.id === v.id ? 'navy' : 'secondaryLight'}
                    className="min-h-[38px] px-3 py-1.5 text-xs"
                    onClick={() => {
                      setSelectedVacancy(v);
                      setRefNumber(null);
                    }}
                  >
                    {selectedVacancy?.id === v.id ? 'Selected' : 'Apply for Role'}
                  </Button>
                </div>
                <p className={TYPOGRAPHY.scale.body}>{v.summary}</p>
              </Card>
            ))
          )}
        </div>

        <Card padding="lg" className="lg:col-span-6 h-fit">
          {refNumber ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="font-display text-2xl font-bold text-navy-900">Application Received</h2>
              <p className={TYPOGRAPHY.scale.body}>
                Reference: <span dir="ltr" className={`${TYPOGRAPHY.scale.monoMetric} text-blue-700`}>{refNumber}</span>. Recruitment records are restricted strictly to authorized personnel.
              </p>
              <Button variant="secondaryLight" onClick={() => setRefNumber(null)}>Submit Another Application</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Apply: {selectedVacancy ? selectedVacancy.title : 'General Talent & Internship Application'}
              </h2>
              {error && <Alert>{error}</Alert>}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Full Name" required>
                  {(id) => <TextInput id={id} required value={fullName} onChange={(e) => setFullName(e.target.value)} />}
                </FormField>
                <FormField label="Email" required>
                  {(id) => <TextInput id={id} required type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />}
                </FormField>
                <FormField label="Country" required>
                  {(id) => (
                    <SelectField id={id} value={country} onChange={(e) => handleCountryChange(e.target.value)}>
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.name}>{c.name}</option>
                      ))}
                    </SelectField>
                  )}
                </FormField>
                <FormField label={`Phone (${dialCode})`} required>
                  {(id) => <TextInput id={id} required type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" />}
                </FormField>
              </div>

              <FormField label="Portfolio / GitHub / LinkedIn URL (Optional)">
                {(id) => <TextInput id={id} type="url" dir="ltr" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://..." />}
              </FormField>

              <FormField label="Skills, Experience & Motivation" required>
                {(id) => <TextArea id={id} required minLength={20} rows={4} value={coverNote} onChange={(e) => setCoverNote(e.target.value)} />}
              </FormField>

              <div>
                <label className={UI.labelCompact}>Resume / CV File Name (Optional PDF/DOCX — file name recorded today; full files requested if shortlisted)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || '')}
                  className="block w-full text-xs text-slate-600 file:me-3 file:rounded-md file:border file:border-[var(--color-border-strong)] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                />
                {attachmentName && (
                  <p className="mt-1.5 text-xs text-blue-700" dir="ltr">Selected file name: {attachmentName}</p>
                )}
              </div>

              <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" required checked={consentAccepted} onChange={(e) => setConsentAccepted(e.target.checked)} className="mt-1 h-4 w-4 shrink-0" />
                <span>I consent to AFRINOVERA Technologies securely storing my candidate profile solely for recruitment evaluation.</span>
              </label>

              <Button type="submit" loading={submitting} fullWidth>Submit Application</Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
