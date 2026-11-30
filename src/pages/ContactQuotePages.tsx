import { useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, Clock, Mail, MapPin, Paperclip, Phone, ShieldAlert } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { CompanySettings, Locale, ServiceItem } from '../types';
import { pickText, t } from '../i18n/translations';
import { apiRequest } from '../lib/api';
import { COMMON_TIMEZONES, COUNTRIES } from '../lib/countries';
import { SeoHead } from '../lib/seo';
import { useAuth } from '../context/AuthContext';
import { SPACING, TYPOGRAPHY, UI } from '../DesignSystem';
import { Alert, Button, Card, FormField, PageHeroBanner, SelectField, TextArea, TextInput } from '../components/ui';

type MeetingMode = 'ONLINE' | 'IN_PERSON' | 'PHONE';

export function QuotePage({
  locale,
  services,
}: {
  locale: Locale;
  services: ServiceItem[];
}) {
  const [query] = useSearchParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const requestedService = query.get('service');

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [country, setCountry] = useState(user?.country || 'Ethiopia');
  const [dialCode, setDialCode] = useState('+251');
  const [phone, setPhone] = useState(user?.phone || '');
  const [organizationName, setOrganizationName] = useState(user?.organizationName || '');
  const [serviceSlug, setServiceSlug] = useState(
    requestedService || services[0]?.slug || 'web-development-design'
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [desiredCompletionDate, setDesiredCompletionDate] = useState('');
  const [securityAuth, setSecurityAuth] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [attachmentNames, setAttachmentNames] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refNumber, setRefNumber] = useState<string | null>(null);

  useEffect(() => {
    if (requestedService) {
      if (services.length === 0 || services.some((s) => s.slug === requestedService)) {
        setServiceSlug(requestedService);
      }
    } else if (services.length > 0 && !services.some((s) => s.slug === serviceSlug)) {
      setServiceSlug(services[0].slug);
    }
  }, [requestedService, services, serviceSlug]);

  const todayIso = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (!user) return;
    setFullName((prev) => prev || user.fullName || '');
    setEmail((prev) => prev || user.email || '');
    setPhone((prev) => prev || user.phone || '');
    setCountry((prev) => {
      const next = prev || user.country || 'Ethiopia';
      const match = COUNTRIES.find((c) => c.name === next);
      if (match) setDialCode(match.dialCode);
      return next;
    });
    setOrganizationName((prev) => prev || user.organizationName || '');
  }, [user]);

  function handleCountryChange(nextCountry: string) {
    setCountry(nextCountry);
    const match = COUNTRIES.find((c) => c.name === nextCountry);
    if (match) setDialCode(match.dialCode);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const normalizedPhone = phone.trim().startsWith('+') ? phone.trim() : `${dialCode} ${phone.trim()}`;
      const res = await apiRequest<{ referenceNumber: string }>('/api/v1/quote-requests', {
        method: 'POST',
        token,
        body: JSON.stringify({
          fullName,
          email,
          phone: normalizedPhone,
          country,
          organizationName: organizationName || undefined,
          serviceSlug,
          title,
          description,
          additionalRequirements: additionalRequirements.trim() || undefined,
          estimatedBudget: estimatedBudget || undefined,
          desiredCompletionDate: desiredCompletionDate || undefined,
          securityAuthorizationConfirmed: securityAuth,
          consentAccepted,
          attachmentNames,
        }),
      });
      setRefNumber(res.referenceNumber);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (refNumber) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-5">
        <SeoHead
          title="Quotation Request Received"
          description="Your AFRINOVERA Technologies quotation request has been logged."
          path="/quote"
        />
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h1 className={`${TYPOGRAPHY.scale.sectionHeading} text-navy-900`}>Quotation Request Received</h1>
        <p className={TYPOGRAPHY.scale.body}>
          Your request has been logged and assigned a unique tracking reference number.
        </p>
        <div className={`inline-block ${UI.surfaceCardMuted} px-8 py-5`}>
          <p className={`${TYPOGRAPHY.scale.meta} font-semibold`}>Reference Number</p>
          <p dir="ltr" className={`mt-1 ${TYPOGRAPHY.scale.monoMetric} text-2xl text-blue-700`}>{refNumber}</p>
        </div>
        <div className="pt-4 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
          <Button onClick={() => navigate('/client')}>{t(locale, 'nav.portal')}</Button>
          <Button variant="secondaryLight" onClick={() => navigate('/services')}>
            {t(locale, 'nav.services')}
          </Button>
          <Button
            variant="secondaryLight"
            onClick={() => {
              setRefNumber(null);
              setTitle('');
              setDescription('');
              setAdditionalRequirements('');
              setSecurityAuth(false);
              setConsentAccepted(false);
              setAttachmentNames([]);
            }}
          >
            Submit Another Request
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${UI.pageShell} ${SPACING.pagePadY}`}>
      <SeoHead
        title="Request a Quotation"
        description="Submit project scope details to receive an itemized multi-currency quotation from AFRINOVERA Technologies."
        path="/quote"
      />
      <div className={`${SPACING.container} grid gap-8 lg:gap-10 lg:grid-cols-12`}>
        <Card className="lg:col-span-8 p-5 sm:p-8 lg:p-10">
          <p className={TYPOGRAPHY.scale.eyebrowLight}>{t(locale, 'quote.eyebrow')}</p>
          <h1 className="mt-1 font-display text-[clamp(1.75rem,3.5vw,2.25rem)] font-bold text-navy-900 tracking-tight">
            {t(locale, 'cta.requestQuotation')}
          </h1>
          <p className={`mt-2 ${TYPOGRAPHY.scale.body}`}>
            Tell us what you want to build, fix, or secure. You will receive a tracking reference number right away, and our team will prepare an itemized proposal for your review.
          </p>

          {error && <Alert className="mt-5">{error}</Alert>}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Full Name" required>
                {(id) => (
                  <TextInput id={id} required value={fullName} onChange={(e) => setFullName(e.target.value)} />
                )}
              </FormField>
              <FormField label="Email Address" required>
                {(id) => (
                  <TextInput id={id} required type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />
                )}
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
                    <span className="inline-flex min-h-[44px] items-center rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-3 font-mono text-xs font-semibold text-slate-700 shrink-0">
                      {dialCode}
                    </span>
                    <TextInput id={id} required type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" />
                  </div>
                )}
              </FormField>
            </div>

            <FormField label="Organization / Company (Optional)">
              {(id) => (
                <TextInput id={id} value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} />
              )}
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Required Service" required>
                {(id) => (
                  <SelectField id={id} value={serviceSlug} onChange={(e) => setServiceSlug(e.target.value)}>
                    {services.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {pickText(s.title, locale)}
                      </option>
                    ))}
                  </SelectField>
                )}
              </FormField>
              <FormField label="Project Title" required>
                {(id) => (
                  <TextInput
                    id={id}
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., School Management System"
                  />
                )}
              </FormField>
            </div>

            <FormField label="Project Description" required>
              {(id) => (
                <TextArea
                  id={id}
                  required
                  minLength={15}
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your goals, key features, and operational requirements..."
                />
              )}
            </FormField>

            <FormField label="Additional Requirements / Integrations (Optional)">
              {(id) => (
                <TextArea
                  id={id}
                  rows={3}
                  value={additionalRequirements}
                  onChange={(e) => setAdditionalRequirements(e.target.value)}
                  placeholder="Mention compliance, multilingual needs, legacy migration, or hosting preferences..."
                />
              )}
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Estimated Budget (Optional)">
                {(id) => (
                  <TextInput
                    id={id}
                    value={estimatedBudget}
                    onChange={(e) => setEstimatedBudget(e.target.value)}
                    placeholder="e.g., $2,500 USD or ETB equivalent"
                  />
                )}
              </FormField>
              <FormField label="Desired Completion Date (Optional)">
                {(id) => (
                  <TextInput
                    id={id}
                    type="date"
                    min={todayIso}
                    value={desiredCompletionDate}
                    onChange={(e) => setDesiredCompletionDate(e.target.value)}
                  />
                )}
              </FormField>
            </div>

            {serviceSlug === 'cybersecurity-solutions' && (
              <div className="rounded-[var(--radius-card)] border border-amber-300 bg-amber-50 p-4 flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                <label className="text-sm text-amber-900 flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={securityAuth}
                    onChange={(e) => setSecurityAuth(e.target.checked)}
                    required
                    className="mt-1 h-4 w-4 shrink-0"
                  />
                  <span>
                    I confirm that I am the authorized owner or representative of the target systems or networks for any requested security assessment.
                  </span>
                </label>
              </div>
            )}

            <div className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] p-5 text-center">
              <Paperclip className="mx-auto h-6 w-6 text-slate-400" />
              <p className={`mt-1.5 ${TYPOGRAPHY.scale.meta} text-[var(--color-ink-secondary)]`}>
                Optional specifications or RFP file names (PDF, DOCX, PNG — up to 5 files; file names are logged with your request today, and full documents are collected during follow-up)
              </p>
              <input
                type="file"
                multiple
                accept=".pdf,.docx,.png,.jpg,.jpeg"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []).slice(0, 5);
                  setAttachmentNames(files.map((f) => f.name));
                }}
                className="mt-3 block w-full max-w-xs mx-auto text-xs text-[var(--color-ink-secondary)] file:me-3 file:rounded-md file:border file:border-[var(--color-border-strong)] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-[var(--color-surface-subtle)]"
              />
              {attachmentNames.length > 0 && (
                <p className="mt-2 text-xs font-medium text-blue-700 break-words" dir="ltr">
                  {attachmentNames.join(', ')}
                </p>
              )}
            </div>

            <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0"
              />
              <span>
                I consent to AFRINOVERA Technologies processing my quotation details in accordance with the Privacy Policy.
              </span>
            </label>

            <Button type="submit" loading={submitting} className="w-full sm:w-auto px-7">
              Submit Quotation Request
            </Button>
          </form>
        </Card>

        <aside className="lg:col-span-4 space-y-6">
          <Card variant="dark" padding="md">
            <h2 className="font-display text-lg font-bold">What Happens Next</h2>
            <ol className="mt-4 space-y-4 text-sm text-slate-300">
              <li><strong className="text-white">01. Instant Reference:</strong> Receive a unique tracking reference number immediately after submitting.</li>
              <li><strong className="text-white">02. Practical Review:</strong> Our engineering and consulting team reviews your goals and checks any follow-up questions.</li>
              <li><strong className="text-white">03. Itemized Quotation:</strong> Review pricing, currency (USD, ETB, or EUR), and milestones inside your Client Portal.</li>
            </ol>
          </Card>

          <Card padding="md" className="space-y-3">
            <h3 className="font-display text-base font-bold text-navy-900">Prefer to Talk First?</h3>
            <p className={TYPOGRAPHY.scale.body}>
              If your requirements are still taking shape, book a short discovery call and we will help you scope them clearly.
            </p>
            <Button variant="secondaryLight" onClick={() => navigate('/consultation')}>
              Schedule a Discovery Call
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export function ConsultationPage({ locale = 'en' }: { locale?: Locale }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [country, setCountry] = useState(user?.country || 'Ethiopia');
  const [dialCode, setDialCode] = useState(() => {
    const match = COUNTRIES.find((c) => c.name === (user?.country || 'Ethiopia'));
    return match?.dialCode || '+251';
  });
  const [phone, setPhone] = useState(user?.phone || '');
  const [organizationName, setOrganizationName] = useState(user?.organizationName || '');
  const [preferredDate, setPreferredDate] = useState('');
  const [timezone, setTimezone] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Addis_Ababa'
  );
  const [meetingMode, setMeetingMode] = useState<MeetingMode>('ONLINE');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refNumber, setRefNumber] = useState<string | null>(null);

  const minDateTimeLocal = (() => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  })();

  useEffect(() => {
    if (!user) return;
    setFullName((prev) => prev || user.fullName || '');
    setEmail((prev) => prev || user.email || '');
    setPhone((prev) => prev || user.phone || '');
    if (user.country) {
      setCountry((prev) => {
        const next = prev || user.country || 'Ethiopia';
        const match = COUNTRIES.find((c) => c.name === next);
        if (match) setDialCode(match.dialCode);
        return next;
      });
    }
    setOrganizationName((prev) => prev || user.organizationName || '');
  }, [user]);

  function handleCountryChange(nextCountry: string) {
    setCountry(nextCountry);
    const match = COUNTRIES.find((c) => c.name === nextCountry);
    if (match) setDialCode(match.dialCode);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const normalizedPhone = phone.trim().startsWith('+') ? phone.trim() : `${dialCode} ${phone.trim()}`;
      const res = await apiRequest<{ referenceNumber: string }>('/api/v1/appointments', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          phone: normalizedPhone,
          country,
          organizationName: organizationName || undefined,
          preferredDate,
          timezone,
          meetingMode,
          topic,
          notes: notes || undefined,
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
    <div className={`${UI.pageShell} ${SPACING.pagePadY}`}>
      <SeoHead
        title="Schedule a Consultation"
        description="Book a technical discovery or consulting session with AFRINOVERA Technologies across global time zones."
        path="/consultation"
      />
      <div className="mx-auto max-w-2xl px-4">
        <Card padding="lg">
          {refNumber ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h1 className="font-display text-2xl font-bold text-navy-900">Consultation Requested</h1>
              <p className={TYPOGRAPHY.scale.body}>
                Reference: <span dir="ltr" className={`${TYPOGRAPHY.scale.monoMetric} text-blue-700`}>{refNumber}</span>. Our team will confirm your session slot via email and share meeting details.
              </p>
              <div className="pt-3 flex flex-wrap justify-center gap-3">
                <Button onClick={() => navigate('/services')}>{t(locale, 'hero.ctaPrimary')}</Button>
                <Button variant="secondaryLight" onClick={() => setRefNumber(null)}>
                  Schedule Another Call
                </Button>
                <Button variant="secondaryLight" onClick={() => navigate('/')}>
                  {t(locale, 'common.backHome')}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-start sm:items-center gap-3">
                <CalendarClock className="h-7 w-7 text-blue-700 shrink-0 mt-0.5 sm:mt-0" />
                <div>
                  <p className={TYPOGRAPHY.scale.eyebrowLight}>{t(locale, 'consultation.eyebrow')}</p>
                  <h1 className="font-display text-2xl font-bold text-navy-900">{t(locale, 'footer.bookConsultation')}</h1>
                  <p className={TYPOGRAPHY.scale.body}>
                    Choose your time zone and preferred meeting mode—online video, phone call, or in-person—to speak directly with our engineers and consultants.
                  </p>
                </div>
              </div>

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
                  {(id) => (
                    <div dir="ltr" className="flex gap-2">
                      <span className="inline-flex min-h-[44px] items-center rounded-[var(--radius-control)] border border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-3 font-mono text-xs font-semibold text-slate-700 shrink-0">
                        {dialCode}
                      </span>
                      <TextInput id={id} required type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" />
                    </div>
                  )}
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Meeting Mode" required>
                  {(id) => (
                    <SelectField id={id} value={meetingMode} onChange={(e) => setMeetingMode(e.target.value as MeetingMode)}>
                      <option value="ONLINE">Online Video Call</option>
                      <option value="PHONE">Phone Call</option>
                      <option value="IN_PERSON">In-Person Meeting</option>
                    </SelectField>
                  )}
                </FormField>
                <FormField label="Time Zone" required>
                  {(id) => (
                    <SelectField id={id} value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                      {COMMON_TIMEZONES.includes(timezone) ? null : (
                        <option value={timezone}>{timezone}</option>
                      )}
                      {COMMON_TIMEZONES.map((tz) => (
                        <option key={tz} value={tz}>{tz}</option>
                      ))}
                    </SelectField>
                  )}
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Preferred Date & Time" required>
                  {(id) => (
                    <TextInput
                      id={id}
                      required
                      type="datetime-local"
                      min={minDateTimeLocal}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                    />
                  )}
                </FormField>
                <FormField label="Organization (Optional)">
                  {(id) => <TextInput id={id} value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} />}
                </FormField>
              </div>

              <FormField label="Consultation Topic" required>
                {(id) => (
                  <TextInput
                    id={id}
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., Digital transformation strategy or security review"
                  />
                )}
              </FormField>

              <FormField label="Additional Notes">
                {(id) => <TextArea id={id} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />}
              </FormField>

              <Button type="submit" loading={submitting} fullWidth>
                Book Consultation
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}

export function ContactPage({
  locale,
  settings,
}: {
  locale: Locale;
  settings: CompanySettings | null;
}) {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Ethiopia');
  const [dialCode, setDialCode] = useState('+251');
  const [phone, setPhone] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [inquiryCategory, setInquiryCategory] = useState('General Inquiry');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refNumber, setRefNumber] = useState<string | null>(null);

  function handleCountryChange(nextCountry: string) {
    setCountry(nextCountry);
    const match = COUNTRIES.find((c) => c.name === nextCountry);
    if (match) setDialCode(match.dialCode);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const formattedPhone = phone.trim()
        ? phone.trim().startsWith('+')
          ? phone.trim()
          : `${dialCode} ${phone.trim()}`
        : undefined;
      const res = await apiRequest<{ referenceNumber: string }>('/api/v1/contact', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          phone: formattedPhone,
          country,
          organizationName: organizationName || undefined,
          inquiryCategory,
          subject,
          message,
          consentAccepted,
        }),
      });
      setRefNumber(res.referenceNumber);
      setSubject('');
      setMessage('');
      setConsentAccepted(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={UI.pageShell}>
      <SeoHead
        title="Contact AFRINOVERA Technologies"
        description="Contact AFRINOVERA Technologies for technology inquiries, project quotations, partnerships, and client support."
        path="/contact"
      />
      <PageHeroBanner
        eyebrow={t(locale, 'contact.eyebrow')}
        title={t(locale, 'nav.contact')}
        description="Have a question about our services, partnerships, support, or security reviews? Reach out directly and we will respond promptly with clear next steps."
      />

      <div className={`${SPACING.container} ${SPACING.contentPadY} grid gap-8 lg:gap-10 lg:grid-cols-12`}>
        <div className="lg:col-span-5 space-y-6">
          <Card padding="md" className="space-y-5">
            <h2 className={`${TYPOGRAPHY.scale.cardTitle} text-navy-900`}>Contact Information</h2>
            <div className="flex items-start gap-3 text-sm">
              <Mail className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-semibold text-navy-900">Email Channels</p>
                <p className="text-[var(--color-ink-secondary)] break-all">
                  {t(locale, 'footer.general')}: <span dir="ltr" className="inline-block">{settings?.primaryEmail || 'info@afrinovera.com'}</span>
                </p>
                <p className={`mt-0.5 ${TYPOGRAPHY.scale.meta} break-all`}>
                  {t(locale, 'footer.quotes')}: <span dir="ltr" className="inline-block">{settings?.quotesEmail || 'quotes@afrinovera.com'}</span>
                </p>
                <p className={`mt-0.5 ${TYPOGRAPHY.scale.meta} break-all`}>
                  {t(locale, 'footer.support')}: <span dir="ltr" className="inline-block">{settings?.supportEmail || 'support@afrinovera.com'}</span>
                </p>
                <p className={`mt-0.5 ${TYPOGRAPHY.scale.meta} break-all`}>
                  {t(locale, 'footer.privacy')}: <span dir="ltr" className="inline-block">{settings?.privacyEmail || 'privacy@afrinovera.com'}</span>
                </p>
              </div>
            </div>
            {settings?.phone && (
              <div className="flex items-start gap-3 text-sm">
                <Phone className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy-900">{t(locale, 'footer.phone')}</p>
                  <p dir="ltr" className="text-[var(--color-ink-secondary)] inline-block tabular-nums">{settings.phone}</p>
                </div>
              </div>
            )}
            {settings?.officeAddress && (
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-navy-900">Office</p>
                  <p className="text-[var(--color-ink-secondary)]">{settings.officeAddress}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3 text-sm">
              <Clock className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-navy-900">Business Hours</p>
                <p className="text-[var(--color-ink-secondary)]">
                  {settings?.businessHours
                    ? pickText(settings.businessHours, locale)
                    : 'Mon – Fri: 8:30 AM – 5:30 PM EAT'}
                </p>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-4 flex flex-wrap gap-4 text-xs font-semibold text-blue-700">
              <button type="button" onClick={() => navigate('/resources#faqs')} className="hover:underline">
                {t(locale, 'nav.faqs')}
              </button>
              <button type="button" onClick={() => navigate('/privacy-requests')} className="hover:underline">
                {t(locale, 'footer.privacyRequests')}
              </button>
            </div>
          </Card>
        </div>

        <Card className="lg:col-span-7 p-6 sm:p-10">
          {refNumber ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="font-display text-2xl font-bold text-navy-900">Message Received</h2>
              <p className={TYPOGRAPHY.scale.body}>
                Reference Number: <span dir="ltr" className={`${TYPOGRAPHY.scale.monoMetric} text-blue-700`}>{refNumber}</span>. Our team reviews incoming messages during business hours and will reply to your email address.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Button variant="secondaryLight" onClick={() => setRefNumber(null)}>
                  Send Another Message
                </Button>
                <Button onClick={() => navigate('/services')}>{t(locale, 'hero.ctaPrimary')}</Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-navy-900">Send a Message</h2>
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
                <FormField label={`Phone (${dialCode})`}>
                  {(id) => <TextInput id={id} type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" />}
                </FormField>
                <FormField label="Organization">
                  {(id) => <TextInput id={id} value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} />}
                </FormField>
                <FormField label="Inquiry Category" required>
                  {(id) => (
                    <SelectField id={id} value={inquiryCategory} onChange={(e) => setInquiryCategory(e.target.value)}>
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Business Inquiry">Business Inquiry</option>
                      <option value="Service Inquiry">Service Inquiry</option>
                      <option value="Partnership">Partnership</option>
                      <option value="Support">Client Support</option>
                      <option value="Security Inquiry">Security Inquiry</option>
                    </SelectField>
                  )}
                </FormField>
              </div>
              <FormField label="Subject" required>
                {(id) => <TextInput id={id} required value={subject} onChange={(e) => setSubject(e.target.value)} />}
              </FormField>
              <FormField label="Message" required>
                {(id) => <TextArea id={id} required minLength={10} rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />}
              </FormField>

              <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0"
                />
                <span>
                  I consent to AFRINOVERA Technologies processing my inquiry in accordance with the Privacy Policy.
                </span>
              </label>

              <Button type="submit" loading={submitting} className="w-full sm:w-auto px-7">
                Send Message
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
