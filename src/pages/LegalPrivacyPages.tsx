import { useState } from 'react';
import { CheckCircle2, Lock, Scale } from 'lucide-react';
import type { Locale } from '../types';
import { t } from '../i18n/translations';
import { apiRequest } from '../lib/api';
import { COUNTRIES } from '../lib/countries';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Alert, Button, Card, FormField, PageHeroBanner, SelectField, TextArea, TextInput } from '../components/ui';
import { SeoHead } from '../lib/seo';

type PrivacyRequestType = 'ACCESS' | 'CORRECTION' | 'DELETION' | 'EXPORT' | 'OBJECTION';

export function PrivacyPolicyPage({ locale = 'en' }: { locale?: Locale }) {
  return (
    <div className={UI.pageShell}>
      <SeoHead
        title="Privacy Policy & Data Protection"
        description="How AFRINOVERA Technologies collects, processes, protects, retains, and responds to requests regarding personal and business inquiry data."
        path="/privacy-policy"
      />
      <PageHeroBanner
        eyebrow={t(locale, 'legal.eyebrow')}
        title={t(locale, 'footer.privacyPolicy')}
        description="Clear disclosure of what information we collect, why we process it, and how you can exercise your data privacy rights."
      />
      <div className={`${SPACING.containerProse} ${SPACING.contentPadY} space-y-6`}>
        <Card padding="lg" className="space-y-4 text-sm leading-relaxed text-slate-700">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
            <Lock className="h-5 w-5 text-blue-700" />
            <h2>1. Information We Collect</h2>
          </div>
          <p>
            AFRINOVERA Technologies collects only information directly required to respond to your inquiries, prepare project quotations, coordinate scheduled consultations, operate authenticated Customer Portal workspaces, and evaluate career or partnership applications.
          </p>
          <h3 className="font-display font-bold text-navy-900 pt-2">2. Purpose & Consent</h3>
          <p>
            Contact details, country information, organization names, and project descriptions are processed strictly for service communication, project execution, and customer support. Explicit consent is logged on public inquiry, quote, recruitment, and partnership forms.
          </p>
          <h3 className="font-display font-bold text-navy-900 pt-2">3. Access Control & Security Safeguards</h3>
          <p>
            Customer accounts are protected with salted password hashing, role-based access control, and server-side ownership verification. Candidate applications and internal staff notes are strictly isolated from unauthorized users.
          </p>
          <h3 className="font-display font-bold text-navy-900 pt-2">4. Data Retention & Deletion</h3>
          <p>
            Inquiry and project records are retained for active contractual delivery and legitimate operational history. Individuals may request access, correction, export, or deletion at any time through our Data Privacy Requests portal.
          </p>
        </Card>
      </div>
    </div>
  );
}

export function TermsOfServicePage({ locale = 'en' }: { locale?: Locale }) {
  return (
    <div className={UI.pageShell}>
      <SeoHead
        title="Terms of Service"
        description="Terms governing the use of the AFRINOVERA Technologies corporate website, quotation requests, and Client Portal."
        path="/terms-of-service"
      />
      <PageHeroBanner
        eyebrow={t(locale, 'legal.eyebrow')}
        title={t(locale, 'footer.termsService')}
        description="Terms governing access to the AFRINOVERA Technologies public website, quotation workflow, and authenticated Client Portal."
      />
      <div className={`${SPACING.containerProse} ${SPACING.contentPadY}`}>
        <Card padding="lg" className="space-y-4 text-sm leading-relaxed text-slate-700">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
            <Scale className="h-5 w-5 text-blue-700" />
            <h2>Platform Usage & Engagements</h2>
          </div>
          <p>
            1. <strong>Quotations & Proposals:</strong> Submitted quote requests represent project inquiries and are finalized only upon written or portal-recorded acceptance of a formal itemized quotation.
          </p>
          <p>
            2. <strong>Authorized Security Services:</strong> AFRINOVERA Technologies performs security reviews, vulnerability assessments, and network testing strictly upon formal written confirmation from the verified system or network owner. Unauthorized testing requests are declined.
          </p>
          <p>
            3. <strong>Client Portal Confidentiality:</strong> Authenticated clients must safeguard their portal credentials and access only project records and documents provisioned to their account.
          </p>
          <p>
            4. <strong>Showcase Transparency:</strong> Demonstration and concept showcases presented in Our Work illustrate technical capabilities and are never represented as unrelated client engagements.
          </p>
        </Card>
      </div>
    </div>
  );
}

export function PrivacyRequestsPage({ locale = 'en' }: { locale?: Locale }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Ethiopia');
  const [requestType, setRequestType] = useState<PrivacyRequestType>('ACCESS');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refNumber, setRefNumber] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiRequest<{ referenceNumber: string }>('/api/v1/privacy-requests', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, country, requestType, details }),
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
        title="Data Privacy Requests"
        description="Submit a data access, correction, export, or deletion request to AFRINOVERA Technologies."
        path="/privacy-requests"
      />
      <PageHeroBanner
        eyebrow={t(locale, 'legal.eyebrow')}
        title={t(locale, 'footer.privacyRequests')}
        description="Request access to, correction of, export of, or deletion of personal data held by AFRINOVERA Technologies."
      />
      <div className={`${SPACING.containerProse} ${SPACING.contentPadY}`}>
        <Card padding="lg">
          {refNumber ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="font-display text-2xl font-bold text-navy-900">Privacy Request Logged</h2>
              <p className={TYPOGRAPHY.scale.body}>
                Reference Number: <span dir="ltr" className={`${TYPOGRAPHY.scale.monoMetric} text-blue-700`}>{refNumber}</span>. Our data protection contact will respond via email.
              </p>
              <Button variant="secondaryLight" onClick={() => setRefNumber(null)}>
                Submit Another Request
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy-900">Data Subject Request Form</h2>
              {error && <Alert>{error}</Alert>}
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Full Name" required>
                  {(id) => <TextInput id={id} required value={fullName} onChange={(e) => setFullName(e.target.value)} />}
                </FormField>
                <FormField label="Email Address" required>
                  {(id) => <TextInput id={id} required type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />}
                </FormField>
                <FormField label="Country" required>
                  {(id) => (
                    <SelectField id={id} value={country} onChange={(e) => setCountry(e.target.value)}>
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.name}>{c.name}</option>
                      ))}
                    </SelectField>
                  )}
                </FormField>
                <FormField label="Request Type" required>
                  {(id) => (
                    <SelectField id={id} value={requestType} onChange={(e) => setRequestType(e.target.value as PrivacyRequestType)}>
                      <option value="ACCESS">Access My Data</option>
                      <option value="CORRECTION">Correct Inaccurate Data</option>
                      <option value="EXPORT">Export Copy of Data</option>
                      <option value="DELETION">Delete My Data</option>
                      <option value="OBJECTION">Object to Processing</option>
                    </SelectField>
                  )}
                </FormField>
              </div>
              <FormField label="Request Details" required>
                {(id) => <TextArea id={id} required minLength={10} rows={4} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Describe the inquiry, account, or record your privacy request pertains to..." />}
              </FormField>
              <Button type="submit" loading={submitting}>{t(locale, 'common.submit')}</Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
